import { describe, expect, it } from "vitest";
import {
  compareSchedulerCohorts,
  fsrsBucketForUser,
  resolveUserScheduler,
} from "./fsrs-rollout.js";

describe("FSRS rollout & cohort comparison", () => {
  it("assigns deterministic buckets and respects 0% / 100% bounds", () => {
    const b1 = fsrsBucketForUser("user-abc");
    expect(b1).toBe(fsrsBucketForUser("user-abc"));
    expect(b1).toBeGreaterThanOrEqual(0);
    expect(b1).toBeLessThan(100);
    expect(resolveUserScheduler("user-abc", 0)).toBe("sm2");
    expect(resolveUserScheduler("user-abc", 100)).toBe("fsrs");
  });

  it("compares retention and daily review load between SM-2 and FSRS cohorts", () => {
    const res = compareSchedulerCohorts([
      { scheduler: "sm2", userId: "u1", recalled: true, dayKey: "2027-09-01" },
      { scheduler: "sm2", userId: "u1", recalled: false, dayKey: "2027-09-01" },
      { scheduler: "fsrs", userId: "u2", recalled: true, dayKey: "2027-09-01" },
      { scheduler: "fsrs", userId: "u2", recalled: true, dayKey: "2027-09-01" },
    ]);
    expect(res.sm2.retentionRate).toBe(0.5);
    expect(res.fsrs.retentionRate).toBe(1);
    expect(res.retentionDelta).toBe(0.5);
    expect(res.fsrs.avgReviewsPerActiveUserDay).toBe(2);
  });
});
