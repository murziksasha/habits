import { describe, expect, it } from "vitest";
import {
  computeBackoffMs,
  createMemorySyncQueue,
  flushOfflineSyncQueue,
  type QueuedLessonAttempt,
} from "./sync-queue";

function makeAttempt(id: string, overrides?: Partial<QueuedLessonAttempt>): QueuedLessonAttempt {
  return {
    clientAttemptId: id,
    courseSlug: "english",
    lessonId: "lesson-1",
    answers: [{ exerciseId: "e1", answer: "hello" }],
    usedHint: false,
    contentVersion: 1,
    queuedAt: 1000,
    attempts: 0,
    nextRetryAt: 0,
    status: "pending",
    ...overrides,
  };
}

describe("offline sync queue", () => {
  it("computes bounded exponential backoff", () => {
    expect(computeBackoffMs(1)).toBe(5_000);
    expect(computeBackoffMs(2)).toBe(15_000);
    expect(computeBackoffMs(3)).toBe(45_000);
    expect(computeBackoffMs(10)).toBe(300_000);
  });

  it("flushes successful attempts and removes them from the queue", async () => {
    const q = createMemorySyncQueue();
    await q.enqueue(makeAttempt("att-1"));
    const res = await flushOfflineSyncQueue(
      q,
      async () => ({ ok: true, status: 200, body: { xpGain: 20, idempotentReplay: false } }),
      2000,
    );
    expect(res.synced).toHaveLength(1);
    expect(res.synced[0]?.body.xpGain).toBe(20);
    expect(await q.list()).toHaveLength(0);
  });

  it("marks 409 conflicts without infinite retry", async () => {
    const q = createMemorySyncQueue();
    await q.enqueue(makeAttempt("att-conflict"));
    const res = await flushOfflineSyncQueue(
      q,
      async () => ({ ok: false, status: 409, error: "idempotency_conflict", conflict: true }),
      2000,
    );
    expect(res.conflicts).toEqual(["att-conflict"]);
    const remaining = await q.list();
    expect(remaining[0]?.status).toBe("conflict");
  });

  it("schedules exponential backoff on transient network/5xx errors and skips not-due items", async () => {
    const q = createMemorySyncQueue();
    await q.enqueue(makeAttempt("att-retry"));
    const r1 = await flushOfflineSyncQueue(
      q,
      async () => ({ ok: false, status: 503, error: "service_unavailable" }),
      10_000,
    );
    expect(r1.retried).toEqual(["att-retry"]);
    const [item] = await q.list();
    expect(item?.attempts).toBe(1);
    expect(item?.nextRetryAt).toBe(15_000);

    // Flushing before nextRetryAt skips the item
    const r2 = await flushOfflineSyncQueue(
      q,
      async () => ({ ok: true, status: 200, body: {} }),
      12_000,
    );
    expect(r2.skippedNotDue).toBe(1);
    expect(r2.synced).toHaveLength(0);
  });
});
