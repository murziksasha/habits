"use client";

import { useEffect, useState } from "react";
import {
  estimateRecordBytes,
  getOfflineStorage,
  isOfflinePwaEnabled,
  type OfflineLessonRecord,
} from "@/lib/offline/db";

type Props = {
  lessonId: string;
  courseSlug: string;
  titleUk: string;
  titleEn?: string | null;
  contentVersion?: number;
  payload: Record<string, unknown>;
  locale?: "uk" | "en";
};

function formatKb(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

export function OfflineDownloadButton({
  lessonId,
  courseSlug,
  titleUk,
  titleEn = null,
  contentVersion = 1,
  payload,
  locale = "uk",
}: Props) {
  const enabled = isOfflinePwaEnabled();
  const [saved, setSaved] = useState<OfflineLessonRecord | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    void getOfflineStorage()
      .getLesson(lessonId)
      .then(setSaved)
      .catch(() => setSaved(null));
  }, [enabled, lessonId]);

  if (!enabled) return null;

  async function handleToggle() {
    setBusy(true);
    try {
      const store = getOfflineStorage();
      if (saved) {
        await store.deleteLesson(lessonId);
        setSaved(null);
      } else {
        const record: OfflineLessonRecord = {
          lessonId,
          courseSlug,
          titleUk,
          titleEn,
          contentVersion,
          payload,
          savedAt: Date.now(),
          bytes: estimateRecordBytes(payload),
        };
        await store.saveLesson(record);
        setSaved(record);
      }
    } finally {
      setBusy(false);
    }
  }

  const label = saved
    ? locale === "en"
      ? `Offline (${formatKb(saved.bytes)}) · Remove`
      : `Офлайн (${formatKb(saved.bytes)}) · Видалити`
    : locale === "en"
      ? "Save offline"
      : "Зберегти офлайн";

  return (
    <button
      type="button"
      className="btn-secondary !py-2 !px-3 text-xs"
      disabled={busy}
      onClick={() => void handleToggle()}
    >
      {saved ? "✓" : "↓"} {label}
    </button>
  );
}
