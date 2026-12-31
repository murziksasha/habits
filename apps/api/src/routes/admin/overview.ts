import { Hono } from "hono";
import { and, asc, eq, gte, ne, sql } from "drizzle-orm";
import {
  activityEvents,
  assignmentSubmissions,
  characters,
  classes,
  courses,
  lessons,
  organizations,
  parentStudentLinks,
  userCourseProgress,
  users,
} from "@eduforge/db";
import { db } from "../../db.js";
import type { AdminVars } from "./types.js";

export const adminOverviewRoutes = new Hono<{ Variables: AdminVars }>();

adminOverviewRoutes.get("/stats", async (c) => {
  const [userCount] = await db.select({ n: sql<number>`count(*)::int` }).from(users);
  const [lessonCount] = await db.select({ n: sql<number>`count(*)::int` }).from(lessons);
  const [courseCount] = await db.select({ n: sql<number>`count(*)::int` }).from(courses);
  const [xpSum] = await db
    .select({ n: sql<number>`coalesce(sum(${characters.globalXp}),0)::int` })
    .from(characters);
  return c.json({
    users: userCount?.n ?? 0,
    lessons: lessonCount?.n ?? 0,
    courses: courseCount?.n ?? 0,
    totalGlobalXp: xpSum?.n ?? 0,
  });
});

adminOverviewRoutes.get("/progress/overview", async (c) => {
  const rows = await db
    .select({
      slug: courses.slug,
      titleUk: courses.titleUk,
      learners: sql<number>`count(distinct ${userCourseProgress.userId})::int`,
      totalXp: sql<number>`coalesce(sum(${userCourseProgress.xp}),0)::int`,
    })
    .from(courses)
    .leftJoin(userCourseProgress, eq(userCourseProgress.courseId, courses.id))
    .groupBy(courses.id)
    .orderBy(asc(courses.sortOrder));
  return c.json({ courses: rows });
});

/* ——— Domain overview modules (read-only) ——— */

adminOverviewRoutes.get("/overview/classroom", async (c) => {
  const [orgN] = await db.select({ n: sql<number>`count(*)::int` }).from(organizations);
  const [classN] = await db.select({ n: sql<number>`count(*)::int` }).from(classes);
  const [hwN] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(assignmentSubmissions);
  return c.json({
    organizations: orgN?.n ?? 0,
    classes: classN?.n ?? 0,
    assignmentSubmissions: hwN?.n ?? 0,
  });
});

adminOverviewRoutes.get("/overview/parents", async (c) => {
  const since7 = new Date(Date.now() - 7 * 86400000);
  const [activeLinks] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(parentStudentLinks)
    .where(
      and(
        eq(parentStudentLinks.status, "active"),
        ne(parentStudentLinks.parentUserId, parentStudentLinks.studentUserId),
      ),
    );
  const [pendingLinks] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(parentStudentLinks)
    .where(eq(parentStudentLinks.status, "pending"));
  const [digests7] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(activityEvents)
    .where(
      and(
        eq(activityEvents.kind, "parent_digest_sent"),
        gte(activityEvents.createdAt, since7),
      ),
    );
  return c.json({
    activeLinks: activeLinks?.n ?? 0,
    pendingLinks: pendingLinks?.n ?? 0,
    digestsLast7d: digests7?.n ?? 0,
  });
});

adminOverviewRoutes.get("/overview/engagement", async (c) => {
  const { ACHIEVEMENT_CATALOG, SHOP_CATALOG, DAILY_QUEST_DEFS } = await import(
    "@eduforge/shared"
  );
  return c.json({
    achievements: ACHIEVEMENT_CATALOG.length,
    shopItems: SHOP_CATALOG.length,
    dailyQuests: DAILY_QUEST_DEFS.length,
  });
});

adminOverviewRoutes.get("/overview/programming", async (c) => {
  const {
    PLAYGROUND_CHALLENGES,
    PROGRAMMING_MINI_LESSON_SLUGS,
    weeklyMinisRaceSlugs,
  } = await import("@eduforge/shared");
  return c.json({
    playgroundChallenges: PLAYGROUND_CHALLENGES.length,
    minis: PROGRAMMING_MINI_LESSON_SLUGS.length,
    raceThisWeek: weeklyMinisRaceSlugs(),
  });
});
