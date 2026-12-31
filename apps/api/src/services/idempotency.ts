/**
 * Idempotency service for mutating learning endpoints.
 * - Fast path: Redis (when available) or in-process Map.
 * - Durable path: Postgres `idempotency_keys` table (survives restarts, multi-instance API, and multi-day offline sync).
 */

import { createHash } from "node:crypto";
import { and, eq, gt, lt } from "drizzle-orm";
import { idempotencyKeys } from "@eduforge/db";
import { db } from "../db.js";
import { getRedis } from "../redis.js";

const PREFIX = "idem:";
const mem = new Map<string, { expiresAt: number; payload: string }>();

function pruneMem(now = Date.now()) {
  if (mem.size < 200) return;
  for (const [k, v] of mem) {
    if (v.expiresAt <= now) mem.delete(k);
  }
  if (mem.size > 500) {
    const keys = [...mem.keys()].slice(0, mem.size - 400);
    for (const k of keys) mem.delete(k);
  }
}

export async function getIdempotentResponse<T = unknown>(
  key: string,
): Promise<T | null> {
  if (!key || key.length > 128) return null;
  const redis = getRedis();
  if (redis) {
    try {
      const raw = await redis.get(PREFIX + key);
      if (raw) return JSON.parse(raw) as T;
    } catch {
      /* fall through */
    }
  }
  const row = mem.get(key);
  if (!row) return null;
  if (row.expiresAt <= Date.now()) {
    mem.delete(key);
    return null;
  }
  try {
    return JSON.parse(row.payload) as T;
  } catch {
    mem.delete(key);
    return null;
  }
}

export async function setIdempotentResponse(
  key: string,
  body: unknown,
  ttlSec = 120,
): Promise<void> {
  if (!key || key.length > 128) return;
  const payload = JSON.stringify(body);
  const redis = getRedis();
  if (redis) {
    try {
      await redis.set(PREFIX + key, payload, "EX", Math.max(5, ttlSec));
      return;
    } catch {
      /* fall through to memory */
    }
  }
  pruneMem();
  mem.set(key, {
    expiresAt: Date.now() + Math.max(5, ttlSec) * 1000,
    payload,
  });
}

/** Normalize client key: strip to safe charset, max length. */
export function normalizeIdempotencyKey(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const s = raw.trim().slice(0, 64);
  if (!s || !/^[a-zA-Z0-9_-]+$/.test(s)) return null;
  return s;
}

function stableJson(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return "[" + value.map(stableJson).join(",") + "]";
  const obj = value as Record<string, unknown>;
  const keys = Object.keys(obj).sort();
  return (
    "{" +
    keys.map((k) => JSON.stringify(k) + ":" + stableJson(obj[k])).join(",") +
    "}"
  );
}

/** Deterministic SHA-256 hex digest of a request payload for conflict detection. */
export function hashIdempotencyPayload(payload: unknown): string {
  return createHash("sha256").update(stableJson(payload)).digest("hex");
}

export type DurableIdempotencyRecord = {
  requestHash: string;
  status: number;
  body: Record<string, unknown>;
};

export type DurableIdempotencyLookup =
  | { hit: false }
  | { hit: true; conflict: true }
  | { hit: true; conflict: false; status: number; body: Record<string, unknown> };

export interface DurableIdempotencyStore {
  find(userId: string, scope: string, key: string): Promise<DurableIdempotencyRecord | null>;
  save(entry: {
    userId: string;
    scope: string;
    key: string;
    requestHash: string;
    status: number;
    body: Record<string, unknown>;
    expiresAt: Date;
  }): Promise<void>;
}

const pgStore: DurableIdempotencyStore = {
  async find(userId, scope, key) {
    const [row] = await db
      .select({
        requestHash: idempotencyKeys.requestHash,
        responseStatus: idempotencyKeys.responseStatus,
        responseBody: idempotencyKeys.responseBody,
      })
      .from(idempotencyKeys)
      .where(
        and(
          eq(idempotencyKeys.userId, userId),
          eq(idempotencyKeys.scope, scope),
          eq(idempotencyKeys.key, key),
          gt(idempotencyKeys.expiresAt, new Date()),
        ),
      )
      .limit(1);
    if (!row) return null;
    return {
      requestHash: row.requestHash,
      status: row.responseStatus,
      body: row.responseBody,
    };
  },
  async save(entry) {
    await db
      .insert(idempotencyKeys)
      .values({
        userId: entry.userId,
        scope: entry.scope,
        key: entry.key,
        requestHash: entry.requestHash,
        responseStatus: entry.status,
        responseBody: entry.body,
        expiresAt: entry.expiresAt,
      })
      .onConflictDoNothing({
        target: [idempotencyKeys.userId, idempotencyKeys.scope, idempotencyKeys.key],
      });
  },
};

export function defaultIdempotencyTtlDays(): number {
  const raw = Number(process.env.IDEMPOTENCY_TTL_DAYS ?? 7);
  if (!Number.isFinite(raw)) return 7;
  return Math.min(30, Math.max(1, Math.floor(raw)));
}

/**
 * Look up a durable idempotent response (fast cache -> Postgres).
 * Returns `conflict: true` when the same key is reused with a different request payload.
 */
export async function getDurableIdempotentResponse(
  opts: {
    userId: string;
    scope: string;
    key: string;
    requestHash: string;
  },
  store: DurableIdempotencyStore = pgStore,
): Promise<DurableIdempotencyLookup> {
  const cacheKey = `durable:${opts.userId}:${opts.scope}:${opts.key}`;
  const cached = await getIdempotentResponse<DurableIdempotencyRecord>(cacheKey);
  if (cached) {
    if (cached.requestHash !== opts.requestHash) return { hit: true, conflict: true };
    return { hit: true, conflict: false, status: cached.status, body: cached.body };
  }

  try {
    const row = await store.find(opts.userId, opts.scope, opts.key);
    if (!row) return { hit: false };
    await setIdempotentResponse(cacheKey, row, 300);
    if (row.requestHash !== opts.requestHash) return { hit: true, conflict: true };
    return { hit: true, conflict: false, status: row.status, body: row.body };
  } catch {
    return { hit: false };
  }
}

/**
 * Persist a response durably in Postgres (default 7 days) and warm the fast cache.
 */
export async function saveDurableIdempotentResponse(
  opts: {
    userId: string;
    scope: string;
    key: string;
    requestHash: string;
    status: number;
    body: Record<string, unknown>;
    ttlDays?: number;
  },
  store: DurableIdempotencyStore = pgStore,
): Promise<void> {
  const ttlDays = opts.ttlDays ?? defaultIdempotencyTtlDays();
  const expiresAt = new Date(Date.now() + ttlDays * 86_400_000);
  const cacheKey = `durable:${opts.userId}:${opts.scope}:${opts.key}`;
  const record: DurableIdempotencyRecord = {
    requestHash: opts.requestHash,
    status: opts.status,
    body: opts.body,
  };
  await setIdempotentResponse(cacheKey, record, 300);
  try {
    await store.save({
      userId: opts.userId,
      scope: opts.scope,
      key: opts.key,
      requestHash: opts.requestHash,
      status: opts.status,
      body: opts.body,
      expiresAt,
    });
  } catch {
    /* keep fast cache as best-effort fallback if migration hasn't run yet */
  }
}

/** Delete expired rows from `idempotency_keys` (for periodic maintenance). */
export async function pruneExpiredIdempotencyKeys(): Promise<number> {
  const deleted = await db
    .delete(idempotencyKeys)
    .where(lt(idempotencyKeys.expiresAt, new Date()))
    .returning({ id: idempotencyKeys.id });
  return deleted.length;
}
