import { Hono } from "hono";
import { and, eq, gte, inArray, sql } from "drizzle-orm";
import {
  activityEvents,
  assignmentSubmissions,
  certificates,
  characters,
  courses,
  exerciseReviews,
  flashcardStates,
  learningMilestones,
  lessons,
  skillAttempts,
  userCourseProgress,
  userLessonProgress,
  users,
} from "@eduforge/db";
import {
  isoWeekBounds,
  PLAYGROUND_CHALLENGES,
  type ReviewOutcomeSample,
  type SchedulerKind,
  PROGRAMMING_MINI_LESSON_SLUGS,
  weeklyMinisRaceSlugs,
} from "@eduforge/shared";
import { db } from "../../db.js";
import {
  funnelHistoryToCsv,
  productFunnelCompare,
  productFunnelCounts,
} from "../../services/product-analytics.js";
import { buildFsrsCohortReport, resolveFsrsRuntimeConfig } from "../../services/fsrs-config.js";
import type { AdminVars } from "./types.js";

export const adminMetricsRoutes = new Hono<{ Variables: AdminVars }>();

export type AdminMetrics = {
  windowDays: number;
  since: string;
  totals: {
    users: number;
    certificates: number;
    streakShieldsHeld: number;
    avgStreakDays: number;
  };
  engagement: {
    activeUsers: number;
    activeUsers30d: number;
    lessonsCompleted: number;
    xpFromAttempts: number;
    homeworkCompleted: number;
  };
  programming: {
    learners: number;
    lessonsCompletedAll: number;
    lessonsCompletedWindow: number;
    lessonsTotal: number;
  };
  playground: {
    catalogChallenges: number;
    solvesWindow: number;
    solvesAllTime: number;
  };
  minis: {
    catalog: number;
    completionsAllTime: number;
    raceParticipantsThisWeek: number;
    raceFeatured: number;
  };
  exams: {
    catalog: number;
    passedAllTime: number;
    passedWindow: number;
    deepTrackLearners: number;
  };
  topActivityKinds: { kind: string; n: number }[];
  /** Core product funnel (activity_events kinds) for admin metrics UI */
  productFunnel: {
    firstLessonComplete: number;
    lessonCompleted: number;
    examPassed: number;
    examFailed: number;
    windowDays: number;
  };
  /** Current vs previous equal window */
  productFunnelHistory?: Awaited<ReturnType<typeof productFunnelCompare>>;
};

export async function buildAdminMetrics(daysRaw?: number): Promise<AdminMetrics> {
  const days = Math.min(90, Math.max(7, Number(daysRaw ?? 7)));
  const since = new Date(Date.now() - days * 86400000);
  const since30 = new Date(Date.now() - 30 * 86400000);

  const [usersTotal] = await db.select({ n: sql<number>`count(*)::int` }).from(users);

  const [active7] = await db
    .select({ n: sql<number>`count(distinct ${activityEvents.userId})::int` })
    .from(activityEvents)
    .where(gte(activityEvents.createdAt, since));

  const [lessons7] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(activityEvents)
    .where(
      and(
        eq(activityEvents.kind, "lesson_completed"),
        gte(activityEvents.createdAt, since),
      ),
    );

  const [xp7] = await db
    .select({
      n: sql<number>`coalesce(sum(${skillAttempts.xpGained}), 0)::int`,
    })
    .from(skillAttempts)
    .where(gte(skillAttempts.createdAt, since));

  const [pgSolves7] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(learningMilestones)
    .where(
      and(
        sql`${learningMilestones.code} like 'pg_ch_%'`,
        gte(learningMilestones.unlockedAt, since),
      ),
    );

  const [pgSolvesAll] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(learningMilestones)
    .where(sql`${learningMilestones.code} like 'pg_ch_%'`);

  const progCourse = await db.query.courses.findFirst({
    where: eq(courses.slug, "programming"),
  });
  let programming = {
    learners: 0,
    lessonsCompletedAll: 0,
    lessonsCompletedWindow: 0,
    lessonsTotal: 0,
  };
  if (progCourse) {
    const [learners] = await db
      .select({
        n: sql<number>`count(distinct ${userCourseProgress.userId})::int`,
      })
      .from(userCourseProgress)
      .where(eq(userCourseProgress.courseId, progCourse.id));
    const [doneAll] = await db
      .select({ n: sql<number>`count(*)::int` })
      .from(userLessonProgress)
      .where(
        and(
          eq(userLessonProgress.courseId, progCourse.id),
          eq(userLessonProgress.status, "completed"),
        ),
      );
    const [doneW] = await db
      .select({ n: sql<number>`count(*)::int` })
      .from(userLessonProgress)
      .where(
        and(
          eq(userLessonProgress.courseId, progCourse.id),
          eq(userLessonProgress.status, "completed"),
          gte(userLessonProgress.completedAt, since),
        ),
      );
    const [lt] = await db
      .select({ n: sql<number>`count(*)::int` })
      .from(lessons)
      .where(eq(lessons.courseId, progCourse.id));
    programming = {
      learners: learners?.n ?? 0,
      lessonsCompletedAll: doneAll?.n ?? 0,
      lessonsCompletedWindow: doneW?.n ?? 0,
      lessonsTotal: lt?.n ?? 0,
    };
  }

  const [certs] = await db.select({ n: sql<number>`count(*)::int` }).from(certificates);
  const [hwDone] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(assignmentSubmissions)
    .where(
      and(
        eq(assignmentSubmissions.status, "completed"),
        gte(assignmentSubmissions.completedAt, since),
      ),
    );

  const [shields] = await db
    .select({
      n: sql<number>`coalesce(sum(${characters.streakFreezes}), 0)::int`,
    })
    .from(characters);

  const [avgStreak] = await db
    .select({
      n: sql<number>`coalesce(avg(${characters.streakDays}), 0)::float`,
    })
    .from(characters);

  const topKinds = await db
    .select({
      kind: activityEvents.kind,
      n: sql<number>`count(*)::int`,
    })
    .from(activityEvents)
    .where(gte(activityEvents.createdAt, since))
    .groupBy(activityEvents.kind)
    .orderBy(sql`count(*) desc`)
    .limit(12);

  const [active30] = await db
    .select({ n: sql<number>`count(distinct ${activityEvents.userId})::int` })
    .from(activityEvents)
    .where(gte(activityEvents.createdAt, since30));

  // Programming minis stats
  let minisCompletionsAll = 0;
  let raceParticipants = 0;
  const raceSlugs = weeklyMinisRaceSlugs();
  const { startsAt: weekStart } = isoWeekBounds();
  if (progCourse) {
    const miniSlugs = [...PROGRAMMING_MINI_LESSON_SLUGS];
    const progLessons = await db.query.lessons.findMany({
      where: eq(lessons.courseId, progCourse.id),
    });
    const miniIds = progLessons
      .filter((l) => miniSlugs.includes(l.slug as (typeof miniSlugs)[number]))
      .map((l) => l.id);
    if (miniIds.length) {
      const [mc] = await db
        .select({ n: sql<number>`count(*)::int` })
        .from(userLessonProgress)
        .where(
          and(
            eq(userLessonProgress.courseId, progCourse.id),
            eq(userLessonProgress.status, "completed"),
            inArray(userLessonProgress.lessonId, miniIds),
          ),
        );
      minisCompletionsAll = mc?.n ?? 0;
    }
    const raceIds = progLessons
      .filter((l) => raceSlugs.includes(l.slug))
      .map((l) => l.id);
    if (raceIds.length) {
      const [rp] = await db
        .select({
          n: sql<number>`count(distinct ${userLessonProgress.userId})::int`,
        })
        .from(userLessonProgress)
        .where(
          and(
            eq(userLessonProgress.courseId, progCourse.id),
            eq(userLessonProgress.status, "completed"),
            inArray(userLessonProgress.lessonId, raceIds),
            gte(userLessonProgress.completedAt, weekStart),
          ),
        );
      raceParticipants = rp?.n ?? 0;
    }
  }

  return {
    windowDays: days,
    since: since.toISOString(),
    totals: {
      users: usersTotal?.n ?? 0,
      certificates: certs?.n ?? 0,
      streakShieldsHeld: shields?.n ?? 0,
      avgStreakDays: Math.round((avgStreak?.n ?? 0) * 10) / 10,
    },
    engagement: {
      activeUsers: active7?.n ?? 0,
      activeUsers30d: active30?.n ?? 0,
      lessonsCompleted: lessons7?.n ?? 0,
      xpFromAttempts: xp7?.n ?? 0,
      homeworkCompleted: hwDone?.n ?? 0,
    },
    programming,
    playground: {
      catalogChallenges: PLAYGROUND_CHALLENGES.length,
      solvesWindow: pgSolves7?.n ?? 0,
      solvesAllTime: pgSolvesAll?.n ?? 0,
    },
    minis: {
      catalog: PROGRAMMING_MINI_LESSON_SLUGS.length,
      completionsAllTime: minisCompletionsAll,
      raceParticipantsThisWeek: raceParticipants,
      raceFeatured: raceSlugs.length,
    },
    exams: await (async () => {
      const [catalog] = await db
        .select({ n: sql<number>`count(*)::int` })
        .from(lessons)
        .where(eq(lessons.isExam, true));
      const [passedAll] = await db
        .select({ n: sql<number>`count(*)::int` })
        .from(userLessonProgress)
        .innerJoin(lessons, eq(lessons.id, userLessonProgress.lessonId))
        .where(
          and(
            eq(userLessonProgress.status, "completed"),
            eq(lessons.isExam, true),
          ),
        );
      const [passedW] = await db
        .select({ n: sql<number>`count(*)::int` })
        .from(userLessonProgress)
        .innerJoin(lessons, eq(lessons.id, userLessonProgress.lessonId))
        .where(
          and(
            eq(userLessonProgress.status, "completed"),
            eq(lessons.isExam, true),
            gte(userLessonProgress.completedAt, since),
          ),
        );
      const deepSlugs = [
        "typescript",
        "html_semantics",
        "css_layout",
        "qa_theory",
        "js_fundamentals",
        "react_fundamentals",
        "sql_fundamentals",
        "node_fundamentals",
        "express_fundamentals",
        "embedded_cpp",
      ];
      const deepCourses = await db.query.courses.findMany();
      const deepIds = deepCourses.filter((c) => deepSlugs.includes(c.slug)).map((c) => c.id);
      let deepTrackLearners = 0;
      if (deepIds.length) {
        const [row] = await db
          .select({
            n: sql<number>`count(distinct ${userCourseProgress.userId})::int`,
          })
          .from(userCourseProgress)
          .where(inArray(userCourseProgress.courseId, deepIds));
        deepTrackLearners = row?.n ?? 0;
      }
      return {
        catalog: catalog?.n ?? 0,
        passedAllTime: passedAll?.n ?? 0,
        passedWindow: passedW?.n ?? 0,
        deepTrackLearners,
      };
    })(),
    topActivityKinds: topKinds,
    productFunnel: await productFunnelCounts(db, days),
    productFunnelHistory: await productFunnelCompare(db, days),
  };
}

function metricsToCsv(m: AdminMetrics): string {
  const esc = (v: string | number) => {
    const s = String(v);
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const rows: [string, string | number][] = [
    ["windowDays", m.windowDays],
    ["since", m.since],
    ["users", m.totals.users],
    ["certificates", m.totals.certificates],
    ["streakShieldsHeld", m.totals.streakShieldsHeld],
    ["avgStreakDays", m.totals.avgStreakDays],
    ["activeUsers", m.engagement.activeUsers],
    ["activeUsers30d", m.engagement.activeUsers30d],
    ["lessonsCompleted", m.engagement.lessonsCompleted],
    ["xpFromAttempts", m.engagement.xpFromAttempts],
    ["homeworkCompleted", m.engagement.homeworkCompleted],
    ["programmingLearners", m.programming.learners],
    ["programmingLessonsWindow", m.programming.lessonsCompletedWindow],
    ["programmingLessonsAll", m.programming.lessonsCompletedAll],
    ["programmingLessonsTotal", m.programming.lessonsTotal],
    ["playgroundCatalog", m.playground.catalogChallenges],
    ["playgroundSolvesWindow", m.playground.solvesWindow],
    ["playgroundSolvesAll", m.playground.solvesAllTime],
    ["minisCatalog", m.minis.catalog],
    ["minisCompletionsAllTime", m.minis.completionsAllTime],
    ["minisRaceParticipantsWeek", m.minis.raceParticipantsThisWeek],
    ["minisRaceFeatured", m.minis.raceFeatured],
    ["examsCatalog", m.exams.catalog],
    ["examsPassedAllTime", m.exams.passedAllTime],
    ["examsPassedWindow", m.exams.passedWindow],
    ["deepTrackLearners", m.exams.deepTrackLearners],
    ["funnelFirstLesson", m.productFunnel.firstLessonComplete],
    ["funnelLessonCompleted", m.productFunnel.lessonCompleted],
    ["funnelExamPassed", m.productFunnel.examPassed],
    ["funnelExamFailed", m.productFunnel.examFailed],
  ];
  for (const k of m.topActivityKinds) {
    rows.push([`activity:${k.kind}`, k.n]);
  }
  const lines = ["metric,value", ...rows.map(([k, v]) => `${esc(k)},${esc(v)}`)];
  return lines.join("\n");
}

/** Rich product metrics for admin dashboard (7d / 30d windows) */
adminMetricsRoutes.get("/metrics", async (c) => {
  const days = Number(c.req.query("days") ?? 7);
  const data = await buildAdminMetrics(days);
  return c.json(data);
});

/** Same metrics as CSV download */
adminMetricsRoutes.get("/metrics.csv", async (c) => {
  const days = Number(c.req.query("days") ?? 7);
  const data = await buildAdminMetrics(days);
  const csv = metricsToCsv(data);
  const filename = `eduforge-metrics-${data.windowDays}d.csv`;
  return new Response(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
});

/** Product funnel current vs previous window as CSV */
adminMetricsRoutes.get("/metrics/funnel.csv", async (c) => {
  const days = Number(c.req.query("days") ?? 7);
  const history = await productFunnelCompare(db, days);
  const csv = funnelHistoryToCsv(history);
  const filename = `eduforge-funnel-${history.windowDays}d.csv`;
  return new Response(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
});

/** FSRS vs SM-2 cohort comparison across mistake notebook exercises and flashcards */
adminMetricsRoutes.get("/metrics/fsrs-cohorts", async (c) => {
  const daysRaw = Number(c.req.query("days") ?? 30);
  const windowDays = Number.isFinite(daysRaw) ? Math.min(90, Math.max(1, Math.floor(daysRaw))) : 30;
  const since = new Date(Date.now() - windowDays * 86_400_000);
  const cfg = resolveFsrsRuntimeConfig("admin");

  const [exRows, fcRows] = await Promise.all([
    db
      .select({
        userId: exerciseReviews.userId,
        scheduler: exerciseReviews.scheduler,
        repetitions: exerciseReviews.repetitions,
        lastReviewedAt: exerciseReviews.lastReviewedAt,
      })
      .from(exerciseReviews)
      .where(gte(exerciseReviews.lastReviewedAt, since))
      .limit(10_000),
    db
      .select({
        userId: flashcardStates.userId,
        scheduler: flashcardStates.scheduler,
        lastRating: flashcardStates.lastRating,
        lastReviewedAt: flashcardStates.lastReviewedAt,
      })
      .from(flashcardStates)
      .where(gte(flashcardStates.lastReviewedAt, since))
      .limit(10_000),
  ]);

  const toDayKey = (d: Date | null) => (d ? d.toISOString().slice(0, 10) : since.toISOString().slice(0, 10));
  const normalizeSched = (s: string | null): SchedulerKind => (s === "fsrs" ? "fsrs" : "sm2");

  const exerciseSamples: ReviewOutcomeSample[] = exRows.map((r) => ({
    scheduler: normalizeSched(r.scheduler),
    userId: r.userId,
    recalled: r.repetitions > 0,
    dayKey: toDayKey(r.lastReviewedAt),
  }));

  const flashcardSamples: ReviewOutcomeSample[] = fcRows.map((r) => ({
    scheduler: normalizeSched(r.scheduler),
    userId: r.userId,
    recalled: (r.lastRating ?? 0) >= 2,
    dayKey: toDayKey(r.lastReviewedAt),
  }));

  return c.json(
    buildFsrsCohortReport({
      windowDays,
      rolloutPercent: cfg.rolloutPercent,
      shadowEnabled: cfg.shadowEnabled,
      targetRetention: cfg.targetRetention,
      exerciseSamples,
      flashcardSamples,
    }),
  );
});
