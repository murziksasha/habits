import { Hono } from "hono";
import { z } from "zod";
import { and, desc, eq, gte, ne, sql } from "drizzle-orm";
import { activityEvents, characters, parentStudentLinks, users } from "@eduforge/db";
import { requireStepUp } from "../../auth.js";
import { db } from "../../db.js";
import { sendMail, weeklyReportEmail } from "../../email.js";
import { runInactivePushReengage } from "../../services/reengage.js";
import {
  countUnverifiedUsers,
  runUnverifiedLifecycle,
} from "../../services/unverified-lifecycle.js";
import { runParentDigestBatch } from "../parents.js";
import { runHomeworkReminders } from "../reminders.js";
import { buildWeeklyStats } from "../reports.js";
import type { AdminVars } from "./types.js";

export const adminOpsRoutes = new Hono<{ Variables: AdminVars }>();

/** Ops dashboard: parent links, digests, weekly email readiness */
adminOpsRoutes.get("/ops/summary", async (c) => {
  const since7 = new Date(Date.now() - 7 * 86400000);

  const [linkCount] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(parentStudentLinks)
    .where(
      and(
        eq(parentStudentLinks.status, "active"),
        ne(parentStudentLinks.parentUserId, parentStudentLinks.studentUserId),
      ),
    );

  const [digests7] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(activityEvents)
    .where(
      and(
        eq(activityEvents.kind, "parent_digest_sent"),
        gte(activityEvents.createdAt, since7),
      ),
    );

  const [weeklyOptIn] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(users)
    .where(eq(users.weeklyEmailEnabled, true));

  const recentDigests = await db
    .select({
      userId: activityEvents.userId,
      payload: activityEvents.payload,
      createdAt: activityEvents.createdAt,
      displayName: characters.displayName,
    })
    .from(activityEvents)
    .leftJoin(characters, eq(characters.userId, activityEvents.userId))
    .where(eq(activityEvents.kind, "parent_digest_sent"))
    .orderBy(desc(activityEvents.createdAt))
    .limit(15);

  const unverified = await countUnverifiedUsers();

  return c.json({
    parentLinksActive: linkCount?.n ?? 0,
    digestsSentLast7d: digests7?.n ?? 0,
    weeklyEmailOptIn: weeklyOptIn?.n ?? 0,
    unverifiedUsers: unverified,
    recentDigests: recentDigests.map((r) => ({
      parentUserId: r.userId,
      parentName: r.displayName ?? "—",
      studentId: (r.payload as { studentId?: string })?.studentId ?? null,
      source: (r.payload as { source?: string })?.source ?? "—",
      createdAt: r.createdAt,
    })),
  });
});

const pushReengageBody = z.object({
  days: z.number().int().min(1).max(30).default(3),
});

adminOpsRoutes.post("/ops/push-reengage", async (c) => {
  const body = await c.req.json<Record<string, unknown>>().catch(() => ({} as Record<string, unknown>));
  const parsed = pushReengageBody.safeParse(body && typeof body === "object" ? body : {});
  if (!parsed.success) return c.json({ error: "invalid_input" }, 400);
  const result = await runInactivePushReengage(parsed.data.days);
  return c.json({ ok: true, ...result });
});

/** Weekly build/lesson quest nudge (in-app notify + best-effort push). */
adminOpsRoutes.post("/ops/weekly-quest-remind", async (c) => {
  const body = await c.req.json<Record<string, unknown>>().catch(() => ({} as Record<string, unknown>));
  const limit = Math.min(800, Math.max(50, Number(body.limit ?? 300)));
  const { runWeeklyQuestRemind } = await import("../../services/weekly-quest-remind.js");
  const result = await runWeeklyQuestRemind(limit);
  return c.json({ ok: true, ...result });
});

adminOpsRoutes.post("/ops/parent-digests", async (c) => {
  const actor = c.get("user");
  const denied = await requireStepUp(c);
  if (denied) return denied;
  const result = await runParentDigestBatch();
  const { writeAdminAudit } = await import("../../audit.js");
  await writeAdminAudit(db, {
    actorUserId: actor.id,
    action: "ops_parent_digests",
    targetType: "ops",
    targetId: "",
    meta: { stepUp: true, ...result },
  });
  return c.json({ ok: true, ...result });
});

adminOpsRoutes.post("/ops/homework-reminders", async (c) => {
  const actor = c.get("user");
  const denied = await requireStepUp(c);
  if (denied) return denied;
  const result = await runHomeworkReminders();
  const { writeAdminAudit } = await import("../../audit.js");
  await writeAdminAudit(db, {
    actorUserId: actor.id,
    action: "ops_homework_reminders",
    targetType: "ops",
    targetId: "",
    meta: { stepUp: true, ...result },
  });
  return c.json({ ok: true, ...result });
});

/** Preview weekly learner report for a user (no send) */
adminOpsRoutes.get("/ops/weekly-preview/:userId", async (c) => {
  const userId = c.req.param("userId") as string;
  const stats = await buildWeeklyStats(userId);
  if (!stats) return c.json({ error: "not_found" }, 404);
  const mail = weeklyReportEmail(stats);
  return c.json({ stats, preview: mail.text, subject: mail.subject });
});

/** Mark 7d+ unverified inactive; hard-delete 30d+ unverified */
adminOpsRoutes.post("/ops/unverified-lifecycle", async (c) => {
  const actor = c.get("user");
  const denied = await requireStepUp(c);
  if (denied) return denied;
  const result = await runUnverifiedLifecycle();
  const { writeAdminAudit } = await import("../../audit.js");
  await writeAdminAudit(db, {
    actorUserId: actor.id,
    action: "ops_unverified_lifecycle",
    targetType: "ops",
    targetId: "",
    meta: { stepUp: true, ...result },
  });
  return c.json({ ok: true, ...result });
});

/** Admin: trigger learner weekly send-all (same as reports, admin-gated here) */
adminOpsRoutes.post("/ops/weekly-learners", async (c) => {
  const actor = c.get("user");
  const denied = await requireStepUp(c);
  if (denied) return denied;
  const all = await db.query.users.findMany({
    where: eq(users.weeklyEmailEnabled, true),
  });
  const cutoff = new Date(Date.now() - 6 * 86400000);
  let sent = 0;
  let skipped = 0;
  for (const u of all) {
    if (u.lastWeeklyEmailAt && u.lastWeeklyEmailAt > cutoff) {
      skipped += 1;
      continue;
    }
    const stats = await buildWeeklyStats(u.id);
    if (!stats) continue;
    await sendMail(weeklyReportEmail(stats));
    await db
      .update(users)
      .set({ lastWeeklyEmailAt: new Date() })
      .where(eq(users.id, u.id));
    sent += 1;
  }
  const result = { sent, skipped, total: all.length };
  const { writeAdminAudit } = await import("../../audit.js");
  await writeAdminAudit(db, {
    actorUserId: actor.id,
    action: "ops_weekly_learners",
    targetType: "ops",
    targetId: "",
    meta: { stepUp: true, ...result },
  });
  return c.json({ ok: true, ...result });
});
