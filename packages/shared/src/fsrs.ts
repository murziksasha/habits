/**
 * FSRS-4.5 (Free Spaced Repetition Scheduler) core algorithm.
 * Ratings match SrsRating: 1 = Again, 2 = Hard, 3 = Good, 4 = Easy.
 */

export type FsrsRating = 1 | 2 | 3 | 4;

export type FsrsCardState = {
  /** Memory stability in days (time for retrievability to drop from 100% to 90%). */
  stability: number;
  /** Item difficulty clamped to [1, 10]. */
  difficulty: number;
  reps: number;
  lapses: number;
  lastReviewedAt?: Date | null;
};

export type FsrsReviewResult = FsrsCardState & {
  intervalDays: number;
  dueAt: Date;
  retrievability: number;
};

/** Default FSRS-4.5 weights (w0..w16). */
export const FSRS_DEFAULT_WEIGHTS = [
  0.4, 0.6, 2.4, 5.8,
  4.93, 0.94, 0.86, 0.01,
  1.49, 0.14, 0.94,
  2.18, 0.05, 0.34, 1.26,
  0.29, 2.61,
] as const;

export const FSRS_DEFAULT_RETENTION = 0.9;

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

/** Power forgetting curve: R(t, S) = (1 + t / (9 * S))^-1 */
export function fsrsRetrievability(elapsedDays: number, stability: number): number {
  if (stability <= 0) return 0;
  const t = Math.max(0, elapsedDays);
  return Math.pow(1 + t / (9 * stability), -1);
}

/** Optimal interval in days to hit `targetRetention` (default 0.9). */
export function fsrsNextIntervalDays(
  stability: number,
  targetRetention = FSRS_DEFAULT_RETENTION,
  maxIntervalDays = 3650,
): number {
  const r = clamp(targetRetention, 0.7, 0.97);
  const raw = 9 * Math.max(0.1, stability) * (1 / r - 1);
  return Math.min(maxIntervalDays, Math.max(1, Math.round(raw)));
}

export function initFsrsState(): FsrsCardState {
  return { stability: 0, difficulty: 5, reps: 0, lapses: 0, lastReviewedAt: null };
}

export function reviewFsrsState(
  prev: FsrsCardState | null | undefined,
  rating: FsrsRating,
  opts?: { now?: Date; targetRetention?: number; maxIntervalDays?: number },
): FsrsReviewResult {
  const w = FSRS_DEFAULT_WEIGHTS;
  const now = opts?.now ?? new Date();
  const targetRetention = opts?.targetRetention ?? FSRS_DEFAULT_RETENTION;
  const state = prev && prev.stability > 0 ? prev : initFsrsState();

  // First review (new card)
  if (state.reps === 0 || state.stability <= 0) {
    const s0 = w[rating - 1] ?? w[2];
    const d0 = clamp(w[4] - (rating - 3) * w[5], 1, 10);
    const intervalDays = rating === 1 ? 1 : fsrsNextIntervalDays(s0, targetRetention, opts?.maxIntervalDays);
    return {
      stability: Math.round(s0 * 1000) / 1000,
      difficulty: Math.round(d0 * 1000) / 1000,
      reps: rating === 1 ? 0 : 1,
      lapses: rating === 1 ? state.lapses + 1 : state.lapses,
      lastReviewedAt: now,
      intervalDays,
      dueAt: new Date(now.getTime() + intervalDays * 86_400_000),
      retrievability: 1,
    };
  }

  const elapsedDays = state.lastReviewedAt
    ? Math.max(0, (now.getTime() - state.lastReviewedAt.getTime()) / 86_400_000)
    : 1;
  const r = fsrsRetrievability(elapsedDays, state.stability);

  // Mean-reverting difficulty update
  const d0Good = w[4];
  const nextD = clamp(
    w[7] * d0Good + (1 - w[7]) * (state.difficulty - w[6] * (rating - 3)),
    1,
    10,
  );

  let nextS: number;
  let reps = state.reps;
  let lapses = state.lapses;

  if (rating === 1) {
    // Lapse (Again)
    lapses += 1;
    reps = 0;
    nextS = Math.max(
      0.2,
      w[11] *
        Math.pow(nextD, -w[12]) *
        (Math.pow(state.stability + 1, w[13]) - 1) *
        Math.exp(w[14] * (1 - r)),
    );
  } else {
    reps += 1;
    const hardPenalty = rating === 2 ? w[15] : 1;
    const easyBonus = rating === 4 ? w[16] : 1;
    nextS =
      state.stability *
      (1 +
        Math.exp(w[8]) *
          (11 - nextD) *
          Math.pow(state.stability, -w[9]) *
          (Math.exp(w[10] * (1 - r)) - 1) *
          hardPenalty *
          easyBonus);
  }

  const intervalDays =
    rating === 1 ? 1 : fsrsNextIntervalDays(nextS, targetRetention, opts?.maxIntervalDays);

  return {
    stability: Math.round(nextS * 1000) / 1000,
    difficulty: Math.round(nextD * 1000) / 1000,
    reps,
    lapses,
    lastReviewedAt: now,
    intervalDays,
    dueAt: new Date(now.getTime() + intervalDays * 86_400_000),
    retrievability: Math.round(r * 1000) / 1000,
  };
}
