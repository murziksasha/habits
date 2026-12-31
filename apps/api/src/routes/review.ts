import { Hono } from "hono";
import { and, asc, desc, eq, inArray, lt, lte, or, sql } from "drizzle-orm";
import { activityEvents, chessPersonalPuzzles, courses, exerciseReviews, flashcardStates, lessons, userLessonProgress } from "@eduforge/db";
import { authMiddleware, type AuthedUser } from "../auth.js";
import { db } from "../db.js";
import {
  buildInterleavedSet,
  isFirstTry,
  isMixedPracticeExercise,
  retentionSummary,
  type MixedExercise,
} from "@eduforge/shared";
import { logActivity } from "../engagement.js";
import { gradeExercise } from "../grade.js";
import { duePersonalPuzzles, gradePersonalAnswers, OWN_GAME_LESSON_ID, personalExercise } from "../services/chess-personal.js";
import { rateLimit } from "../rate-limit.js";
import { grantXpToUser } from "../services/character-progression.js";
import {
  clampWrongAttempts,
  recordExerciseLearning,
  REVIEW_XP_DAILY_CAP,
  reviewSessionXp,
  reviewXpEarnedToday,
} from "../services/exercise-learning.js";
import { buildReviewReasons, THEME_SIBLING_REASON } from "../services/review-queue.js";
import { resolveFsrsRuntimeConfig } from "../services/fsrs-config.js";
import { computeLessonFsrsMetrics } from "../services/spaced-due.js";

type Vars = { user: AuthedUser };

export const reviewRoutes = new Hono<{ Variables: Vars }>();


/** Due review count for nav badge: mistake-notebook exercises + scheduled flashcards. */
reviewRoutes.get("/due-count", authMiddleware, async (c) => {
  const user = c.get("user");
  const now = new Date();
  const [[exercise], [flashcard]] = await Promise.all([
    db
      .select({ n: sql<number>`count(*)::int` })
      .from(exerciseReviews)
      .where(and(eq(exerciseReviews.userId, user.id), lte(exerciseReviews.dueAt, now))),
    db
      .select({ n: sql<number>`count(*)::int` })
      .from(flashcardStates)
      .where(and(eq(flashcardStates.userId, user.id), lte(flashcardStates.nextReviewAt, now))),
  ]);
  const exerciseDue = exercise?.n ?? 0;
  const flashcardDue = flashcard?.n ?? 0;
  const fsrsCfg = resolveFsrsRuntimeConfig(user.id);
  return c.json({ exerciseDue, flashcardDue, due: exerciseDue + flashcardDue, scheduler: fsrsCfg.scheduler });
});


/**
 * Lessons worth reviewing: completed with low score, or many attempts without high mastery.
 * Query `from=exam` prioritizes recent exam_failed activity context (wrong types).
 */
reviewRoutes.get("/", authMiddleware, async (c) => {
  const user = c.get("user");
  const threshold = Number(c.req.query("threshold") ?? 0.85);
  const fromExam = c.req.query("from") === "exam";

  const rows = await db
    .select({
      lessonId: lessons.id,
      lessonTitleUk: lessons.titleUk,
      lessonTitleEn: lessons.titleEn,
      courseSlug: courses.slug,
      courseTitleUk: courses.titleUk,
      courseIcon: courses.icon,
      bestScore: userLessonProgress.bestScore,
      attempts: userLessonProgress.attempts,
      status: userLessonProgress.status,
      completedAt: userLessonProgress.completedAt,
      lastPracticedAt: userLessonProgress.lastPracticedAt,
      isExam: lessons.isExam,
    })
    .from(userLessonProgress)
    .innerJoin(lessons, eq(lessons.id, userLessonProgress.lessonId))
    .innerJoin(courses, eq(courses.id, lessons.courseId))
    .where(
      and(
        eq(userLessonProgress.userId, user.id),
        eq(courses.status, "published"),
        eq(courses.isVisible, true),
        or(
          and(
            eq(userLessonProgress.status, "completed"),
            lt(userLessonProgress.bestScore, threshold),
          ),
          and(
            sql`${userLessonProgress.attempts} >= 2`,
            lt(userLessonProgress.bestScore, threshold),
          ),
        ),
      ),
    )
    .orderBy(asc(userLessonProgress.bestScore))
    .limit(40);

  // Optional: pull last exam_failed wrong types for coaching banner
  let examContext: {
    courseSlug?: string;
    lessonId?: string;
    wrongTypes?: string[];
    accuracy?: number;
  } | null = null;
  if (fromExam) {
    const last = await db.query.activityEvents.findFirst({
      where: and(eq(activityEvents.userId, user.id), eq(activityEvents.kind, "exam_failed")),
      orderBy: [desc(activityEvents.createdAt)],
    });
    if (last?.payload && typeof last.payload === "object") {
      const p = last.payload as Record<string, unknown>;
      examContext = {
        courseSlug: typeof p.courseSlug === "string" ? p.courseSlug : undefined,
        lessonId: typeof p.lessonId === "string" ? p.lessonId : undefined,
        wrongTypes: Array.isArray(p.wrongTypes) ? (p.wrongTypes as string[]) : undefined,
        accuracy: typeof p.accuracy === "number" ? p.accuracy : undefined,
      };
    }
  }

  const now = new Date();
  const fsrsCfg = resolveFsrsRuntimeConfig(user.id);
  const items = rows.map((r) => {
    const leech = (r.attempts ?? 0) >= 4 && (r.bestScore ?? 0) < 0.7;
    const examCourseMatch = Boolean(
      examContext?.courseSlug && r.courseSlug === examContext.courseSlug,
    );
    // Forgetting-curve estimate (SPEC 91): only meaningful once the lesson was completed
    const memory = r.completedAt
      ? retentionSummary(
          {
            bestScore: r.bestScore ?? 0,
            attempts: r.attempts ?? 0,
            lastPracticedAt: r.lastPracticedAt ?? r.completedAt,
          },
          now,
        )
      : null;
    const fsrsMetrics =
      r.completedAt && fsrsCfg.computeFsrs
        ? computeLessonFsrsMetrics(
            {
              bestScore: r.bestScore ?? 0,
              attempts: r.attempts ?? 1,
              completedAt: r.completedAt,
              lastPracticedAt: r.lastPracticedAt,
            },
            now,
            fsrsCfg.targetRetention,
          )
        : null;
    const useFsrs = fsrsCfg.scheduler === "fsrs" && fsrsMetrics != null;
    const reasons = buildReviewReasons({
      bestScore: r.bestScore ?? 0,
      attempts: r.attempts ?? 0,
      status: r.status ?? "available",
      threshold,
      leech,
      examCourseMatch,
      fsrsRetrievabilityPct: useFsrs ? fsrsMetrics.retrievabilityPct : null,
    });
    return {
      ...r,
      retentionPct: useFsrs ? fsrsMetrics.retrievabilityPct : (memory?.retentionPct ?? null),
      stabilityDays: useFsrs ? fsrsMetrics.stabilityDays : (memory?.stabilityDays ?? null),
      dueInDays: useFsrs ? fsrsMetrics.dueInDays : (memory?.dueInDays ?? null),
      ...(fsrsCfg.shadowEnabled && fsrsMetrics ? { fsrsShadow: fsrsMetrics } : {}),
      scheduler: fsrsCfg.scheduler,
      masteryPct: Math.round((r.bestScore ?? 0) * 100),
      needsReview: true,
      leech,
      reasons,
      primaryReasonUk: reasons[0]?.labelUk ?? "",
      primaryReasonEn: reasons[0]?.labelEn ?? "",
    };
  });

  // Sort by FSRS retrievability when in FSRS cohort; always boost non-exam lessons in same course as last failed exam
  if (examContext?.courseSlug || fsrsCfg.scheduler === "fsrs") {
    items.sort((a, b) => {
      if (examContext?.courseSlug) {
        const aBoost = a.courseSlug === examContext.courseSlug && !a.isExam ? 1 : 0;
        const bBoost = b.courseSlug === examContext.courseSlug && !b.isExam ? 1 : 0;
        if (aBoost !== bBoost) return bBoost - aBoost;
      }
      if (fsrsCfg.scheduler === "fsrs") {
        const aRet = a.retentionPct ?? 100;
        const bRet = b.retentionPct ?? 100;
        if (aRet !== bRet) return aRet - bRet;
      }
      return (a.bestScore ?? 0) - (b.bestScore ?? 0);
    });
  }

  return c.json({
    threshold,
    scheduler: fsrsCfg.scheduler,
    items,
    count: items.length,
    examContext,
    fromExam,
  });
});

reviewRoutes.get("/stats", authMiddleware, async (c) => {
  const user = c.get("user");
  const [agg] = await db
    .select({
      total: sql<number>`count(*)::int`,
      mastered: sql<number>`count(*) filter (where ${userLessonProgress.bestScore} >= 0.85)::int`,
      weak: sql<number>`count(*) filter (where ${userLessonProgress.bestScore} < 0.85 and ${userLessonProgress.attempts} > 0)::int`,
    })
    .from(userLessonProgress)
    .where(eq(userLessonProgress.userId, user.id));

  return c.json({
    total: agg?.total ?? 0,
    mastered: agg?.mastered ?? 0,
    weak: agg?.weak ?? 0,
  });
});

/**
 * Interleaved retrieval practice (SPEC 91): mixed auto-gradable exercises from
 * completed (non-exam) lessons. Weak lessons are drawn more often.
 * Query: `course` (optional slug), `count` (1–20, default 10), `seed` (optional int).
 */
reviewRoutes.get("/mixed", authMiddleware, async (c) => {
  const user = c.get("user");
  const courseSlug = c.req.query("course")?.trim() || null;
  const count = Math.max(1, Math.min(20, Number(c.req.query("count") ?? 10) || 10));
  const seedRaw = Number(c.req.query("seed"));
  const seed = Number.isFinite(seedRaw) && seedRaw > 0 ? Math.floor(seedRaw) : Date.now() % 2_147_483_647;

  const conds = [
    eq(userLessonProgress.userId, user.id),
    eq(userLessonProgress.status, "completed"),
    eq(lessons.isExam, false),
    eq(courses.status, "published"),
    eq(courses.isVisible, true),
  ];
  if (courseSlug) conds.push(eq(courses.slug, courseSlug));

  const rows = await db
    .select({
      lessonId: lessons.id,
      lessonTitleUk: lessons.titleUk,
      lessonTitleEn: lessons.titleEn,
      exercises: lessons.exercises,
      courseSlug: courses.slug,
      bestScore: userLessonProgress.bestScore,
    })
    .from(userLessonProgress)
    .innerJoin(lessons, eq(lessons.id, userLessonProgress.lessonId))
    .innerJoin(courses, eq(courses.id, lessons.courseId))
    .where(and(...conds))
    .orderBy(asc(userLessonProgress.bestScore), desc(userLessonProgress.completedAt))
    .limit(60);

  const items = buildInterleavedSet(
    rows.map((r) => ({
      lessonId: r.lessonId,
      courseSlug: r.courseSlug,
      lessonTitleUk: r.lessonTitleUk,
      lessonTitleEn: r.lessonTitleEn || r.lessonTitleUk,
      bestScore: r.bestScore ?? 0,
      exercises: (r.exercises as MixedExercise[]) ?? [],
    })),
    { count, seed },
  );

  return c.json({
    seed,
    course: courseSlug,
    lessonsAvailable: rows.length,
    count: items.length,
    items,
  });
});

type SessionAnswer = {
  lessonId: string;
  exerciseId: string;
  answer?: unknown;
  wrongAttempts?: number;
  confidence?: number | null;
};

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function parseSessionAnswers(body: unknown): SessionAnswer[] {
  const raw = (body as { answers?: unknown } | null)?.answers;
  if (!Array.isArray(raw)) return [];
  return (raw.slice(0, 30) as SessionAnswer[]).filter(
    (a) =>
      typeof a?.lessonId === "string" &&
      (UUID_RE.test(a.lessonId) || a.lessonId === OWN_GAME_LESSON_ID) &&
      typeof a?.exerciseId === "string" &&
      a.exerciseId.length <= 128,
  );
}

/**
 * Shared grader for review sessions (mixed + mistakes): server-graded, first-try based,
 * records exercise attempts / mistake SRS and grants capped XP (SPEC 92).
 */
async function gradeReviewSession(
  user: AuthedUser,
  answers: SessionAnswer[],
  source: "mixed" | "mistakes",
) {
  // Puzzles from the learner's own games have their own SRS table (chess_personal_puzzles).
  const ownAnswers = answers.filter((a) => a.lessonId === OWN_GAME_LESSON_ID);
  const ownGraded = new Map(
    (await gradePersonalAnswers(user.id, ownAnswers)).map((r) => [r.exerciseId, r] as const),
  );
  const lessonIds = [...new Set(answers.filter((a) => a.lessonId !== OWN_GAME_LESSON_ID).map((a) => a.lessonId))];
  const lessonRows = lessonIds.length
    ? await db
        .select({ id: lessons.id, exercises: lessons.exercises })
        .from(lessons)
        .where(inArray(lessons.id, lessonIds))
    : [];
  const byKey = new Map<string, MixedExercise>();
  for (const l of lessonRows) {
    for (const e of (l.exercises as MixedExercise[]) ?? []) byKey.set(`${l.id}:${e.id}`, e);
  }

  const results = answers.map((a) => {
    if (a.lessonId === OWN_GAME_LESSON_ID) {
      const r = ownGraded.get(a.exerciseId);
      if (!r?.found) {
        return { lessonId: a.lessonId, exerciseId: a.exerciseId, type: "chess_puzzle", correct: false, firstTry: false, error: "not_found" as const };
      }
      return { lessonId: a.lessonId, exerciseId: a.exerciseId, type: "chess_puzzle", correct: r.correct, firstTry: r.firstTry, own: true as const };
    }
    const ex = byKey.get(`${a.lessonId}:${a.exerciseId}`);
    if (!ex || !isMixedPracticeExercise(ex)) {
      return {
        lessonId: a.lessonId,
        exerciseId: a.exerciseId,
        type: ex?.type ?? "",
        correct: false,
        firstTry: false,
        error: "not_found" as const,
      };
    }
    const g = gradeExercise(ex, a.answer, { userId: user.id });
    const wrongAttempts = clampWrongAttempts(a.wrongAttempts);
    return {
      lessonId: a.lessonId,
      exerciseId: a.exerciseId,
      type: ex.type,
      correct: g.correct,
      firstTry: isFirstTry({ correct: g.correct, wrongAttempts }),
    };
  });

  const valid = results.filter((r) => !("error" in r && r.error) && !("own" in r));
  await recordExerciseLearning(
    user.id,
    valid.map((r) => {
      const a = answers.find((x) => x.lessonId === r.lessonId && x.exerciseId === r.exerciseId);
      return {
        lessonId: r.lessonId,
        exerciseId: r.exerciseId,
        type: r.type,
        correct: r.correct,
        wrongAttempts: a?.wrongAttempts,
        confidence: a?.confidence ?? null,
      };
    }),
    source,
    byKey,
  ).catch(() => undefined);

  const correct = results.filter((r) => r.firstTry).length;
  const accuracy = results.length ? correct / results.length : 0;
  const earnedToday = await reviewXpEarnedToday(user.id).catch(() => REVIEW_XP_DAILY_CAP);
  const xpGain = reviewSessionXp(correct, earnedToday);
  if (xpGain > 0) {
    await grantXpToUser(user.id, xpGain, { applySpark: false }).catch(() => undefined);
  }

  await logActivity(db, user.id, source === "mixed" ? "mixed_practice" : "mistakes_practice", {
    total: results.length,
    correct,
    accuracy,
    lessons: lessonIds.length,
    xpGain,
  }).catch(() => undefined);

  return { results, correct, total: results.length, accuracy, xpGain, xpCapReached: earnedToday + xpGain >= REVIEW_XP_DAILY_CAP };
}

/**
 * Grade a mixed practice session server-side. Body:
 * `{ answers: [{ lessonId, exerciseId, answer, wrongAttempts?, confidence? }] }` (max 30).
 * `correct` counts first-try answers (no wrong soft attempts).
 */
reviewRoutes.post("/mixed/check", authMiddleware, async (c) => {
  const user = c.get("user");
  const limited = await rateLimit({ key: `mixed:${user.id}`, limit: 30, windowMs: 60_000 });
  if (!limited.ok) {
    return c.json({ error: "rate_limited", retryAfter: limited.retryAfterSec }, 429);
  }
  const answers = parseSessionAnswers(await c.req.json<Record<string, unknown>>().catch(() => null));
  if (!answers.length) return c.json({ error: "no_answers" }, 400);
  return c.json(await gradeReviewSession(user, answers, "mixed"));
});

/**
 * Mistake notebook (exercise-level SRS): due exercises the learner struggled with.
 */
reviewRoutes.get("/mistakes", authMiddleware, async (c) => {
  const user = c.get("user");
  const limit = Math.max(1, Math.min(20, Number(c.req.query("limit") ?? 10) || 10));
  const now = new Date();

  const due = await db
    .select({
      lessonId: exerciseReviews.lessonId,
      exerciseId: exerciseReviews.exerciseId,
      repetitions: exerciseReviews.repetitions,
      lapses: exerciseReviews.lapses,
      dueAt: exerciseReviews.dueAt,
      fsrsStability: exerciseReviews.fsrsStability,
      fsrsDifficulty: exerciseReviews.fsrsDifficulty,
      fsrsDueAt: exerciseReviews.fsrsDueAt,
      scheduler: exerciseReviews.scheduler,
      reason: exerciseReviews.reason,
      lessonTitleUk: lessons.titleUk,
      lessonTitleEn: lessons.titleEn,
      exercises: lessons.exercises,
      courseSlug: courses.slug,
    })
    .from(exerciseReviews)
    .innerJoin(lessons, eq(lessons.id, exerciseReviews.lessonId))
    .innerJoin(courses, eq(courses.id, lessons.courseId))
    .where(and(eq(exerciseReviews.userId, user.id), lte(exerciseReviews.dueAt, now)))
    .orderBy(asc(exerciseReviews.dueAt))
    .limit(limit * 2);

  const lessonItems = due
    .map((r) => {
      const exercise = ((r.exercises as MixedExercise[]) ?? []).find((e) => e.id === r.exerciseId);
      if (!exercise || !isMixedPracticeExercise(exercise)) return null;
      return {
        lessonId: r.lessonId,
        courseSlug: r.courseSlug,
        lessonTitleUk: r.lessonTitleUk,
        lessonTitleEn: r.lessonTitleEn || r.lessonTitleUk,
        lapses: r.lapses,
        repetitions: r.repetitions,
        scheduler: r.scheduler,
        fsrsStability: r.fsrsStability,
        fsrsDifficulty: r.fsrsDifficulty,
        fsrsDueAt: r.fsrsDueAt,
        reason: r.reason === "theme_sibling" ? THEME_SIBLING_REASON : null,
        exercise,
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  // Own-game puzzles share the notebook: up to a third of the session, more when lessons have fewer due.
  const ownRows = await duePersonalPuzzles(user.id, limit);
  const ownSlots = Math.min(ownRows.length, Math.max(Math.ceil(limit / 3), limit - lessonItems.length));
  const items = [
    ...lessonItems.slice(0, limit - ownSlots),
    ...ownRows.slice(0, ownSlots).map((r) => ({
      lessonId: OWN_GAME_LESSON_ID,
      courseSlug: "",
      lessonTitleUk: "З ваших партій",
      lessonTitleEn: "From your games",
      lapses: r.lapses,
      repetitions: r.repetitions,
      reason: "own_game" as const,
      exercise: personalExercise(r).exercise as unknown as MixedExercise,
    })),
  ];

  const fsrsCfg = resolveFsrsRuntimeConfig(user.id);
  const [agg] = await db
    .select({
      total: sql<number>`count(*)::int`,
      due: sql<number>`count(*) filter (where ${exerciseReviews.dueAt} <= now())::int`,
      fsrsDue: sql<number>`count(*) filter (where ${exerciseReviews.fsrsDueAt} <= now())::int`,
      graduated: sql<number>`count(*) filter (where ${exerciseReviews.repetitions} >= 4 and ${exerciseReviews.intervalDays} >= 21)::int`,
    })
    .from(exerciseReviews)
    .where(eq(exerciseReviews.userId, user.id));

  const [own] = await db
    .select({ due: sql<number>`count(*) filter (where ${chessPersonalPuzzles.dueAt} <= now())::int` })
    .from(chessPersonalPuzzles)
    .where(eq(chessPersonalPuzzles.userId, user.id));

  return c.json({
    items,
    count: items.length,
    /** Due puzzles from the learner's own games (reason "own_game"); some are in `items`, all are at /play/puzzles. */
    ownGameDue: own?.due ?? 0,
    due: agg?.due ?? 0,
    ...(fsrsCfg.computeFsrs ? { fsrsDue: agg?.fsrsDue ?? 0 } : {}),
    scheduler: fsrsCfg.scheduler,
    total: agg?.total ?? 0,
    graduated: agg?.graduated ?? 0,
  });
});

reviewRoutes.post("/mistakes/check", authMiddleware, async (c) => {
  const user = c.get("user");
  const limited = await rateLimit({ key: `mistakes:${user.id}`, limit: 30, windowMs: 60_000 });
  if (!limited.ok) {
    return c.json({ error: "rate_limited", retryAfter: limited.retryAfterSec }, 429);
  }
  const answers = parseSessionAnswers(await c.req.json<Record<string, unknown>>().catch(() => null));
  if (!answers.length) return c.json({ error: "no_answers" }, 400);
  return c.json(await gradeReviewSession(user, answers, "mistakes"));
});
