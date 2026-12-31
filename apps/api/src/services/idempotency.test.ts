import { describe, expect, it } from "vitest";
import {
  getDurableIdempotentResponse,
  getIdempotentResponse,
  hashIdempotencyPayload,
  normalizeIdempotencyKey,
  saveDurableIdempotentResponse,
  setIdempotentResponse,
  type DurableIdempotencyRecord,
  type DurableIdempotencyStore,
} from "./idempotency.js";

describe("normalizeIdempotencyKey", () => {
  it("accepts uuid-like tokens", () => {
    expect(normalizeIdempotencyKey("a1b2c3d4-e5f6")).toBe("a1b2c3d4-e5f6");
    expect(normalizeIdempotencyKey("  abc_123  ")).toBe("abc_123");
  });

  it("rejects junk", () => {
    expect(normalizeIdempotencyKey("")).toBeNull();
    expect(normalizeIdempotencyKey("has space")).toBeNull();
    expect(normalizeIdempotencyKey({ x: 1 })).toBeNull();
    expect(normalizeIdempotencyKey("bad!key")).toBeNull();
  });

  it("truncates long safe keys to 64", () => {
    const long = "a".repeat(100);
    expect(normalizeIdempotencyKey(long)).toBe("a".repeat(64));
  });
});

describe("idempotency memory cache", () => {
  it("round-trips payload", async () => {
    const key = `test-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    expect(await getIdempotentResponse(key)).toBeNull();
    await setIdempotentResponse(key, { ok: true, n: 42 }, 60);
    const hit = await getIdempotentResponse<{ ok: boolean; n: number }>(key);
    expect(hit).toEqual({ ok: true, n: 42 });
  });

  it("stores full success-shaped lesson body", async () => {
    const key = `lesson-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const body = {
      accuracy: 1,
      correctCount: 3,
      total: 3,
      xpGain: 12,
      firstClear: true,
      results: [{ exerciseId: "e1", correct: true }],
      examFailed: false,
      nextLesson: { id: "n1", href: "/courses/x/lessons/n1" },
    };
    await setIdempotentResponse(key, body, 180);
    expect(await getIdempotentResponse(key)).toEqual(body);
  });
});

describe("durable idempotency", () => {
  it("produces deterministic request hashes regardless of object key order", () => {
    const h1 = hashIdempotencyPayload({ a: 1, b: { y: 2, x: 3 } });
    const h2 = hashIdempotencyPayload({ b: { x: 3, y: 2 }, a: 1 });
    const h3 = hashIdempotencyPayload({ a: 1, b: { x: 4, y: 2 } });
    expect(h1).toBe(h2);
    expect(h1).not.toBe(h3);
    expect(h1).toHaveLength(64);
  });

  it("replays from durable store on cache miss and detects payload conflicts", async () => {
    const map = new Map<string, DurableIdempotencyRecord>();
    const store: DurableIdempotencyStore = {
      async find(userId, scope, key) {
        return map.get(`${userId}:${scope}:${key}`) ?? null;
      },
      async save(entry) {
        const k = `${entry.userId}:${entry.scope}:${entry.key}`;
        if (!map.has(k)) {
          map.set(k, {
            requestHash: entry.requestHash,
            status: entry.status,
            body: entry.body,
          });
        }
      },
    };

    const uid = "00000000-0000-0000-0000-000000000001";
    const key = `dur-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const hashA = hashIdempotencyPayload({ answers: [{ exerciseId: "e1", answer: "a" }] });
    const hashB = hashIdempotencyPayload({ answers: [{ exerciseId: "e1", answer: "b" }] });

    // Pre-populate durable store directly (simulating another API instance or post-restart replay)
    await store.save({
      userId: uid,
      scope: "lesson-submit:l1",
      key,
      requestHash: hashA,
      status: 200,
      body: { xpGain: 20, accuracy: 1 },
      expiresAt: new Date(Date.now() + 86_400_000),
    });

    const replay = await getDurableIdempotentResponse(
      { userId: uid, scope: "lesson-submit:l1", key, requestHash: hashA },
      store,
    );
    expect(replay).toEqual({
      hit: true,
      conflict: false,
      status: 200,
      body: { xpGain: 20, accuracy: 1 },
    });

    const conflict = await getDurableIdempotentResponse(
      { userId: uid, scope: "lesson-submit:l1", key, requestHash: hashB },
      store,
    );
    expect(conflict).toEqual({ hit: true, conflict: true });

    // Save new key via helper
    const key2 = `dur2-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    await saveDurableIdempotentResponse(
      {
        userId: uid,
        scope: "lesson-submit:l2",
        key: key2,
        requestHash: hashA,
        status: 200,
        body: { xpGain: 15 },
      },
      store,
    );
    expect(map.has(`${uid}:lesson-submit:l2:${key2}`)).toBe(true);
  });
});
