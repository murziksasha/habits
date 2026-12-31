/**
 * WebAuthn / Passkeys authentication routes (/auth/passkeys/*).
 * Gated behind PASSKEYS_ENABLED=1 (defaults OFF until WEBAUTHN_RP_ID and WEBAUTHN_ORIGIN are configured).
 */

import { Hono } from "hono";
import { and, desc, eq } from "drizzle-orm";
import {
  generateAuthenticationOptions,
  generateRegistrationOptions,
  verifyAuthenticationResponse,
  verifyRegistrationResponse,
  type AuthenticationResponseJSON,
  type AuthenticatorTransport,
  type RegistrationResponseJSON,
} from "@simplewebauthn/server";
import { users, webauthnCredentials } from "@eduforge/db";
import { z } from "zod";
import { authMiddleware, createSession, type AuthedUser } from "../auth.js";
import { db } from "../db.js";
import { getRedis } from "../redis.js";
import { rateLimit, requestClientIp } from "../rate-limit.js";

type Vars = { user: AuthedUser };

export const passkeyRoutes = new Hono<{ Variables: Vars }>();

const CHALLENGE_TTL_SEC = 300;
const memChallenges = new Map<string, { challenge: string; expiresAt: number }>();

export function isPasskeysEnabled(): boolean {
  return process.env.PASSKEYS_ENABLED === "1";
}

export function webauthnConfig() {
  const origin = process.env.WEBAUTHN_ORIGIN ?? process.env.WEB_ORIGIN ?? "http://localhost:3000";
  let defaultRpId = "localhost";
  try {
    defaultRpId = new URL(origin).hostname;
  } catch {
    /* keep localhost */
  }
  return {
    rpId: process.env.WEBAUTHN_RP_ID ?? defaultRpId,
    rpName: process.env.WEBAUTHN_RP_NAME ?? "EduForge",
    origin,
  };
}

export async function storeChallenge(key: string, challenge: string): Promise<void> {
  const redis = getRedis();
  if (redis) {
    try {
      await redis.set(`webauthn:ch:${key}`, challenge, "EX", CHALLENGE_TTL_SEC);
      return;
    } catch {
      /* fall through */
    }
  }
  memChallenges.set(key, { challenge, expiresAt: Date.now() + CHALLENGE_TTL_SEC * 1000 });
}

export async function consumeChallenge(key: string): Promise<string | null> {
  const redis = getRedis();
  if (redis) {
    try {
      const k = `webauthn:ch:${key}`;
      const val = await redis.get(k);
      if (val) {
        await redis.del(k);
        return val;
      }
    } catch {
      /* fall through */
    }
  }
  const row = memChallenges.get(key);
  memChallenges.delete(key);
  if (!row || row.expiresAt <= Date.now()) return null;
  return row.challenge;
}

passkeyRoutes.get("/status", (c) => {
  const cfg = webauthnConfig();
  return c.json({ enabled: isPasskeysEnabled(), rpId: cfg.rpId });
});

passkeyRoutes.get("/", authMiddleware, async (c) => {
  if (!isPasskeysEnabled()) return c.json({ error: "passkeys_disabled" }, 404);
  const user = c.get("user");
  const rows = await db
    .select({
      id: webauthnCredentials.id,
      deviceName: webauthnCredentials.deviceName,
      transports: webauthnCredentials.transports,
      createdAt: webauthnCredentials.createdAt,
      lastUsedAt: webauthnCredentials.lastUsedAt,
    })
    .from(webauthnCredentials)
    .where(eq(webauthnCredentials.userId, user.id))
    .orderBy(desc(webauthnCredentials.createdAt));
  return c.json({ passkeys: rows });
});

passkeyRoutes.delete("/:id", authMiddleware, async (c) => {
  if (!isPasskeysEnabled()) return c.json({ error: "passkeys_disabled" }, 404);
  const user = c.get("user");
  const id = c.req.param("id") ?? "";
  const deleted = await db
    .delete(webauthnCredentials)
    .where(and(eq(webauthnCredentials.id, id), eq(webauthnCredentials.userId, user.id)))
    .returning({ id: webauthnCredentials.id });
  if (!deleted.length) return c.json({ error: "not_found" }, 404);
  return c.json({ ok: true });
});

passkeyRoutes.post("/register/options", authMiddleware, async (c) => {
  if (!isPasskeysEnabled()) return c.json({ error: "passkeys_disabled" }, 404);
  const user = c.get("user");
  const cfg = webauthnConfig();
  const existing = await db
    .select({
      credentialId: webauthnCredentials.credentialId,
      transports: webauthnCredentials.transports,
    })
    .from(webauthnCredentials)
    .where(eq(webauthnCredentials.userId, user.id));

  const options = await generateRegistrationOptions({
    rpName: cfg.rpName,
    rpID: cfg.rpId,
    userName: user.email,
    userDisplayName: user.email,
    attestationType: "none",
    excludeCredentials: existing.map((cred) => ({
      id: cred.credentialId,
      transports: cred.transports as AuthenticatorTransport[],
    })),
    authenticatorSelection: {
      residentKey: "preferred",
      userVerification: "preferred",
    },
  });

  await storeChallenge(`reg:${user.id}`, options.challenge);
  return c.json(options);
});

const registerVerifySchema = z.object({
  response: z.record(z.string(), z.unknown()),
  deviceName: z.string().min(1).max(120).optional(),
});

passkeyRoutes.post("/register/verify", authMiddleware, async (c) => {
  if (!isPasskeysEnabled()) return c.json({ error: "passkeys_disabled" }, 404);
  const user = c.get("user");
  const body = await c.req.json<Record<string, unknown>>().catch(() => null);
  const parsed = registerVerifySchema.safeParse(body);
  if (!parsed.success) return c.json({ error: "invalid_input" }, 400);

  const expectedChallenge = await consumeChallenge(`reg:${user.id}`);
  if (!expectedChallenge) return c.json({ error: "challenge_expired" }, 400);

  const cfg = webauthnConfig();
  try {
    const verification = await verifyRegistrationResponse({
      response: parsed.data.response as unknown as RegistrationResponseJSON,
      expectedChallenge,
      expectedOrigin: cfg.origin,
      expectedRPID: cfg.rpId,
    });
    if (!verification.verified || !verification.registrationInfo) {
      return c.json({ error: "verification_failed" }, 400);
    }

    const { credential } = verification.registrationInfo;
    const publicKeyB64 = Buffer.from(credential.publicKey).toString("base64url");
    await db.insert(webauthnCredentials).values({
      userId: user.id,
      credentialId: credential.id,
      publicKey: publicKeyB64,
      counter: credential.counter,
      transports: (credential.transports ?? []) as string[],
      deviceName: parsed.data.deviceName ?? "Passkey",
    });
    return c.json({ ok: true, credentialId: credential.id });
  } catch {
    return c.json({ error: "verification_failed" }, 400);
  }
});

passkeyRoutes.post("/login/options", async (c) => {
  if (!isPasskeysEnabled()) return c.json({ error: "passkeys_disabled" }, 404);
  const ip = requestClientIp(c);
  const rl = await rateLimit({ key: `passkey:opts:${ip}`, limit: 30, windowMs: 60_000 });
  if (!rl.ok) return c.json({ error: "rate_limited", retryAfter: rl.retryAfterSec }, 429);

  const cfg = webauthnConfig();
  const options = await generateAuthenticationOptions({
    rpID: cfg.rpId,
    userVerification: "preferred",
  });
  await storeChallenge(`auth:${options.challenge}`, options.challenge);
  return c.json(options);
});

const loginVerifySchema = z.object({
  challenge: z.string().min(10).max(256),
  response: z.record(z.string(), z.unknown()),
});

passkeyRoutes.post("/login/verify", async (c) => {
  if (!isPasskeysEnabled()) return c.json({ error: "passkeys_disabled" }, 404);
  const ip = requestClientIp(c);
  const rl = await rateLimit({ key: `passkey:verify:${ip}`, limit: 20, windowMs: 60_000 });
  if (!rl.ok) return c.json({ error: "rate_limited", retryAfter: rl.retryAfterSec }, 429);

  const body = await c.req.json<Record<string, unknown>>().catch(() => null);
  const parsed = loginVerifySchema.safeParse(body);
  if (!parsed.success) return c.json({ error: "invalid_input" }, 400);

  const expectedChallenge = await consumeChallenge(`auth:${parsed.data.challenge}`);
  if (!expectedChallenge) return c.json({ error: "challenge_expired" }, 400);

  const resp = parsed.data.response as unknown as AuthenticationResponseJSON;
  const cred = await db.query.webauthnCredentials.findFirst({
    where: eq(webauthnCredentials.credentialId, resp.id),
  });
  if (!cred) return c.json({ error: "credential_not_found" }, 401);

  const cfg = webauthnConfig();
  try {
    const verification = await verifyAuthenticationResponse({
      response: resp,
      expectedChallenge,
      expectedOrigin: cfg.origin,
      expectedRPID: cfg.rpId,
      credential: {
        id: cred.credentialId,
        publicKey: new Uint8Array(Buffer.from(cred.publicKey, "base64url")),
        counter: cred.counter,
        transports: cred.transports as AuthenticatorTransport[],
      },
    });
    if (!verification.verified) return c.json({ error: "verification_failed" }, 401);

    await db
      .update(webauthnCredentials)
      .set({
        counter: verification.authenticationInfo.newCounter,
        lastUsedAt: new Date(),
      })
      .where(eq(webauthnCredentials.id, cred.id));

    const user = await db.query.users.findFirst({ where: eq(users.id, cred.userId) });
    if (!user) return c.json({ error: "user_not_found" }, 401);

    const token = await createSession(user.id, { mfaVerified: true });
    return c.json({ ok: true, token, user: { id: user.id, email: user.email, role: user.role } });
  } catch {
    return c.json({ error: "verification_failed" }, 401);
  }
});
