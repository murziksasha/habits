import { Hono } from "hono";
import { and, desc, eq, gt, isNull, ne } from "drizzle-orm";
import {
  characters,
  emailVerificationTokens,
  passwordResetTokens,
  sessions,
  users,
} from "@eduforge/db";
import {
  applyLevelUps,
  isFeatureEnabled,
  loginSchema,
  normalizeProgression,
  passwordSchema,
  registerSchema,
} from "@eduforge/shared";
import { z } from "zod";
import { randomBytes } from "node:crypto";
import {
  authMiddleware,
  clearSessionCookie,
  createSession,
  destroyOtherSessions,
  destroySession,
  hashPassword,
  hashToken,
  isAccountActive,
  listUserSessions,
  registerUser,
  setSessionCookie,
  shouldIssueBearerToken,
  userFromRequest,
  verifyPassword,
  type AuthedUser,
} from "../auth.js";
import { cronAuthorized, cronUnauthorized } from "../cron-auth.js";
import { db } from "../db.js";
import { passwordResetEmail, registrationVerifyEmail, sendMail } from "../email.js";
import { env } from "../env.js";
import { normalizeEmailKey, rateLimit, rateLimitExceeded, requestClientIp } from "../rate-limit.js";
import { runUnverifiedLifecycle } from "../services/unverified-lifecycle.js";
import { ensureReferralCode, redeemReferralCode } from "./referrals.js";

type Vars = { user: AuthedUser; sessionToken?: string };

export const authRoutes = new Hono<{ Variables: Vars }>();

async function guardAuth(
  c: {
    req: { header: (n: string) => string | undefined };
    json: (b: unknown, s: number) => Response;
    env?: unknown;
  },
  action: string,
) {
  const ip = requestClientIp(c);
  const r = await rateLimit({
    key: `auth:${action}:${ip}`,
    limit: 20,
    windowMs: 15 * 60 * 1000,
  });
  if (!r.ok) {
    return c.json({ error: "rate_limited", retryAfterSec: r.retryAfterSec }, 429);
  }
  return null;
}

/**
 * Per-account limits on top of the per-IP guardAuth(): rotating IPs does not help
 * brute-force one account. Only failures count (wrong password / wrong 2FA code),
 * so normal sign-ins never use up the budget; after 10 failures in 15 minutes the
 * account answers 429 until the window passes.
 */
export const ACCOUNT_FAIL_LIMIT = { limit: 10, windowMs: 15 * 60 * 1000 } as const;
export const FORGOT_PER_EMAIL_LIMIT = { limit: 5, windowMs: 60 * 60 * 1000 } as const;

export function accountFailKey(action: string, account: string): string {
  return `auth:${action}:acct:${normalizeEmailKey(account)}`;
}

function rateLimitedResponse(
  c: { json: (b: unknown, s: number) => Response },
  retryAfterSec: number,
): Response {
  return c.json({ error: "rate_limited", retryAfterSec }, 429);
}

const EMAIL_VERIFY_MS = 30 * 24 * 60 * 60 * 1000;

async function issueEmailVerification(userId: string, email: string) {
  if (!isFeatureEnabled("email_verify")) return { sent: false as const };
  const raw = randomBytes(32).toString("hex");
  const tokenHash = hashToken(raw);
  const expiresAt = new Date(Date.now() + EMAIL_VERIFY_MS);
  await db.insert(emailVerificationTokens).values({
    userId,
    tokenHash,
    expiresAt,
  });
  const verifyUrl = `${env.webOrigin}/verify-email?token=${raw}`;
  const [userRow, character] = await Promise.all([
    db.query.users.findFirst({ where: eq(users.id, userId) }),
    db.query.characters.findFirst({ where: eq(characters.userId, userId) }),
  ]);
  const mail = await sendMail(
    registrationVerifyEmail({
      to: email,
      displayName: character?.displayName ?? "",
      verifyUrl,
      locale: userRow?.preferredLocale ?? "uk",
    }),
  );
  const isDev = process.env.NODE_ENV !== "production" || Boolean(mail.dev);
  if (isDev) console.log(`[email-verify] ${email} → ${verifyUrl}`);
  return {
    sent: mail.sent || Boolean(mail.dev),
    ...(isDev ? { verifyUrl, devToken: raw } : {}),
  };
}

function publicUser(user: {
  id: string;
  email: string;
  role: string;
  totpEnabled?: boolean;
  mfaBackupCodeHashes?: string[] | null;
  emailVerifiedAt?: Date | null;
  accountStatus?: string | null;
}) {
  return {
    id: user.id,
    email: user.email,
    role: user.role,
    emailVerified: Boolean(user.emailVerifiedAt),
    accountStatus: user.accountStatus ?? "active",
    totpEnabled: user.totpEnabled,
    backupCodesRemaining: (user.mfaBackupCodeHashes ?? []).length,
  };
}

authRoutes.post("/register", async (c) => {
  const limited = await guardAuth(c, "register");
  if (limited) return limited;
  const body = await c.req.json<Record<string, unknown>>().catch(() => null);
  const parsed = registerSchema
    .extend({ referralCode: z.string().max(16).optional() })
    .safeParse(body);
  if (!parsed.success) return c.json({ error: "invalid_input", details: parsed.error.flatten() }, 400);
  try {
    const user = await registerUser(
      parsed.data.email,
      parsed.data.password,
      parsed.data.displayName,
    );
    await ensureReferralCode(user.id);
    if (parsed.data.referralCode) {
      await redeemReferralCode(user.id, parsed.data.referralCode);
    }
    const verify = await issueEmailVerification(user.id, user.email);
    const { token, expiresAt } = await createSession(user.id);
    setSessionCookie(c, token, expiresAt);
    const character = await db.query.characters.findFirst({
      where: eq(characters.userId, user.id),
    });
    return c.json({
      user: publicUser(user),
      character,
      ...(shouldIssueBearerToken(c) ? { token } : {}),
      emailVerification: verify,
    });
  } catch (e) {
    if (e instanceof Error && e.message === "email_taken") {
      return c.json({ error: "email_taken" }, 409);
    }
    throw e;
  }
});

authRoutes.post("/login", async (c) => {
  const limited = await guardAuth(c, "login");
  if (limited) return limited;
  const body = await c.req.json<Record<string, unknown>>().catch(() => null);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) return c.json({ error: "invalid_input" }, 400);
  const failKey = accountFailKey("login", parsed.data.email);
  const locked = await rateLimitExceeded({ key: failKey, ...ACCOUNT_FAIL_LIMIT });
  if (!locked.ok) return rateLimitedResponse(c, locked.retryAfterSec);
  const user = await db.query.users.findFirst({
    where: eq(users.email, parsed.data.email.toLowerCase()),
  });
  if (!user?.passwordHash || !(await verifyPassword(parsed.data.password, user.passwordHash))) {
    await rateLimit({ key: failKey, ...ACCOUNT_FAIL_LIMIT });
    return c.json({ error: "invalid_credentials" }, 401);
  }

  if (!isAccountActive(user)) {
    return c.json({ error: "account_inactive" }, 403);
  }

  if (isFeatureEnabled("require_email_verify") && !user.emailVerifiedAt && user.role !== "admin") {
    return c.json(
      {
        error: "email_unverified",
        message: "Confirm your email before signing in",
      },
      403,
    );
  }

  const { adminMfaEnforce, createMfaPending } = await import("../mfa.js");
  // Challenge when any user has TOTP enrolled (admin or learner).
  if (user.totpEnabled) {
    const mfaToken = await createMfaPending(user.id);
    return c.json({
      mfaRequired: true,
      mfaToken,
      user: publicUser(user),
    });
  }

  const mfaVerified = true;
  const { token, expiresAt } = await createSession(user.id, { mfaVerified });
  setSessionCookie(c, token, expiresAt);
  const character = await db.query.characters.findFirst({
    where: eq(characters.userId, user.id),
  });
  return c.json({
    user: {
      ...publicUser(user),
      totpEnabled: user.totpEnabled,
      backupCodesRemaining: (user.mfaBackupCodeHashes ?? []).length,
    },
    character,
    ...(shouldIssueBearerToken(c) ? { token } : {}),
    mfaEnrollRequired:
      user.role === "admin" && adminMfaEnforce() && !user.totpEnabled && !user.mfaExempt,
  });
});

authRoutes.post("/logout", authMiddleware, async (c) => {
  const token = c.get("sessionToken");
  if (token) await destroySession(token);
  clearSessionCookie(c);
  return c.json({ ok: true });
});

/** List active sessions for the current user (current device flagged). */
authRoutes.get("/sessions", authMiddleware, async (c) => {
  const user = c.get("user");
  const token = c.get("sessionToken");
  const list = await listUserSessions(user.id, token);
  return c.json({ sessions: list, count: list.length });
});

authRoutes.delete("/sessions/:id", authMiddleware, async (c) => {
  const user = c.get("user");
  const id = c.req.param("id") ?? "";
  const current = c.get("sessionToken");
  const row = await db.query.sessions.findFirst({
    where: and(eq(sessions.id, id), eq(sessions.userId, user.id)),
  });
  if (!row) return c.json({ error: "not_found" }, 404);
  if (current && row.tokenHash === hashToken(current)) {
    return c.json({ error: "cannot_revoke_current" }, 400);
  }
  await db.delete(sessions).where(eq(sessions.id, id));
  return c.json({ ok: true });
});

/**
 * Sign out every other device (keeps the calling session).
 * Body optional: `{ all: true }` also ends the current session (full logout-all).
 */
authRoutes.post("/logout-others", authMiddleware, async (c) => {
  const user = c.get("user");
  const token = c.get("sessionToken");
  if (!token) return c.json({ error: "unauthorized" }, 401);
  const body = await c.req.json<Record<string, unknown>>().catch((): Record<string, unknown> => ({}));
  const revokeCurrent = Boolean((body as { all?: boolean }).all);
  const { revoked } = await destroyOtherSessions(user.id, token);
  if (revokeCurrent) {
    await destroySession(token);
    clearSessionCookie(c);
    return c.json({ ok: true, revoked: revoked + 1, currentRevoked: true });
  }
  return c.json({ ok: true, revoked, currentRevoked: false });
});

/** Alias of /logout-others for admin security UI. */
authRoutes.post("/sessions/revoke-others", authMiddleware, async (c) => {
  const user = c.get("user");
  const token = c.get("sessionToken");
  if (!token) return c.json({ error: "unauthorized" }, 401);
  const { revoked } = await destroyOtherSessions(user.id, token);
  return c.json({ ok: true, revoked, currentRevoked: false });
});

authRoutes.get("/me", authMiddleware, async (c) => {
  const user = c.get("user");
  let character = await db.query.characters.findFirst({
    where: eq(characters.userId, user.id),
  });
  // Reset daily XP display if date rolled over; backfill talent skill points
  if (character) {
    const today = new Date().toISOString().slice(0, 10);
    const patch: Partial<typeof characters.$inferInsert> = {};
    if (character.dailyXpDate !== today && (character.dailyXp ?? 0) > 0) {
      patch.dailyXp = 0;
      patch.dailyXpDate = today;
    }
    const progression = applyLevelUps(
      normalizeProgression(character.progression),
      character.globalLevel,
    );
    const prev = normalizeProgression(character.progression);
    if (
      progression.skillPoints !== prev.skillPoints ||
      progression.lastLevelAwarded !== prev.lastLevelAwarded ||
      progression.unlockedTitles.length !== prev.unlockedTitles.length
    ) {
      patch.progression = progression;
    }
    if (Object.keys(patch).length > 0) {
      const [updated] = await db
        .update(characters)
        .set(patch)
        .where(eq(characters.id, character.id))
        .returning();
      character = updated;
    }
  }
  const { adminMfaEnforce, getSessionMfaVerified } = await import("../mfa.js");
  const sessionToken = c.get("sessionToken");
  const mfaVerified =
    user.role !== "admin" || !user.totpEnabled
      ? true
      : await getSessionMfaVerified(sessionToken);
  return c.json({
    user: {
      ...publicUser(user),
      totpEnabled: user.totpEnabled,
      mfaVerified,
      backupCodesRemaining: (user.mfaBackupCodeHashes ?? []).length,
      mfaEnrollRequired:
        user.role === "admin" && adminMfaEnforce() && !user.totpEnabled && !user.mfaExempt,
      mfaRequired: user.role === "admin" && user.totpEnabled && !mfaVerified,
    },
    character,
  });
});

/* ——— Email verification ——— */

authRoutes.post("/verify-email", async (c) => {
  const limited = await guardAuth(c, "verify_email");
  if (limited) return limited;
  const body = await c.req.json<Record<string, unknown>>().catch(() => null);
  const token = typeof body?.token === "string" ? body.token : "";
  if (token.length < 20) return c.json({ error: "invalid_input" }, 400);

  const tokenHash = hashToken(token);
  const row = await db.query.emailVerificationTokens.findFirst({
    where: and(
      eq(emailVerificationTokens.tokenHash, tokenHash),
      gt(emailVerificationTokens.expiresAt, new Date()),
      isNull(emailVerificationTokens.usedAt),
    ),
  });
  if (!row) return c.json({ error: "invalid_or_expired_token" }, 400);

  const [updated] = await db
    .update(users)
    .set({
      emailVerifiedAt: new Date(),
      accountStatus: "active",
      updatedAt: new Date(),
    })
    .where(eq(users.id, row.userId))
    .returning();
  await db
    .update(emailVerificationTokens)
    .set({ usedAt: new Date() })
    .where(eq(emailVerificationTokens.id, row.id));

  const sessionUser = updated ?? (await db.query.users.findFirst({ where: eq(users.id, row.userId) }));
  if (sessionUser) {
    const { token, expiresAt } = await createSession(sessionUser.id);
    setSessionCookie(c, token, expiresAt);
    return c.json({
      ok: true,
      emailVerified: true,
      user: publicUser(sessionUser),
      ...(shouldIssueBearerToken(c) ? { token } : {}),
    });
  }

  return c.json({ ok: true, emailVerified: true });
});

authRoutes.post("/resend-verification", async (c) => {
  const limited = await guardAuth(c, "resend_verify");
  if (limited) return limited;
  const body = await c.req.json<Record<string, unknown>>().catch((): Record<string, unknown> => ({}));
  const sessionUser = await userFromRequest(c);
  if (sessionUser && sessionUser.emailVerifiedAt) {
    return c.json({ ok: true, alreadyVerified: true });
  }
  if (sessionUser && !sessionUser.emailVerifiedAt) {
    const verify = await issueEmailVerification(sessionUser.id, sessionUser.email);
    return c.json({ ok: true, ...verify });
  }

  const email = typeof body?.email === "string" ? body.email.toLowerCase() : "";
  const generic = {
    ok: true,
    message:
      "Якщо акаунт існує і ще не підтверджений, ми надіслали лист.",
  };
  if (!email.includes("@")) return c.json({ error: "invalid_input" }, 400);
  const user = await db.query.users.findFirst({ where: eq(users.email, email) });
  if (!user || user.emailVerifiedAt) return c.json(generic);
  const verify = await issueEmailVerification(user.id, user.email);
  const isDev = process.env.NODE_ENV !== "production";
  return c.json({
    ...generic,
    ...(isDev && "verifyUrl" in verify
      ? { verifyUrl: verify.verifyUrl, devToken: verify.devToken }
      : {}),
  });
});

/** Inactivate unverified accounts after 7 days; delete them after 30 days. */
authRoutes.post("/cron/unverified-lifecycle", async (c) => {
  if (!cronAuthorized(c)) return cronUnauthorized(c);
  const result = await runUnverifiedLifecycle();
  return c.json({ ok: true, ...result });
});

/* ——— User TOTP MFA (admin + learners) ——— */

authRoutes.get("/mfa/status", authMiddleware, async (c) => {
  const user = c.get("user");
  const { adminMfaEnforce, getSessionMfaVerified } = await import("../mfa.js");
  const sessionToken = c.get("sessionToken");
  const mfaVerified = await getSessionMfaVerified(sessionToken);
  return c.json({
    totpEnabled: user.totpEnabled,
    mfaVerified,
    mfaEnforced: user.role === "admin" ? adminMfaEnforce() : false,
    backupCodesRemaining: (user.mfaBackupCodeHashes ?? []).length,
    availableToAll: true,
  });
});

authRoutes.post("/mfa/totp/setup", authMiddleware, async (c) => {
  const user = c.get("user");
  if (user.totpEnabled) return c.json({ error: "already_enabled" }, 400);
  const limited = await guardAuth(c, "mfa_setup");
  if (limited) return limited;

  const {
    generateTotpSecret,
    encryptTotpSecret,
    totpUri,
  } = await import("../mfa.js");
  const secret = generateTotpSecret();
  await db
    .update(users)
    .set({
      totpSecretEnc: encryptTotpSecret(secret),
      totpEnabled: false,
      updatedAt: new Date(),
    })
    .where(eq(users.id, user.id));
  return c.json({
    secret,
    otpauthUrl: totpUri(secret, user.email),
  });
});

authRoutes.post("/mfa/totp/confirm", authMiddleware, async (c) => {
  const user = c.get("user");
  const limited = await guardAuth(c, "mfa_confirm");
  if (limited) return limited;
  const body = await c.req.json<Record<string, unknown>>().catch(() => null);
  const code = typeof body?.code === "string" ? body.code : "";
  const {
    loadUserTotpSecret,
    verifyTotpCode,
    markSessionMfaVerified,
    generateBackupCodes,
    hashBackupCodes,
  } = await import("../mfa.js");
  const secret = await loadUserTotpSecret(user.id);
  if (!secret) return c.json({ error: "setup_required" }, 400);
  if (!verifyTotpCode(secret, code)) return c.json({ error: "invalid_code" }, 401);
  const backupCodes = generateBackupCodes(10);
  await db
    .update(users)
    .set({
      totpEnabled: true,
      totpVerifiedAt: new Date(),
      mfaBackupCodeHashes: hashBackupCodes(backupCodes),
      mfaExempt: false,
      updatedAt: new Date(),
    })
    .where(eq(users.id, user.id));
  const sessionToken = c.get("sessionToken");
  if (sessionToken) await markSessionMfaVerified(sessionToken);
  return c.json({
    ok: true,
    totpEnabled: true,
    /** Shown once — store offline */
    backupCodes,
  });
});

authRoutes.post("/mfa/totp/verify", async (c) => {
  const limited = await guardAuth(c, "mfa_verify");
  if (limited) return limited;
  const body = await c.req.json<Record<string, unknown>>().catch(() => null);
  const mfaToken = typeof body?.mfaToken === "string" ? body.mfaToken : "";
  const code = typeof body?.code === "string" ? body.code : "";
  const { consumeMfaPending, verifyUserMfaCode } = await import("../mfa.js");
  // Peek pending without consume until code valid — use consume after verify
  const { mfaPending } = await import("@eduforge/db");
  const { and, eq, gt } = await import("drizzle-orm");
  const { hashToken } = await import("../auth.js");
  const pending = await db.query.mfaPending.findFirst({
    where: and(
      eq(mfaPending.tokenHash, hashToken(mfaToken)),
      gt(mfaPending.expiresAt, new Date()),
    ),
  });
  if (!pending) return c.json({ error: "invalid_mfa_token" }, 401);
  const mfaFailKey = accountFailKey("mfa_verify", pending.userId);
  const mfaLocked = await rateLimitExceeded({ key: mfaFailKey, ...ACCOUNT_FAIL_LIMIT });
  if (!mfaLocked.ok) return rateLimitedResponse(c, mfaLocked.retryAfterSec);
  const method = await verifyUserMfaCode(pending.userId, code);
  if (!method) {
    await rateLimit({ key: mfaFailKey, ...ACCOUNT_FAIL_LIMIT });
    return c.json({ error: "invalid_code" }, 401);
  }
  await consumeMfaPending(mfaToken);
  const user = await db.query.users.findFirst({ where: eq(users.id, pending.userId) });
  if (!user) return c.json({ error: "not_found" }, 404);
  if (!isAccountActive(user)) return c.json({ error: "account_inactive" }, 403);
  const { token, expiresAt } = await createSession(user.id, { mfaVerified: true });
  setSessionCookie(c, token, expiresAt);
  const character = await db.query.characters.findFirst({
    where: eq(characters.userId, user.id),
  });
  return c.json({
    user: {
      ...publicUser(user),
      totpEnabled: true,
      mfaVerified: true,
      backupCodesRemaining: (user.mfaBackupCodeHashes ?? []).length,
    },
    character,
    ...(shouldIssueBearerToken(c) ? { token } : {}),
    mfaMethod: method,
  });
});

authRoutes.post("/mfa/step-up", authMiddleware, async (c) => {
  const user = c.get("user");
  if (user.role !== "admin") return c.json({ error: "forbidden" }, 403);
  const limited = await guardAuth(c, "mfa_stepup");
  if (limited) return limited;
  const body = await c.req.json<Record<string, unknown>>().catch(() => null);
  const code = typeof body?.code === "string" ? body.code : "";
  const { verifyUserMfaCode, createStepUpToken } = await import("../mfa.js");
  if (!user.totpEnabled) {
    // No TOTP: allow step-up without code (dev / not enrolled)
    const { token, expiresAt } = await createStepUpToken(user.id);
    return c.json({ stepUpToken: token, expiresAt });
  }
  const method = await verifyUserMfaCode(user.id, code);
  if (!method) return c.json({ error: "invalid_code" }, 401);
  const { token, expiresAt } = await createStepUpToken(user.id);
  return c.json({ stepUpToken: token, expiresAt, mfaMethod: method });
});

/** Disable TOTP (requires valid code) */
authRoutes.post("/mfa/totp/disable", authMiddleware, async (c) => {
  const user = c.get("user");
  if (!user.totpEnabled) return c.json({ ok: true, totpEnabled: false });
  if (user.role === "admin") {
    const { adminMfaEnforce } = await import("../mfa.js");
    if (adminMfaEnforce()) {
      return c.json({ error: "admin_mfa_required", message: "Cannot disable admin MFA in production" }, 403);
    }
  }
  const body = await c.req.json<Record<string, unknown>>().catch(() => null);
  const code = typeof body?.code === "string" ? body.code : "";
  const { verifyUserMfaCode } = await import("../mfa.js");
  if (!(await verifyUserMfaCode(user.id, code))) {
    return c.json({ error: "invalid_code" }, 401);
  }
  await db
    .update(users)
    .set({
      totpEnabled: false,
      totpSecretEnc: null,
      totpVerifiedAt: null,
      mfaBackupCodeHashes: [],
      updatedAt: new Date(),
    })
    .where(eq(users.id, user.id));
  return c.json({ ok: true, totpEnabled: false });
});

/** Regenerate backup codes (requires valid TOTP code, invalidates old) */
authRoutes.post("/mfa/backup-codes/regenerate", authMiddleware, async (c) => {
  const user = c.get("user");
  if (!user.totpEnabled) return c.json({ error: "mfa_enroll_required" }, 403);
  const limited = await guardAuth(c, "mfa_backup_regen");
  if (limited) return limited;
  const body = await c.req.json<Record<string, unknown>>().catch(() => null);
  const code = typeof body?.code === "string" ? body.code : "";
  // TOTP only for regen (don't burn a backup code to replace backups)
  const {
    loadUserTotpSecret,
    verifyTotpCode,
    generateBackupCodes,
    hashBackupCodes,
  } = await import("../mfa.js");
  const secret = await loadUserTotpSecret(user.id);
  if (!secret || !verifyTotpCode(secret, code)) {
    return c.json({ error: "invalid_code", hint: "use_totp" }, 401);
  }
  const backupCodes = generateBackupCodes(10);
  await db
    .update(users)
    .set({
      mfaBackupCodeHashes: hashBackupCodes(backupCodes),
      mfaExempt: false,
      updatedAt: new Date(),
    })
    .where(eq(users.id, user.id));
  if (user.role === "admin") {
    const { writeAdminAudit } = await import("../audit.js");
    await writeAdminAudit(db, {
      actorUserId: user.id,
      action: "backup_codes_regenerate",
      targetType: "user",
      targetId: user.id,
      meta: {},
    });
  }
  return c.json({ backupCodes, backupCodesRemaining: backupCodes.length });
});

authRoutes.patch("/me/character", authMiddleware, async (c) => {
  const user = c.get("user");
  const body = await c.req.json<Record<string, unknown>>().catch((): Record<string, unknown> => ({}));
  const { sanitizeDisplayName } = await import("@eduforge/shared");
  const displayName =
    typeof body.displayName === "string" ? sanitizeDisplayName(body.displayName, 32) : null;
  const avatarKey =
    typeof body.avatarKey === "string" ? body.avatarKey.slice(0, 64) : null;
  if (!displayName && !avatarKey) return c.json({ error: "invalid_input" }, 400);
  const character = await db.query.characters.findFirst({
    where: eq(characters.userId, user.id),
  });
  if (!character) return c.json({ error: "not_found" }, 404);
  const [updated] = await db
    .update(characters)
    .set({
      ...(displayName && displayName.length >= 2 ? { displayName } : {}),
      ...(avatarKey ? { avatarKey } : {}),
    })
    .where(eq(characters.id, character.id))
    .returning();
  return c.json({ character: updated });
});

/** Onboarding checklist progress */
authRoutes.get("/onboarding", authMiddleware, async (c) => {
  const user = c.get("user");
  const character = await db.query.characters.findFirst({
    where: eq(characters.userId, user.id),
  });
  if (!character) return c.json({ error: "not_found" }, 404);
  const o = character.onboarding ?? {};
  // Onboarding v2: core loop only (learn map → first lesson → code path → play)
  // Secondary items remain trackable via complete keys but are not shown by default.
  const items = [
    {
      id: "learn_map",
      titleUk: "Відкрийте карту навчання",
      titleEn: "Open the learning map",
      done: Boolean(o.viewedLearnMap),
      href: "/learn",
      key: "viewedLearnMap",
    },
    {
      id: "first_lesson",
      titleUk: "Пройдіть перший урок сьогодні",
      titleEn: "Complete your first lesson today",
      done: Boolean(o.completedFirstLesson) || character.globalXp > 0,
      href: "/learn",
      key: "completedFirstLesson",
    },
    {
      id: "programming",
      titleUk: "Спробуйте Programming path",
      titleEn: "Try the Programming path",
      done: Boolean(o.triedProgramming),
      href: "/programming",
      key: "triedProgramming",
    },
    {
      id: "chess",
      titleUk: "Зіграйте партію (бот або online)",
      titleEn: "Play a game (bot or online)",
      done: Boolean(o.triedChess),
      href: "/play",
      key: "triedChess",
    },
  ];
  const doneCount = items.filter((i) => i.done).length;
  return c.json({
    dismissed: Boolean(o.dismissed),
    items,
    doneCount,
    total: items.length,
    complete: doneCount === items.length,
    version: 2,
  });
});

authRoutes.post("/onboarding/complete", authMiddleware, async (c) => {
  const user = c.get("user");
  const body = await c.req.json<Record<string, unknown>>().catch((): Record<string, unknown> => ({}));
  const key = String(body.key ?? "");
  const allowed = [
    "viewedLearnMap",
    "triedProgramming",
    "completedFirstLesson",
    "triedChess",
    "triedTyping",
    "triedFlashcards",
    "viewedLeaderboard",
    "dismissed",
    "wizardCompleted",
    "personaStudent",
    "personaParent",
    "personaTeacher",
    "trackSkills",
    "trackCode",
    "trackChess",
  ] as const;
  if (!allowed.includes(key as (typeof allowed)[number])) {
    return c.json({ error: "invalid_key" }, 400);
  }
  const character = await db.query.characters.findFirst({
    where: eq(characters.userId, user.id),
  });
  if (!character) return c.json({ error: "not_found" }, 404);
  const value = body.value === false ? false : true;
  const next: Record<string, boolean> = {
    ...((character.onboarding ?? {}) as Record<string, boolean>),
    [key]: value,
  };
  // Exclusive persona flags when enabling one role
  if (value && key.startsWith("persona")) {
    next.personaStudent = key === "personaStudent";
    next.personaParent = key === "personaParent";
    next.personaTeacher = key === "personaTeacher";
  }
  const [updated] = await db
    .update(characters)
    .set({ onboarding: next })
    .where(eq(characters.id, character.id))
    .returning();
  return c.json({ onboarding: updated.onboarding });
});

const forgotSchema = z.object({ email: z.string().email() });
const resetSchema = z.object({
  token: z.string().min(20),
  password: passwordSchema,
});

authRoutes.post("/forgot-password", async (c) => {
  const limited = await guardAuth(c, "forgot");
  if (limited) return limited;
  const body = await c.req.json<Record<string, unknown>>().catch(() => null);
  const parsed = forgotSchema.safeParse(body);
  if (!parsed.success) return c.json({ error: "invalid_input" }, 400);
  // Same limit whether or not the account exists (no enumeration).
  const perEmail = await rateLimit({
    key: `auth:forgot:acct:${normalizeEmailKey(parsed.data.email)}`,
    ...FORGOT_PER_EMAIL_LIMIT,
  });
  if (!perEmail.ok) return rateLimitedResponse(c, perEmail.retryAfterSec);

  // Always same response (no email enumeration)
  const generic = {
    ok: true,
    message:
      "Якщо акаунт існує, ми надіслали посилання для скидання пароля (у dev — див. resetUrl).",
  };

  const user = await db.query.users.findFirst({
    where: eq(users.email, parsed.data.email.toLowerCase()),
  });
  if (!user) return c.json(generic);

  const raw = randomBytes(32).toString("hex");
  const tokenHash = hashToken(raw);
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1h
  await db.insert(passwordResetTokens).values({
    userId: user.id,
    tokenHash,
    expiresAt,
  });

  const resetUrl = `${env.webOrigin}/reset-password?token=${raw}`;
  console.log(`[password-reset] ${user.email} → ${resetUrl}`);
  const mail = await sendMail(passwordResetEmail({ to: user.email, resetUrl }));

  const isDev = process.env.NODE_ENV !== "production";
  return c.json({
    ...generic,
    emailSent: mail.sent,
    ...(isDev ? { resetUrl, devToken: raw } : {}),
  });
});

authRoutes.post("/reset-password", async (c) => {
  const limited = await guardAuth(c, "reset");
  if (limited) return limited;
  const body = await c.req.json<Record<string, unknown>>().catch(() => null);
  const parsed = resetSchema.safeParse(body);
  if (!parsed.success) return c.json({ error: "invalid_input" }, 400);

  const tokenHash = hashToken(parsed.data.token);
  const row = await db.query.passwordResetTokens.findFirst({
    where: and(
      eq(passwordResetTokens.tokenHash, tokenHash),
      gt(passwordResetTokens.expiresAt, new Date()),
      isNull(passwordResetTokens.usedAt),
    ),
  });
  if (!row) return c.json({ error: "invalid_or_expired_token" }, 400);

  const passwordHash = await hashPassword(parsed.data.password);
  await db
    .update(users)
    .set({ passwordHash, updatedAt: new Date() })
    .where(eq(users.id, row.userId));
  await db
    .update(passwordResetTokens)
    .set({ usedAt: new Date() })
    .where(eq(passwordResetTokens.id, row.id));

  // Invalidate all sessions after password reset
  await db.delete(sessions).where(eq(sessions.userId, row.userId));

  return c.json({ ok: true });
});

/** Change password while authenticated (revokes other sessions). */
authRoutes.post("/change-password", authMiddleware, async (c) => {
  const limited = await guardAuth(c, "change_password");
  if (limited) return limited;
  const user = c.get("user");
  const body = await c.req.json<Record<string, unknown>>().catch(() => null);
  const parsed = z
    .object({
      currentPassword: z.string().min(1),
      newPassword: passwordSchema,
    })
    .safeParse(body);
  if (!parsed.success) {
    return c.json({ error: "invalid_input", details: parsed.error.flatten() }, 400);
  }
  const row = await db.query.users.findFirst({ where: eq(users.id, user.id) });
  if (!row || !(await verifyPassword(parsed.data.currentPassword, row.passwordHash))) {
    return c.json({ error: "invalid_credentials" }, 401);
  }
  if (parsed.data.currentPassword === parsed.data.newPassword) {
    return c.json({ error: "same_password" }, 400);
  }
  const passwordHash = await hashPassword(parsed.data.newPassword);
  await db
    .update(users)
    .set({ passwordHash, updatedAt: new Date() })
    .where(eq(users.id, user.id));
  const token = c.get("sessionToken");
  if (token) {
    await destroyOtherSessions(user.id, token);
  }
  return c.json({ ok: true, revokedOthers: true });
});

/**
 * GDPR-style account deletion.
 * Requires password + confirmation phrase "DELETE".
 * Cascades via FK onDelete cascade for most user data.
 */
authRoutes.post("/account/delete", authMiddleware, async (c) => {
  const limited = await guardAuth(c, "account_delete");
  if (limited) return limited;
  const user = c.get("user");
  if (user.role === "admin") {
    return c.json(
      {
        error: "admin_cannot_self_delete",
        message: "Demote or use another admin before deleting this account",
      },
      400,
    );
  }
  const body = await c.req.json<Record<string, unknown>>().catch(() => null);
  const parsed = z
    .object({
      password: z.string().min(1),
      confirm: z.literal("DELETE"),
    })
    .safeParse(body);
  if (!parsed.success) {
    return c.json(
      {
        error: "invalid_input",
        hint: 'Send { password, confirm: "DELETE" }',
      },
      400,
    );
  }
  const row = await db.query.users.findFirst({ where: eq(users.id, user.id) });
  if (!row || !(await verifyPassword(parsed.data.password, row.passwordHash))) {
    return c.json({ error: "invalid_credentials" }, 401);
  }
  const token = c.get("sessionToken");
  if (token) await destroySession(token);
  clearSessionCookie(c);
  await db.delete(users).where(eq(users.id, user.id));
  return c.json({ ok: true, deleted: true });
});
