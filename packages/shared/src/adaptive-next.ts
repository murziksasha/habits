/**
 * ML-lite adaptive next-step scoring.
 * Feature-based logistic blend — no external model required.
 * Can later load weights from ADAPTIVE_WEIGHTS_JSON.
 */

export type AdaptiveFeatures = {
  /** 0–1 mastery of last lesson */
  lastMastery: number;
  /** attempts on last lesson */
  attempts: number;
  /** streak days (capped) */
  streakDays: number;
  /** days since last activity */
  daysInactive: number;
  /** whether item is weak/review */
  isWeak: boolean;
  /** whether item is exam-related */
  isExam: boolean;
  /** base priority from rules engine */
  basePriority: number;
};

export type AdaptiveWeights = {
  intercept: number;
  lastMastery: number;
  attempts: number;
  streakDays: number;
  daysInactive: number;
  isWeak: number;
  isExam: number;
  basePriority: number;
};

/** Default weights: prefer weak items and recent continuity. */
export const DEFAULT_ADAPTIVE_WEIGHTS: AdaptiveWeights = {
  intercept: 0.2,
  lastMastery: -0.8,
  attempts: 0.15,
  streakDays: 0.05,
  daysInactive: 0.25,
  isWeak: 1.2,
  isExam: 0.3,
  basePriority: 0.08,
};

function sigmoid(x: number) {
  return 1 / (1 + Math.exp(-Math.max(-20, Math.min(20, x))));
}

const WEIGHT_KEYS: (keyof AdaptiveWeights)[] = [
  "intercept",
  "lastMastery",
  "attempts",
  "streakDays",
  "daysInactive",
  "isWeak",
  "isExam",
  "basePriority",
];

function pickNumericWeights(parsed: unknown): Partial<AdaptiveWeights> {
  if (!parsed || typeof parsed !== "object") return {};
  const out: Partial<AdaptiveWeights> = {};
  const obj = parsed as Record<string, unknown>;
  for (const k of WEIGHT_KEYS) {
    const v = obj[k];
    if (typeof v === "number" && Number.isFinite(v)) {
      out[k] = v;
    }
  }
  return out;
}

/** Load weights from ADAPTIVE_WEIGHTS_JSON; invalid JSON / non-numeric keys fall back. */
export function loadAdaptiveWeights(
  env: Record<string, string | undefined> = {},
): AdaptiveWeights {
  const raw = env.ADAPTIVE_WEIGHTS_JSON;
  if (!raw) return { ...DEFAULT_ADAPTIVE_WEIGHTS };
  try {
    const parsed = JSON.parse(raw) as unknown;
    return { ...DEFAULT_ADAPTIVE_WEIGHTS, ...pickNumericWeights(parsed) };
  } catch {
    return { ...DEFAULT_ADAPTIVE_WEIGHTS };
  }
}

/**
 * Score in ~0–30 range compatible with existing priority sorting.
 */
export function adaptiveScore(
  f: AdaptiveFeatures,
  weights: AdaptiveWeights = DEFAULT_ADAPTIVE_WEIGHTS,
): number {
  const z =
    weights.intercept +
    weights.lastMastery * f.lastMastery +
    weights.attempts * Math.min(10, f.attempts) +
    weights.streakDays * Math.min(30, f.streakDays) +
    weights.daysInactive * Math.min(14, f.daysInactive) +
    weights.isWeak * (f.isWeak ? 1 : 0) +
    weights.isExam * (f.isExam ? 1 : 0) +
    weights.basePriority * f.basePriority;
  const p = sigmoid(z);
  return f.basePriority * 0.4 + p * 25;
}

export function rankByAdaptive<T extends { priority: number }>(
  items: T[],
  featuresOf: (item: T) => AdaptiveFeatures,
  weights?: AdaptiveWeights,
): (T & { adaptiveScore: number })[] {
  const w = weights ?? DEFAULT_ADAPTIVE_WEIGHTS;
  return items
    .map((item) => ({
      ...item,
      adaptiveScore: adaptiveScore(featuresOf(item), w),
    }))
    .sort((a, b) => b.adaptiveScore - a.adaptiveScore);
}

/** Large/featured courses that always display a placement test CTA on their course page. */
export const PLACEMENT_CTA_COURSE_SLUGS = [
  "english",
  "programming",
  "sql_fundamentals",
  "js_fundamentals",
  "chess",
] as const;

/** Show a placement CTA on featured large courses or any course with >= 12 lessons. */
export function shouldShowPlacementCta(courseSlug: string, totalLessons = 0): boolean {
  if ((PLACEMENT_CTA_COURSE_SLUGS as readonly string[]).includes(courseSlug)) return true;
  return totalLessons >= 12;
}

/** Route to the course's placement quiz page. */
export function placementHrefForCourse(courseSlug: string): string {
  if (courseSlug === "english") return "/placement";
  if (courseSlug === "programming") return "/placement/programming";
  return `/placement/${encodeURIComponent(courseSlug)}`;
}

export type AdaptiveLessonRef = {
  id: string;
  titleUk: string;
  titleEn?: string | null;
  difficulty?: number | null;
  bestScore?: number | null;
};

export type AdaptiveDifficultyMode = "review" | "steady" | "skip_ahead";

export type AdaptiveDifficultyInput = {
  /** Recent completed lesson accuracy scores in [0, 1], newest first (up to 5 used). */
  recentScores: number[];
  nextLesson?: AdaptiveLessonRef | null;
  skipAheadLesson?: AdaptiveLessonRef | null;
  reviewLesson?: AdaptiveLessonRef | null;
};

export type AdaptiveDifficultySuggestion = {
  mode: AdaptiveDifficultyMode;
  recentAccuracy: number | null;
  sampleSize: number;
  difficultyDelta: -1 | 0 | 1;
  recommendedLesson: AdaptiveLessonRef | null;
  titleUk: string;
  titleEn: string;
  reasonUk: string;
  reasonEn: string;
};

/**
 * Recommend next lesson and difficulty step based on recent lesson accuracy:
 * - < 70% accuracy (with >= 2 samples, or 1 sample < 65%): suggest reviewing a weak lesson
 * - >= 92% accuracy (with >= 3 samples) and a skip-ahead target exists: suggest skipping ahead
 * - otherwise: steady progression to the next lesson
 */
export function suggestAdaptiveNextStep(
  input: AdaptiveDifficultyInput,
): AdaptiveDifficultySuggestion {
  const scores = input.recentScores
    .filter((s) => typeof s === "number" && Number.isFinite(s))
    .slice(0, 5)
    .map((s) => Math.min(1, Math.max(0, s)));

  const sampleSize = scores.length;
  const recentAccuracy =
    sampleSize > 0
      ? Math.round((scores.reduce((sum, s) => sum + s, 0) / sampleSize) * 1000) / 1000
      : null;
  const pct = recentAccuracy != null ? Math.round(recentAccuracy * 100) : null;

  if (
    recentAccuracy != null &&
    ((sampleSize >= 2 && recentAccuracy < 0.7) || (sampleSize === 1 && recentAccuracy < 0.65)) &&
    (input.reviewLesson || input.nextLesson)
  ) {
    const target = input.reviewLesson ?? input.nextLesson ?? null;
    return {
      mode: "review",
      recentAccuracy,
      sampleSize,
      difficultyDelta: -1,
      recommendedLesson: target,
      titleUk: "Варто закріпити базу",
      titleEn: "Reinforce fundamentals first",
      reasonUk: `Середня точність останніх уроків — ${pct}%. Рекомендуємо повторити слабший урок перед рухом далі.`,
      reasonEn: `Recent lesson accuracy is ${pct}%. Reviewing an earlier lesson will strengthen your foundation before moving on.`,
    };
  }

  if (
    recentAccuracy != null &&
    sampleSize >= 3 &&
    recentAccuracy >= 0.92 &&
    input.skipAheadLesson
  ) {
    return {
      mode: "skip_ahead",
      recentAccuracy,
      sampleSize,
      difficultyDelta: 1,
      recommendedLesson: input.skipAheadLesson,
      titleUk: "Можна підвищити складність",
      titleEn: "Ready to skip ahead",
      reasonUk: `Середня точність останніх ${sampleSize} уроків — ${pct}%. Ви впевнено йдете — можна перейти до складнішого уроку.`,
      reasonEn: `Your accuracy across the last ${sampleSize} lessons is ${pct}%. You're breezing through — jump ahead to a more challenging lesson.`,
    };
  }

  const steadyTarget = input.nextLesson ?? input.reviewLesson ?? null;
  return {
    mode: "steady",
    recentAccuracy,
    sampleSize,
    difficultyDelta: 0,
    recommendedLesson: steadyTarget,
    titleUk: "Оптимальний темп",
    titleEn: "Steady pace",
    reasonUk:
      pct != null
        ? `Середня точність — ${pct}%. Продовжуйте за основним маршрутом.`
        : "Продовжуйте за основним маршрутом курсу.",
    reasonEn:
      pct != null
        ? `Recent accuracy is ${pct}%. Continue on the standard course path.`
        : "Continue along the standard course path.",
  };
}

export type AdaptiveUnitInput = {
  lessons: {
    id: string;
    titleUk: string;
    titleEn?: string | null;
    status: string;
    bestScore: number;
    locked?: boolean;
    isExam?: boolean;
    difficulty?: number | null;
    completedAt?: Date | string | null;
  }[];
};

/** Extract recent accuracy scores and candidate lessons (next, review, skip-ahead) from course units. */
export function pickAdaptiveCandidates(units: readonly AdaptiveUnitInput[]): AdaptiveDifficultyInput {
  const flat: (AdaptiveUnitInput["lessons"][number] & { unitIdx: number; flatIdx: number })[] = [];
  units.forEach((u, unitIdx) => {
    u.lessons.forEach((l) => {
      flat.push({ ...l, unitIdx, flatIdx: flat.length });
    });
  });

  const completed = flat.filter((l) => l.status === "completed");
  const completedSorted = [...completed].sort((a, b) => {
    const ta = a.completedAt ? new Date(a.completedAt).getTime() : 0;
    const tb = b.completedAt ? new Date(b.completedAt).getTime() : 0;
    if (tb !== ta) return tb - ta;
    return b.flatIdx - a.flatIdx;
  });
  const recentScores = completedSorted.slice(0, 5).map((l) => l.bestScore ?? 0);

  const openLessons = flat.filter((l) => !l.locked && l.status !== "completed");
  const next = openLessons[0] ?? null;

  const weakCompleted = [...completed]
    .filter((l) => (l.bestScore ?? 0) < 0.8)
    .sort((a, b) => (a.bestScore ?? 0) - (b.bestScore ?? 0));
  const review = weakCompleted[0] ?? null;

  let skipAhead: (typeof flat)[number] | null = null;
  if (next) {
    skipAhead =
      openLessons.find((l) => l.unitIdx > next.unitIdx && !l.isExam) ??
      openLessons.find((l) => l.flatIdx >= next.flatIdx + 2 && !l.isExam) ??
      null;
  }

  const toRef = (l: (typeof flat)[number] | null): AdaptiveLessonRef | null =>
    l
      ? {
          id: l.id,
          titleUk: l.titleUk,
          titleEn: l.titleEn ?? null,
          difficulty: l.difficulty ?? null,
          bestScore: l.bestScore ?? null,
        }
      : null;

  return {
    recentScores,
    nextLesson: toRef(next),
    reviewLesson: toRef(review),
    skipAheadLesson: toRef(skipAhead),
  };
}
