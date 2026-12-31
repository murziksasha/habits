import { describe, expect, it } from "vitest";
import {
  createMemoryOfflineStorage,
  estimateRecordBytes,
  isOfflinePwaEnabled,
} from "./db";

describe("offline storage", () => {
  it("is disabled by default when NEXT_PUBLIC_ENABLE_OFFLINE_PWA is unset", () => {
    delete process.env.NEXT_PUBLIC_ENABLE_OFFLINE_PWA;
    expect(isOfflinePwaEnabled()).toBe(false);
  });

  it("saves, lists, and deletes downloaded lessons with contentVersion and byte size", async () => {
    const store = createMemoryOfflineStorage();
    const payload = { id: "l1", exercises: [{ id: "e1", type: "mcq" }] };
    const bytes = estimateRecordBytes(payload);
    expect(bytes).toBeGreaterThan(20);

    await store.saveLesson({
      lessonId: "l1",
      courseSlug: "english",
      titleUk: "Урок 1",
      titleEn: "Lesson 1",
      contentVersion: 3,
      payload,
      savedAt: 1000,
      bytes,
    });

    const loaded = await store.getLesson("l1");
    expect(loaded?.contentVersion).toBe(3);
    expect(loaded?.bytes).toBe(bytes);

    const list = await store.listLessons();
    expect(list).toHaveLength(1);

    await store.deleteLesson("l1");
    expect(await store.getLesson("l1")).toBeNull();
  });

  it("stores and clears review packs", async () => {
    const store = createMemoryOfflineStorage();
    await store.saveReviewPack({
      packId: "daily",
      items: [{ id: "r1" }, { id: "r2" }],
      savedAt: 2000,
      bytes: 42,
    });
    expect((await store.getReviewPack("daily"))?.items).toHaveLength(2);
    await store.clearAll();
    expect(await store.getReviewPack("daily")).toBeNull();
  });
});
