/**
 * Deterministic percentage rollout and cohort comparison for FSRS vs SM-2.
 * Controlled by FSRS_ROLLOUT_PERCENT (0..100, defaults to 0 = OFF).
 */

export type SchedulerKind = "sm2" | "fsrs";

/** Stable FNV-1a bucket in [0, 99] for deterministic user_id cohort assignment. */
export function fsrsBucketForUser(userId: string): number {
  let hash = 2166136261;
  for (let i = 0; i < userId.length; i++) {
    hash ^= userId.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0) % 100;
}

export function resolveUserScheduler(
  userId: string,
  rolloutPercent = 0,
): SchedulerKind {
  const pct = Math.min(100, Math.max(0, Math.floor(rolloutPercent)));
  if (pct <= 0) return "sm2";
  if (pct >= 100) return "fsrs";
  return fsrsBucketForUser(userId) < pct ? "fsrs" : "sm2";
}

export type ReviewOutcomeSample = {
  scheduler: SchedulerKind;
  userId: string;
  /** rating >= 2 counts as recalled */
  recalled: boolean;
  dayKey: string;
};

export type SchedulerCohortStats = {
  scheduler: SchedulerKind;
  reviews: number;
  retentionRate: number;
  avgReviewsPerActiveUserDay: number;
};

export function compareSchedulerCohorts(
  samples: ReviewOutcomeSample[],
): { sm2: SchedulerCohortStats; fsrs: SchedulerCohortStats; retentionDelta: number } {
  const calc = (kind: SchedulerKind): SchedulerCohortStats => {
    const rows = samples.filter((s) => s.scheduler === kind);
    const recalled = rows.filter((s) => s.recalled).length;
    const userDays = new Set(rows.map((s) => `${s.userId}:${s.dayKey}`)).size;
    return {
      scheduler: kind,
      reviews: rows.length,
      retentionRate: rows.length ? Math.round((recalled / rows.length) * 1000) / 1000 : 0,
      avgReviewsPerActiveUserDay: userDays ? Math.round((rows.length / userDays) * 100) / 100 : 0,
    };
  };
  const sm2 = calc("sm2");
  const fsrs = calc("fsrs");
  return {
    sm2,
    fsrs,
    retentionDelta: Math.round((fsrs.retentionRate - sm2.retentionRate) * 1000) / 1000,
  };
}
