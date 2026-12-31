import { describe, expect, it } from "vitest";
import {
  FSRS_DEFAULT_RETENTION,
  fsrsNextIntervalDays,
  fsrsRetrievability,
  initFsrsState,
  reviewFsrsState,
} from "./fsrs.js";

describe("FSRS-4.5 scheduler", () => {
  it("computes power forgetting curve with R(S, S) = 0.9", () => {
    expect(fsrsRetrievability(0, 10)).toBeCloseTo(1, 5);
    expect(fsrsRetrievability(10, 10)).toBeCloseTo(0.9, 5);
    expect(fsrsNextIntervalDays(10, FSRS_DEFAULT_RETENTION)).toBe(10);
  });

  it("grows stability and interval on Good/Easy reviews and shrinks on Again lapse", () => {
    const t0 = new Date("2027-01-01T10:00:00.000Z");
    const r1 = reviewFsrsState(initFsrsState(), 3, { now: t0 });
    expect(r1.stability).toBeGreaterThan(1);
    expect(r1.intervalDays).toBeGreaterThanOrEqual(2);

    const t1 = new Date(t0.getTime() + r1.intervalDays * 86_400_000);
    const r2 = reviewFsrsState(r1, 3, { now: t1 });
    expect(r2.stability).toBeGreaterThan(r1.stability);
    expect(r2.intervalDays).toBeGreaterThan(r1.intervalDays);

    const t2 = new Date(t1.getTime() + r2.intervalDays * 86_400_000);
    const lapse = reviewFsrsState(r2, 1, { now: t2 });
    expect(lapse.lapses).toBe(1);
    expect(lapse.intervalDays).toBe(1);
    expect(lapse.stability).toBeLessThan(r2.stability);
  });

  it("schedules Easy further than Good and Hard closer than Good", () => {
    const t0 = new Date("2027-01-01T10:00:00.000Z");
    const base = reviewFsrsState(initFsrsState(), 3, { now: t0 });
    const t1 = new Date(t0.getTime() + 3 * 86_400_000);
    const hard = reviewFsrsState(base, 2, { now: t1 });
    const good = reviewFsrsState(base, 3, { now: t1 });
    const easy = reviewFsrsState(base, 4, { now: t1 });
    expect(hard.stability).toBeLessThan(good.stability);
    expect(good.stability).toBeLessThan(easy.stability);
  });
});
