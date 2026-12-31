import { describe, expect, it } from "vitest";
import { computeRepeatErrorRateAfterHint } from "./tutor-metrics.js";

describe("computeRepeatErrorRateAfterHint", () => {
  it("computes repeat-error rate on same topic within 24h after tutor hints", () => {
    const base = Date.UTC(2027, 0, 1, 10, 0, 0);
    const stats = computeRepeatErrorRateAfterHint([
      // Hint 1 -> user succeeds next attempt
      { userId: "u1", topicKey: "ts-narrowing", kind: "tutor_hint", atMs: base },
      { userId: "u1", topicKey: "ts-narrowing", kind: "exercise_success", atMs: base + 60_000 },
      // Hint 2 -> user repeats error next attempt
      { userId: "u1", topicKey: "sql-joins", kind: "tutor_hint", atMs: base + 120_000 },
      { userId: "u1", topicKey: "sql-joins", kind: "exercise_error", atMs: base + 180_000 },
      // Hint 3 -> no follow-up within 24h (excluded from denominator)
      { userId: "u2", topicKey: "chess-forks", kind: "tutor_hint", atMs: base },
      { userId: "u2", topicKey: "chess-forks", kind: "exercise_error", atMs: base + 48 * 3600_000 },
    ]);

    expect(stats.hintsEvaluated).toBe(2);
    expect(stats.hintsFollowedBySuccess).toBe(1);
    expect(stats.hintsFollowedByRepeatError).toBe(1);
    expect(stats.repeatErrorRate).toBe(0.5);
  });
});
