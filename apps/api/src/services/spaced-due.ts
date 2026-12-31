import {
  FSRS_DEFAULT_RETENTION,
  fsrsNextIntervalDays,
  fsrsRetrievability,
  type SchedulerKind,
} from "@eduforge/shared";

/** Interval used by the spaced-review queue. Better scores wait longer, from 1 to 14 days. */
export function spacedIntervalDays(bestScore: number): number {
  const score = Math.min(1, Math.max(0, Number.isFinite(bestScore) ? bestScore : 0));
  return Math.min(14, Math.max(1, Math.floor(1 + score * 12)));
}

/** Successful practice refreshes the interval. The first completion remains the fallback. */
export function spacedPracticeAnchor(row: {
  lastPracticedAt?: Date | null;
  completedAt?: Date | null;
}): Date | null {
  return row.lastPracticedAt ?? row.completedAt ?? null;
}

export function isSpacedReviewDue(
  row: { bestScore: number; lastPracticedAt?: Date | null; completedAt?: Date | null },
  now = Date.now(),
): boolean {
  const anchor = spacedPracticeAnchor(row);
  if (!anchor) return false;
  return anchor.getTime() + spacedIntervalDays(row.bestScore) * 86_400_000 <= now;
}

/**
 * Estimate FSRS memory stability (in days) for a completed lesson based on bestScore and attempts.
 * Higher mastery and repeated practice increase stability on a 1..60 day scale.
 */
export function fsrsLessonStabilityDays(bestScore: number, attempts = 1): number {
  const score = Math.min(1, Math.max(0, Number.isFinite(bestScore) ? bestScore : 0));
  const reps = Math.max(1, Math.floor(Number.isFinite(attempts) ? attempts : 1));
  const base = 1.2 + Math.pow(score, 2) * 14;
  const repBoost = 1 + Math.log2(reps) * 0.55;
  return Math.round(Math.min(60, Math.max(1, base * repBoost)) * 100) / 100;
}

export type LessonFsrsMetrics = {
  retrievabilityPct: number;
  stabilityDays: number;
  dueInDays: number;
};

/** Compute FSRS forgetting-curve metrics for a completed lesson. */
export function computeLessonFsrsMetrics(
  row: {
    bestScore: number;
    attempts?: number;
    lastPracticedAt?: Date | null;
    completedAt?: Date | null;
  },
  now: Date = new Date(),
  targetRetention = FSRS_DEFAULT_RETENTION,
): LessonFsrsMetrics | null {
  const anchor = spacedPracticeAnchor(row);
  if (!anchor) return null;
  const stabilityDays = fsrsLessonStabilityDays(row.bestScore, row.attempts ?? 1);
  const elapsedDays = Math.max(0, (now.getTime() - anchor.getTime()) / 86_400_000);
  const r = fsrsRetrievability(elapsedDays, stabilityDays);
  const intervalDays = fsrsNextIntervalDays(stabilityDays, targetRetention);
  const dueInDays = Math.round((intervalDays - elapsedDays) * 10) / 10;
  return {
    retrievabilityPct: Math.round(r * 100),
    stabilityDays: Math.round(stabilityDays * 10) / 10,
    dueInDays,
  };
}

/**
 * Scheduler-aware due check: uses FSRS forgetting curve for users in the FSRS cohort,
 * and falls back to the legacy SM-2 spaced interval for SM-2 users.
 */
export function isSpacedReviewDueWithScheduler(
  row: {
    bestScore: number;
    attempts?: number;
    lastPracticedAt?: Date | null;
    completedAt?: Date | null;
  },
  opts?: {
    now?: number;
    scheduler?: SchedulerKind;
    targetRetention?: number;
  },
): boolean {
  const nowMs = opts?.now ?? Date.now();
  if (opts?.scheduler !== "fsrs") {
    return isSpacedReviewDue(row, nowMs);
  }
  const metrics = computeLessonFsrsMetrics(
    row,
    new Date(nowMs),
    opts.targetRetention ?? FSRS_DEFAULT_RETENTION,
  );
  if (!metrics) return false;
  return metrics.dueInDays <= 0;
}
