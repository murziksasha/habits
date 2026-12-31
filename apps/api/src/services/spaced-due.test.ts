import { describe, expect, it } from "vitest";
import {
  computeLessonFsrsMetrics,
  fsrsLessonStabilityDays,
  isSpacedReviewDue,
  isSpacedReviewDueWithScheduler,
} from "./spaced-due.js";

describe("spaced review due date", () => {
  const now = Date.parse("2026-10-28T00:00:00Z");
  const old = new Date("2026-08-01T00:00:00Z");
  const recent = new Date("2026-10-27T00:00:00Z");

  it("uses the latest successful practice instead of the first completion", () => {
    expect(
      isSpacedReviewDue({ bestScore: 0.9, completedAt: old, lastPracticedAt: recent }, now),
    ).toBe(false);
    expect(isSpacedReviewDue({ bestScore: 0.9, completedAt: old, lastPracticedAt: null }, now)).toBe(
      true,
    );
  });

  it("computes higher FSRS stability for stronger mastery and more attempts", () => {
    const low = fsrsLessonStabilityDays(0.5, 1);
    const high = fsrsLessonStabilityDays(0.95, 4);
    expect(high).toBeGreaterThan(low);
  });

  it("uses FSRS forgetting curve when scheduler is fsrs", () => {
    const metricsRecent = computeLessonFsrsMetrics(
      { bestScore: 0.9, attempts: 2, completedAt: old, lastPracticedAt: recent },
      new Date(now),
      0.9,
    );
    expect(metricsRecent).not.toBeNull();
    expect(metricsRecent!.retrievabilityPct).toBeGreaterThan(90);
    expect(
      isSpacedReviewDueWithScheduler(
        { bestScore: 0.9, attempts: 2, completedAt: old, lastPracticedAt: recent },
        { now, scheduler: "fsrs", targetRetention: 0.9 },
      ),
    ).toBe(false);

    expect(
      isSpacedReviewDueWithScheduler(
        { bestScore: 0.6, attempts: 1, completedAt: old, lastPracticedAt: null },
        { now, scheduler: "fsrs", targetRetention: 0.9 },
      ),
    ).toBe(true);
  });
});
