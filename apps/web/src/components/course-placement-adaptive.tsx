"use client";

import Link from "next/link";
import {
  pickLocale,
  placementHrefForCourse,
  shouldShowPlacementCta,
  type AdaptiveDifficultySuggestion,
} from "@eduforge/shared";

export type CoursePlacementAndAdaptiveProps = {
  courseSlug: string;
  locale: "uk" | "en";
  totalLessons: number;
  completedCount: number;
  placementHref?: string | null;
  adaptiveSuggestion?: AdaptiveDifficultySuggestion | null;
};

export function CoursePlacementAndAdaptive({
  courseSlug,
  locale,
  totalLessons,
  completedCount,
  placementHref,
  adaptiveSuggestion,
}: CoursePlacementAndAdaptiveProps) {
  const showPlacement =
    completedCount < totalLessons &&
    (Boolean(placementHref) || shouldShowPlacementCta(courseSlug, totalLessons));
  const resolvedPlacementHref = placementHref ?? placementHrefForCourse(courseSlug);

  const showAdaptive = Boolean(
    adaptiveSuggestion &&
      (adaptiveSuggestion.mode === "review" || adaptiveSuggestion.mode === "skip_ahead") &&
      adaptiveSuggestion.recommendedLesson,
  );

  if (!showPlacement && !showAdaptive) return null;

  return (
    <div className="space-y-4">
      {showPlacement ? (
        <section
          className="card flex flex-col gap-3 border-sky/30 bg-sky/5 sm:flex-row sm:items-center sm:justify-between"
          aria-label={locale === "en" ? "Placement test" : "Тест рівня"}
        >
          <div className="space-y-1">
            <p className="text-xs font-black uppercase tracking-wide text-sky">
              🧭 {locale === "en" ? "Placement test" : "Тест рівня"}
            </p>
            <h2 className="text-lg font-black">
              {locale === "en"
                ? "Find your best starting lesson"
                : "Підберіть оптимальний стартовий урок"}
            </h2>
            <p className="text-sm text-ink-muted">
              {locale === "en"
                ? "Take a quick placement quiz to skip topics you already know and jump straight to your level."
                : "Пройдіть короткий тест рівня, щоб пропустити вже знайомі теми та почати зі свого рівня."}
            </p>
          </div>
          <Link
            href={resolvedPlacementHref}
            className="btn-secondary shrink-0 min-h-11 text-sm font-black"
          >
            {locale === "en" ? "Take placement test →" : "Пройти тест рівня →"}
          </Link>
        </section>
      ) : null}

      {showAdaptive && adaptiveSuggestion?.recommendedLesson ? (
        <section
          className={
            adaptiveSuggestion.mode === "skip_ahead"
              ? "card flex flex-col gap-3 border-emerald-300/60 bg-emerald-50/50 dark:border-emerald-800/60 dark:bg-emerald-950/20 sm:flex-row sm:items-center sm:justify-between"
              : "card flex flex-col gap-3 border-amber-300/60 bg-amber-50/50 dark:border-amber-800/60 dark:bg-amber-950/20 sm:flex-row sm:items-center sm:justify-between"
          }
          aria-label={locale === "en" ? "Adaptive difficulty suggestion" : "Адаптивна рекомендація складності"}
        >
          <div className="space-y-1">
            <p className="text-xs font-black uppercase tracking-wide text-ink-muted">
              {adaptiveSuggestion.mode === "skip_ahead"
                ? locale === "en"
                  ? "🚀 Adaptive pace · Step up"
                  : "🚀 Адаптивний темп · Вищий рівень"
                : locale === "en"
                  ? "🔁 Adaptive pace · Review"
                  : "🔁 Адаптивний темп · Закріплення"}
              {adaptiveSuggestion.recentAccuracy != null
                ? ` · ${Math.round(adaptiveSuggestion.recentAccuracy * 100)}%`
                : ""}
            </p>
            <h2 className="text-lg font-black">
              {pickLocale(locale, adaptiveSuggestion.titleUk, adaptiveSuggestion.titleEn)}
            </h2>
            <p className="text-sm text-ink-muted">
              {pickLocale(locale, adaptiveSuggestion.reasonUk, adaptiveSuggestion.reasonEn)}
            </p>
          </div>
          <Link
            href={`/courses/${courseSlug}/lessons/${adaptiveSuggestion.recommendedLesson.id}`}
            className="btn-primary shrink-0 min-h-11 text-sm font-black"
          >
            {pickLocale(
              locale,
              adaptiveSuggestion.recommendedLesson.titleUk,
              adaptiveSuggestion.recommendedLesson.titleEn ?? undefined,
            )}{" "}
            →
          </Link>
        </section>
      ) : null}
    </div>
  );
}
