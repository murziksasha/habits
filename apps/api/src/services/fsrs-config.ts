import {
  compareSchedulerCohorts,
  FSRS_DEFAULT_RETENTION,
  resolveUserScheduler,
  type ReviewOutcomeSample,
  type SchedulerCohortStats,
  type SchedulerKind,
} from "@eduforge/shared";

export type FsrsRuntimeConfig = {
  scheduler: SchedulerKind;
  computeFsrs: boolean;
  shadowEnabled: boolean;
  rolloutPercent: number;
  targetRetention: number;
};

export function resolveFsrsRuntimeConfig(
  userId: string,
  env: Record<string, string | undefined> = process.env,
): FsrsRuntimeConfig {
  const rawPct = Number(env.FSRS_ROLLOUT_PERCENT ?? 0);
  const rolloutPercent = Number.isFinite(rawPct)
    ? Math.min(100, Math.max(0, Math.floor(rawPct)))
    : 0;
  const shadowEnabled = env.FSRS_SHADOW_ENABLED === "1";
  const rawRet = Number(env.FSRS_TARGET_RETENTION ?? FSRS_DEFAULT_RETENTION);
  const targetRetention =
    Number.isFinite(rawRet) && rawRet >= 0.7 && rawRet <= 0.97
      ? rawRet
      : FSRS_DEFAULT_RETENTION;
  const scheduler = resolveUserScheduler(userId, rolloutPercent);
  return {
    scheduler,
    computeFsrs: scheduler === "fsrs" || shadowEnabled,
    shadowEnabled,
    rolloutPercent,
    targetRetention,
  };
}

export type FsrsCohortComparison = {
  sm2: SchedulerCohortStats;
  fsrs: SchedulerCohortStats;
  retentionDelta: number;
};

export type FsrsCohortReport = {
  windowDays: number;
  rolloutPercent: number;
  shadowEnabled: boolean;
  targetRetention: number;
  overall: FsrsCohortComparison;
  exercises: FsrsCohortComparison;
  flashcards: FsrsCohortComparison;
};

export function buildFsrsCohortReport(input: {
  windowDays: number;
  rolloutPercent: number;
  shadowEnabled: boolean;
  targetRetention: number;
  exerciseSamples: ReviewOutcomeSample[];
  flashcardSamples: ReviewOutcomeSample[];
}): FsrsCohortReport {
  const exercises = compareSchedulerCohorts(input.exerciseSamples);
  const flashcards = compareSchedulerCohorts(input.flashcardSamples);
  const overall = compareSchedulerCohorts([
    ...input.exerciseSamples,
    ...input.flashcardSamples,
  ]);
  return {
    windowDays: input.windowDays,
    rolloutPercent: input.rolloutPercent,
    shadowEnabled: input.shadowEnabled,
    targetRetention: input.targetRetention,
    overall,
    exercises,
    flashcards,
  };
}
