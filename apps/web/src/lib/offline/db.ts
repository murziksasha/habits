/**
 * Offline storage for downloaded lessons and review packs.
 * Uses IndexedDB in browsers; falls back to an in-memory Map in SSR/test environments.
 */

export const OFFLINE_DB_NAME = "eduforge-offline";
export const OFFLINE_DB_VERSION = 1;
export const LESSONS_STORE = "lessons";
export const REVIEWS_STORE = "reviews";

export type OfflineLessonRecord = {
  lessonId: string;
  courseSlug: string;
  titleUk: string;
  titleEn: string | null;
  contentVersion: number;
  payload: Record<string, unknown>;
  savedAt: number;
  bytes: number;
};

export type OfflineReviewPackRecord = {
  packId: string;
  items: Record<string, unknown>[];
  savedAt: number;
  bytes: number;
};

export function isOfflinePwaEnabled(): boolean {
  return process.env.NEXT_PUBLIC_ENABLE_OFFLINE_PWA === "1";
}

export function estimateRecordBytes(payload: unknown): number {
  try {
    return new TextEncoder().encode(JSON.stringify(payload)).byteLength;
  } catch {
    return 0;
  }
}

export interface OfflineStorageAdapter {
  saveLesson(record: OfflineLessonRecord): Promise<void>;
  getLesson(lessonId: string): Promise<OfflineLessonRecord | null>;
  listLessons(): Promise<OfflineLessonRecord[]>;
  deleteLesson(lessonId: string): Promise<void>;
  saveReviewPack(record: OfflineReviewPackRecord): Promise<void>;
  getReviewPack(packId: string): Promise<OfflineReviewPackRecord | null>;
  clearAll(): Promise<void>;
}

export function createMemoryOfflineStorage(): OfflineStorageAdapter {
  const lessons = new Map<string, OfflineLessonRecord>();
  const reviews = new Map<string, OfflineReviewPackRecord>();
  return {
    async saveLesson(record) {
      lessons.set(record.lessonId, record);
    },
    async getLesson(lessonId) {
      return lessons.get(lessonId) ?? null;
    },
    async listLessons() {
      return [...lessons.values()].sort((a, b) => b.savedAt - a.savedAt);
    },
    async deleteLesson(lessonId) {
      lessons.delete(lessonId);
    },
    async saveReviewPack(record) {
      reviews.set(record.packId, record);
    },
    async getReviewPack(packId) {
      return reviews.get(packId) ?? null;
    },
    async clearAll() {
      lessons.clear();
      reviews.clear();
    },
  };
}

function openOfflineDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(OFFLINE_DB_NAME, OFFLINE_DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(LESSONS_STORE)) {
        db.createObjectStore(LESSONS_STORE, { keyPath: "lessonId" });
      }
      if (!db.objectStoreNames.contains(REVIEWS_STORE)) {
        db.createObjectStore(REVIEWS_STORE, { keyPath: "packId" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error("indexeddb_open_failed"));
  });
}

function runTx<T>(
  storeName: string,
  mode: IDBTransactionMode,
  op: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  return openOfflineDb().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const tx = db.transaction(storeName, mode);
        const store = tx.objectStore(storeName);
        const req = op(store);
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error ?? new Error("indexeddb_tx_failed"));
        tx.oncomplete = () => db.close();
      }),
  );
}

const idbAdapter: OfflineStorageAdapter = {
  async saveLesson(record) {
    await runTx(LESSONS_STORE, "readwrite", (s) => s.put(record));
  },
  async getLesson(lessonId) {
    const res = await runTx<OfflineLessonRecord | undefined>(LESSONS_STORE, "readonly", (s) =>
      s.get(lessonId),
    );
    return res ?? null;
  },
  async listLessons() {
    const all = await runTx<OfflineLessonRecord[]>(LESSONS_STORE, "readonly", (s) => s.getAll());
    return all.sort((a, b) => b.savedAt - a.savedAt);
  },
  async deleteLesson(lessonId) {
    await runTx(LESSONS_STORE, "readwrite", (s) => s.delete(lessonId));
  },
  async saveReviewPack(record) {
    await runTx(REVIEWS_STORE, "readwrite", (s) => s.put(record));
  },
  async getReviewPack(packId) {
    const res = await runTx<OfflineReviewPackRecord | undefined>(REVIEWS_STORE, "readonly", (s) =>
      s.get(packId),
    );
    return res ?? null;
  },
  async clearAll() {
    await runTx(LESSONS_STORE, "readwrite", (s) => s.clear());
    await runTx(REVIEWS_STORE, "readwrite", (s) => s.clear());
  },
};

const fallbackMem = createMemoryOfflineStorage();

export function getOfflineStorage(): OfflineStorageAdapter {
  if (typeof indexedDB !== "undefined") return idbAdapter;
  return fallbackMem;
}
