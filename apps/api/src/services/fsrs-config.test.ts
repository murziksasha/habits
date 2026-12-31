import { describe, expect, it } from "vitest";
import { buildFsrsCohortReport, resolveFsrsRuntimeConfig } from "./fsrs-config.js";

describe("resolveFsrsRuntimeConfig", () => {
  it("defaults to sm2 with shadow disabled when env is empty", () => {
    const cfg = resolveFsrsRuntimeConfig("user-1", {});
    expect(cfg).toEqual({
      scheduler: "sm2",
      computeFsrs: false,
      shadowEnabled: false,
      rolloutPercent: 0,
      targetRetention: 0.9,
    });
  });

  it("enables shadow calculation without switching active scheduler", () => {
    const cfg = resolveFsrsRuntimeConfig("user-1", {
      FSRS_SHADOW_ENABLED: "1",
      FSRS_ROLLOUT_PERCENT: "0",
      FSRS_TARGET_RETENTION: "0.85",
    });
    expect(cfg.scheduler).toBe("sm2");
    expect(cfg.computeFsrs).toBe(true);
    expect(cfg.shadowEnabled).toBe(true);
    expect(cfg.targetRetention).toBe(0.85);
  });

  it("switches active scheduler to fsrs at 100% rollout", () => {
    const cfg = resolveFsrsRuntimeConfig("user-1", {
      FSRS_ROLLOUT_PERCENT: "100",
    });
    expect(cfg.scheduler).toBe("fsrs");
    expect(cfg.computeFsrs).toBe(true);
    expect(cfg.rolloutPercent).toBe(100);
  });
});

describe("buildFsrsCohortReport", () => {
  it("compares sm2 and fsrs cohorts across exercises and flashcards", () => {
    const report = buildFsrsCohortReport({
      windowDays: 30,
      rolloutPercent: 50,
      shadowEnabled: true,
      targetRetention: 0.9,
      exerciseSamples: [
        { scheduler: "sm2", userId: "u1", recalled: true, dayKey: "2026-12-30" },
        { scheduler: "sm2", userId: "u1", recalled: false, dayKey: "2026-12-30" },
        { scheduler: "fsrs", userId: "u2", recalled: true, dayKey: "2026-12-30" },
        { scheduler: "fsrs", userId: "u2", recalled: true, dayKey: "2026-12-30" },
      ],
      flashcardSamples: [
        { scheduler: "sm2", userId: "u1", recalled: true, dayKey: "2026-12-30" },
        { scheduler: "fsrs", userId: "u2", recalled: true, dayKey: "2026-12-30" },
      ],
    });

    expect(report.exercises.sm2.retentionRate).toBe(0.5);
    expect(report.exercises.fsrs.retentionRate).toBe(1);
    expect(report.exercises.retentionDelta).toBe(0.5);
    expect(report.flashcards.sm2.reviews).toBe(1);
    expect(report.flashcards.fsrs.reviews).toBe(1);
    expect(report.overall.sm2.reviews).toBe(3);
    expect(report.overall.fsrs.reviews).toBe(3);
    expect(report.overall.retentionDelta).toBeGreaterThan(0);
  });
});
