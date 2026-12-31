import { Hono } from "hono";
import { desc, eq, sql } from "drizzle-orm";
import {
  adminAuditLog,
  characters,
  classes,
  tournamentPairings,
  users,
} from "@eduforge/db";
import { paginatedMeta, parsePagination, passwordSchema } from "@eduforge/shared";
import { z } from "zod";
import {
  destroyAllUserSessions,
  hashPassword,
  requireStepUp,
} from "../../auth.js";
import { db } from "../../db.js";
import type { AdminVars } from "./types.js";

export const adminUsersRoutes = new Hono<{ Variables: AdminVars }>();

adminUsersRoutes.get("/users", async (c) => {
  const page = parsePagination(
    { limit: c.req.query("limit"), offset: c.req.query("offset") },
    { max: 200, def: 50 },
  );
  const [countRow] = await db.select({ n: sql<number>`count(*)::int` }).from(users);
  const rows = await db
    .select({
      id: users.id,
      email: users.email,
      role: users.role,
      createdAt: users.createdAt,
      displayName: characters.displayName,
      globalXp: characters.globalXp,
      globalLevel: characters.globalLevel,
      totpEnabled: users.totpEnabled,
      mfaExempt: users.mfaExempt,
    })
    .from(users)
    .leftJoin(characters, eq(characters.userId, users.id))
    .orderBy(desc(users.createdAt))
    .limit(page.limit)
    .offset(page.offset);
  return c.json({ users: rows, ...paginatedMeta(countRow?.n ?? 0, page) });
});

const userPatchSchema = z.object({
  role: z.enum(["user", "admin"]).optional(),
});

adminUsersRoutes.patch("/users/:id", async (c) => {
  const actor = c.get("user");
  const id = c.req.param("id") as string;
  const body = await c.req.json<Record<string, unknown>>().catch(() => null);
  const parsed = userPatchSchema.safeParse(body);
  if (!parsed.success) return c.json({ error: "invalid_input" }, 400);
  if (parsed.data.role) {
    const denied = await requireStepUp(c);
    if (denied) return denied;
  }
  // Prevent demoting the last admin
  if (parsed.data.role === "user") {
    const [adminCount] = await db
      .select({ n: sql<number>`count(*)::int` })
      .from(users)
      .where(eq(users.role, "admin"));
    if ((adminCount?.n ?? 0) <= 1 && id) {
      const target = await db.query.users.findFirst({ where: eq(users.id, id) });
      if (target?.role === "admin") {
        return c.json({ error: "last_admin" }, 400);
      }
    }
  }
  const [updated] = await db
    .update(users)
    .set({
      ...(parsed.data.role ? { role: parsed.data.role } : {}),
      updatedAt: new Date(),
    })
    .where(eq(users.id, id))
    .returning();
  if (!updated) return c.json({ error: "not_found" }, 404);
  const { writeAdminAudit } = await import("../../audit.js");
  await writeAdminAudit(db, {
    actorUserId: actor.id,
    action: "user_patch",
    targetType: "user",
    targetId: id,
    meta: parsed.data,
  });
  return c.json({
    user: {
      id: updated.id,
      email: updated.email,
      role: updated.role,
    },
  });
});

adminUsersRoutes.get("/audit", async (c) => {
  const { adminAuditLog } = await import("@eduforge/db");
  const rows = await db
    .select()
    .from(adminAuditLog)
    .orderBy(desc(adminAuditLog.createdAt))
    .limit(50);
  return c.json({ entries: rows });
});

adminUsersRoutes.get("/security/status", async (c) => {
  const user = c.get("user");
  const { adminMfaEnforce, getSessionMfaVerified } = await import("../../mfa.js");
  const mfaVerified = await getSessionMfaVerified(c.get("sessionToken"));
  return c.json({
    totpEnabled: user.totpEnabled,
    mfaVerified,
    mfaEnforced: adminMfaEnforce(),
  });
});

adminUsersRoutes.post("/users/:id/password", async (c) => {
  const denied = await requireStepUp(c);
  if (denied) return denied;
  const actor = c.get("user");
  const id = c.req.param("id") as string;
  if (id === actor.id) return c.json({ error: "self_target" }, 400);

  const body = await c.req.json<Record<string, unknown>>().catch(() => null);
  const parsed = passwordSchema.safeParse(body?.password);
  if (!parsed.success) return c.json({ error: "invalid_input" }, 400);

  const target = await db.query.users.findFirst({ where: eq(users.id, id) });
  if (!target) return c.json({ error: "not_found" }, 404);

  const passwordHash = await hashPassword(parsed.data);
  await db.update(users).set({ passwordHash, updatedAt: new Date() }).where(eq(users.id, id));
  await destroyAllUserSessions(id);

  const { writeAdminAudit } = await import("../../audit.js");
  await writeAdminAudit(db, {
    actorUserId: actor.id,
    action: "user_set_password",
    targetType: "user",
    targetId: id,
    meta: {},
  });
  return c.json({ ok: true });
});

adminUsersRoutes.post("/users/:id/reset-mfa", async (c) => {
  const denied = await requireStepUp(c);
  if (denied) return denied;
  const actor = c.get("user");
  const id = c.req.param("id") as string;
  if (id === actor.id) return c.json({ error: "self_target" }, 400);

  const target = await db.query.users.findFirst({ where: eq(users.id, id) });
  if (!target) return c.json({ error: "not_found" }, 404);

  await db
    .update(users)
    .set({
      totpEnabled: false,
      totpSecretEnc: null,
      totpVerifiedAt: null,
      mfaBackupCodeHashes: [],
      mfaExempt: target.role === "admin" ? true : target.mfaExempt,
      updatedAt: new Date(),
    })
    .where(eq(users.id, id));
  await destroyAllUserSessions(id);

  const { writeAdminAudit } = await import("../../audit.js");
  await writeAdminAudit(db, {
    actorUserId: actor.id,
    action: "user_mfa_off",
    targetType: "user",
    targetId: id,
    meta: {},
  });
  return c.json({ ok: true });
});

adminUsersRoutes.post("/users/:id/require-mfa", async (c) => {
  const denied = await requireStepUp(c);
  if (denied) return denied;
  const actor = c.get("user");
  const id = c.req.param("id") as string;
  if (id === actor.id) return c.json({ error: "self_target" }, 400);

  const target = await db.query.users.findFirst({ where: eq(users.id, id) });
  if (!target) return c.json({ error: "not_found" }, 404);
  if (target.role !== "admin") return c.json({ error: "mfa_require_admin_only" }, 400);

  await db
    .update(users)
    .set({
      mfaExempt: false,
      updatedAt: new Date(),
    })
    .where(eq(users.id, id));
  await destroyAllUserSessions(id);

  const { writeAdminAudit } = await import("../../audit.js");
  await writeAdminAudit(db, {
    actorUserId: actor.id,
    action: "user_mfa_require",
    targetType: "user",
    targetId: id,
    meta: {},
  });
  return c.json({ ok: true });
});

adminUsersRoutes.delete("/users/:id", async (c) => {
  const denied = await requireStepUp(c);
  if (denied) return denied;
  const actor = c.get("user");
  const id = c.req.param("id") as string;
  if (id === actor.id) return c.json({ error: "self_target" }, 400);

  const target = await db.query.users.findFirst({ where: eq(users.id, id) });
  if (!target) return c.json({ error: "not_found" }, 404);

  const body = await c.req.json<Record<string, unknown>>().catch(() => null);
  const confirmEmail = typeof body?.confirmEmail === "string" ? body.confirmEmail.trim() : "";
  if (!confirmEmail || confirmEmail.toLowerCase() !== target.email.toLowerCase()) {
    return c.json({ error: "confirm_mismatch" }, 400);
  }

  await db.transaction(async (tx) => {
    await tx.update(classes).set({ teacherUserId: null }).where(eq(classes.teacherUserId, id));
    await tx.update(tournamentPairings).set({ whiteId: null }).where(eq(tournamentPairings.whiteId, id));
    await tx.update(tournamentPairings).set({ blackId: null }).where(eq(tournamentPairings.blackId, id));
    await tx.delete(users).where(eq(users.id, id));
    await tx.insert(adminAuditLog).values({
      actorUserId: actor.id,
      action: "user_delete",
      targetType: "user",
      targetId: id,
      meta: { email: target.email },
    });
  });
  return c.json({ ok: true });
});
