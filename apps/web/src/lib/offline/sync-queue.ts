/**
 * Offline attempt queue and retry/backoff synchronizer.
 * Uses clientAttemptId as the durable idempotency key (PR-15) so replayed submissions
 * are graded by the server exactly once and never award duplicate XP.
 */

export const SYNC_DB_NAME = "eduforge-offline-sync";
export const SYNC_DB_VERSION = 1;
export const SYNC_STORE = "syncQueue";

export type QueuedLessonAttempt = {
  clientAttemptId: string;
  courseSlug: string;
  lessonId: string;
  answers: { exerciseId: string; answer: unknown }[];
  usedHint: boolean;
  contentVersion?: number;
  queuedAt: number;
  attempts: number;
  nextRetryAt: number;
  status: "pending" | "conflict";
  lastError?: string;
};

export type SyncSubmitOutcome =
  | { ok: true; status: number; body: Record<string, unknown> }
  | { ok: false; status: number; error: string; conflict?: boolean };

export type SyncSubmitFn = (attempt: QueuedLessonAttempt) => Promise<SyncSubmitOutcome>;

export interface OfflineSyncQueueAdapter {
  enqueue(attempt: QueuedLessonAttempt): Promise<void>;
  list(): Promise<QueuedLessonAttempt[]>;
  update(attempt: QueuedLessonAttempt): Promise<void>;
  remove(clientAttemptId: string): Promise<void>;
  clear(): Promise<void>;
}

/** Exponential backoff: 5s, 15s, 45s, 135s, capped at 5 min. */
export function computeBackoffMs(attempts: number): number {
  const n = Math.max(1, attempts);
  return Math.min(300_000, 5_000 * Math.pow(3, n - 1));
}

export function createClientAttemptId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `att_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export function createMemorySyncQueue(): OfflineSyncQueueAdapter {
  const map = new Map<string, QueuedLessonAttempt>();
  return {
    async enqueue(attempt) {
      map.set(attempt.clientAttemptId, attempt);
    },
    async list() {
      return [...map.values()].sort((a, b) => a.queuedAt - b.queuedAt);
    },
    async update(attempt) {
      map.set(attempt.clientAttemptId, attempt);
    },
    async remove(clientAttemptId) {
      map.delete(clientAttemptId);
    },
    async clear() {
      map.clear();
    },
  };
}

function openSyncDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(SYNC_DB_NAME, SYNC_DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(SYNC_STORE)) {
        db.createObjectStore(SYNC_STORE, { keyPath: "clientAttemptId" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error("sync_db_open_failed"));
  });
}

function runSyncTx<T>(
  mode: IDBTransactionMode,
  op: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  return openSyncDb().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const tx = db.transaction(SYNC_STORE, mode);
        const store = tx.objectStore(SYNC_STORE);
        const req = op(store);
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error ?? new Error("sync_db_tx_failed"));
        tx.oncomplete = () => db.close();
      }),
  );
}

const idbSyncQueue: OfflineSyncQueueAdapter = {
  async enqueue(attempt) {
    await runSyncTx("readwrite", (s) => s.put(attempt));
  },
  async list() {
    const all = await runSyncTx<QueuedLessonAttempt[]>("readonly", (s) => s.getAll());
    return all.sort((a, b) => a.queuedAt - b.queuedAt);
  },
  async update(attempt) {
    await runSyncTx("readwrite", (s) => s.put(attempt));
  },
  async remove(clientAttemptId) {
    await runSyncTx("readwrite", (s) => s.delete(clientAttemptId));
  },
  async clear() {
    await runSyncTx("readwrite", (s) => s.clear());
  },
};

const fallbackSyncMem = createMemorySyncQueue();

export function getOfflineSyncQueue(): OfflineSyncQueueAdapter {
  if (typeof indexedDB !== "undefined") return idbSyncQueue;
  return fallbackSyncMem;
}

export type FlushQueueSummary = {
  synced: { clientAttemptId: string; body: Record<string, unknown> }[];
  conflicts: string[];
  retried: string[];
  skippedNotDue: number;
};

/**
 * Flush all due pending attempts to the server.
 * - 2xx: removed from queue; server-authoritative body returned.
 * - 409/404 or explicit conflict: marked `conflict` (never retried blindly).
 * - Network / 5xx / 429: kept pending with exponential backoff.
 */
export async function flushOfflineSyncQueue(
  queue: OfflineSyncQueueAdapter,
  submitFn: SyncSubmitFn,
  now = Date.now(),
): Promise<FlushQueueSummary> {
  const items = await queue.list();
  const summary: FlushQueueSummary = {
    synced: [],
    conflicts: [],
    retried: [],
    skippedNotDue: 0,
  };

  for (const item of items) {
    if (item.status !== "pending") continue;
    if (item.nextRetryAt > now) {
      summary.skippedNotDue += 1;
      continue;
    }

    let outcome: SyncSubmitOutcome;
    try {
      outcome = await submitFn(item);
    } catch (err) {
      outcome = {
        ok: false,
        status: 0,
        error: err instanceof Error ? err.message : "network_error",
      };
    }

    if (outcome.ok) {
      await queue.remove(item.clientAttemptId);
      summary.synced.push({ clientAttemptId: item.clientAttemptId, body: outcome.body });
      continue;
    }

    if (outcome.conflict || outcome.status === 409 || outcome.status === 404) {
      await queue.update({
        ...item,
        status: "conflict",
        lastError: outcome.error,
      });
      summary.conflicts.push(item.clientAttemptId);
      continue;
    }

    const nextAttempts = item.attempts + 1;
    await queue.update({
      ...item,
      attempts: nextAttempts,
      nextRetryAt: now + computeBackoffMs(nextAttempts),
      lastError: outcome.error,
    });
    summary.retried.push(item.clientAttemptId);
  }

  return summary;
}

/** Attach a browser `online` listener that triggers queue synchronization. Returns unsubscribe fn. */
export function attachOnlineSyncListener(onOnline: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => onOnline();
  window.addEventListener("online", handler);
  return () => window.removeEventListener("online", handler);
}
