"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Fragment, useEffect, useState } from "react";
import {
  COURSE_HUB_HREF,
  COURSE_META,
  EE_MILESTONES,
  getCourseNextSteps,
  getCourseParts,
  getCoursePrerequisites,
  pickLocale,
  type AdaptiveDifficultySuggestion,
} from "@eduforge/shared";
import { OracleSectionBar, prerequisiteLabels, unitInOracleSection } from "@/components/oracle-sections";
import { useAuth } from "@/lib/auth-context";
import { useLocale } from "@/lib/locale-context";
import { useVoiceDialoguesStatus } from "@/lib/use-voice-dialogues";
import { api } from "@/lib/api";
import { XpBar } from "@/components/xp-bar";
import { HeartsBar } from "@/components/hearts";
import { Skeleton } from "@/components/ui";
import { GuestBanner } from "@/components/guest-banner";
import { CoursePlacementAndAdaptive } from "@/components/course-placement-adaptive";
import { getGuestProgress, overlayGuestProgress } from "@/lib/guest-progress";
import clsx from "clsx";

type Lesson = {
  id: string;
  slug?: string;
  titleUk: string;
  titleEn?: string;
  locked: boolean;
  status: string;
  bestScore: number;
  masteryCurrent?: boolean;
  isExam?: boolean;
  examLocked?: boolean;
  passThreshold?: number | null;
  baseXp?: number;
  hasLocalLab?: boolean;
  localLabId?: string | null;
  historicalCompletion?: boolean;
};

type Unit = { id: string; slug: string; titleUk: string; titleEn?: string; lessons: Lesson[] };

export function CourseDetailClient() {
  const { slug } = useParams<{ slug: string }>();
  const { token, user, loading } = useAuth();
  const { locale, t } = useLocale();
  const voiceStatus = useVoiceDialoguesStatus(token, slug === "english" && Boolean(user));
  const [section, setSection] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [openUnits, setOpenUnits] = useState<Record<string, boolean>>({});
  const [showProgram, setShowProgram] = useState(false);
  const [data, setData] = useState<{
    course: {
      titleUk: string;
      titleEn?: string;
      descriptionUk: string;
      descriptionEn?: string;
      icon: string;
      color: string;
    };
    units: Unit[];
    placementHref?: string | null;
    adaptiveSuggestion?: AdaptiveDifficultySuggestion | null;
    progress: {
      xp: number;
      level: number;
      completedLessons: number;
      hearts: number;
      maxHearts: number;
    };
  } | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (loading || !slug) return;
    void api<{
      course: {
        titleUk: string;
        titleEn?: string;
        descriptionUk: string;
        descriptionEn?: string;
        icon: string;
        color: string;
      };
      units: Unit[];
      placementHref?: string | null;
      adaptiveSuggestion?: AdaptiveDifficultySuggestion | null;
      progress: {
        xp: number;
        level: number;
        completedLessons: number;
        hearts: number;
        maxHearts: number;
      };
    }>(`/courses/${slug}`, token ? { token } : {})
      .then((res) => {
        if (!user) {
          const guestIds = getGuestProgress(slug);
          const overlaid = overlayGuestProgress(res.units, guestIds);
          setData({
            ...res,
            units: overlaid.units,
            progress: {
              ...res.progress,
              completedLessons: overlaid.completedCount,
            },
          });
        } else {
          setData(res);
        }
      })
      .catch(() => setError(t.common.error));
  }, [loading, token, user, slug, t]);

  if (loading || (!data && !error)) {
    return (
      <div className="space-y-4" aria-busy="true">
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-16 w-full" />
        <p className="sr-only">{t.common.loading}</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="card mx-auto max-w-lg space-y-3 text-center">
        <p className="font-bold text-red-700 dark:text-red-300">{error || t.common.error}</p>
        <button type="button" className="btn-primary" onClick={() => window.location.reload()}>
          {t.catalog.retry}
        </button>
      </div>
    );
  }

  const oracle = slug === "sql_fundamentals";
  const baseUnits = oracle ? data.units.filter((u) => unitInOracleSection(u.slug, section)) : data.units;
  const q = searchQuery.trim().toLowerCase();
  const visibleUnits = q
    ? baseUnits
        .map((u) => {
          const uMatch =
            u.titleUk.toLowerCase().includes(q) ||
            Boolean(u.titleEn && u.titleEn.toLowerCase().includes(q));
          const matchingLessons = u.lessons.filter(
            (l) =>
              uMatch ||
              l.titleUk.toLowerCase().includes(q) ||
              Boolean(l.titleEn && l.titleEn.toLowerCase().includes(q)),
          );
          return { ...u, lessons: matchingLessons };
        })
        .filter((u) => u.lessons.length > 0)
    : baseUnits;
  const lessonDone = (lesson: Lesson) =>
    lesson.masteryCurrent === true || (lesson.masteryCurrent == null && lesson.status === "completed");
  const lessonOpen = (lesson: Lesson) => !lesson.locked && !lessonDone(lesson);
  const allLessons = baseUnits.flatMap((u) => u.lessons);
  const continueLesson = allLessons.find(lessonOpen) ?? allLessons.find((l) => !l.locked) ?? null;
  const currentUnit =
    data.units.find((unit) => unit.lessons.some(lessonOpen)) ?? data.units[data.units.length - 1] ?? null;
  const stageIndex = currentUnit ? data.units.findIndex((unit) => unit.id === currentUnit.id) : 0;
  const milestones = EE_MILESTONES.map((milestone) => {
    const lesson = data.units.flatMap((unit) => unit.lessons).find((item) => item.slug === milestone.lessonSlug);
    return lesson ? { ...milestone, lesson, done: lessonDone(lesson) } : null;
  }).filter((item): item is NonNullable<typeof item> => item !== null);
  const nearestPractice = milestones.find((item) => !item.done) ?? null;
  const programUnits =
    slug === "electrical_engineering" && !q && !showProgram && currentUnit
      ? visibleUnits.filter((unit) => unit.id === currentUnit.id)
      : visibleUnits;
  const completedCount = allLessons.filter((l) => l.status === "completed").length;
  const totalCount = allLessons.length || 1;
  const parts = getCourseParts(slug);

  return (
    <div className="space-y-8 pb-24 md:pb-8">
      {!user ? <GuestBanner /> : null}

      <div className="card flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="text-4xl">{data.course.icon}</div>
          <h1 className="mt-2 text-3xl font-black">
            {pickLocale(locale, data.course.titleUk, data.course.titleEn)}
          </h1>
          <p className="text-ink-muted">
            {pickLocale(locale, data.course.descriptionUk, data.course.descriptionEn)}
          </p>
          {slug === "electrical_engineering" ? (
            <Link
              href="/courses/electrical_engineering/lab"
              className="mt-3 inline-flex rounded-xl bg-sky px-4 py-2 text-sm font-black text-white"
            >
              {t.circuitLab.labLink}
            </Link>
          ) : null}
          {slug === "english" && voiceStatus.enabled ? (
            <Link
              href="/courses/english/dialogues"
              className="mt-3 inline-flex rounded-xl bg-sky px-4 py-2 text-sm font-black text-white"
            >
              🎙️ {t.voiceDialogues.cta} →
            </Link>
          ) : null}
          {(() => {
            const prereqs = getCoursePrerequisites(slug);
            const nextSteps = getCourseNextSteps(slug);
            if (!prereqs.length && !nextSteps.length) return null;
            return (
              <div className="mt-3 flex flex-wrap gap-2 text-xs">
                {prereqs.map((pSlug) => {
                  const meta = COURSE_META[pSlug];
                  return (
                    <Link
                      key={`pre-${pSlug}`}
                      href={COURSE_HUB_HREF[pSlug] ?? `/courses/${pSlug}`}
                      className="rounded-lg bg-slate-100 px-2.5 py-1 font-bold text-ink-muted hover:underline dark:bg-slate-800"
                    >
                      ← {meta.icon} {pickLocale(locale, meta.titleUk, meta.titleEn)}
                    </Link>
                  );
                })}
                {nextSteps.map((nSlug) => {
                  const meta = COURSE_META[nSlug];
                  return (
                    <Link
                      key={`next-${nSlug}`}
                      href={COURSE_HUB_HREF[nSlug] ?? `/courses/${nSlug}`}
                      className="rounded-lg bg-indigo-50 px-2.5 py-1 font-bold text-indigo-700 hover:underline dark:bg-indigo-950/60 dark:text-indigo-300"
                    >
                      {meta.icon} {pickLocale(locale, meta.titleUk, meta.titleEn)} →
                    </Link>
                  );
                })}
              </div>
            );
          })()}
          {continueLesson && slug !== "electrical_engineering" ? (
            <Link
              href={`/courses/${slug}/lessons/${continueLesson.id}`}
              className="btn-primary mt-4 inline-flex min-h-11"
            >
              {continueLesson.status === "completed" ? t.coursePage.reviewLesson : t.coursePage.continue}
              : {pickLocale(locale, continueLesson.titleUk, continueLesson.titleEn)} →
            </Link>
          ) : null}
          {user && completedCount > 0 ? (
            <div className="mt-3 flex flex-wrap gap-3 text-sm font-bold">
              <Link href={`/courses/${slug}/mastery`} className="text-sky hover:underline">
                🗺️ {locale === "en" ? "Mastery map" : "Карта майстерності"} →
              </Link>
              <Link href={`/review/mixed?course=${slug}`} className="text-sky hover:underline">
                🔀 {locale === "en" ? "Mixed practice" : "Змішана практика"} →
              </Link>
            </div>
          ) : null}
        </div>
        <div className="w-full max-w-xs space-y-3">
          {user ? (
            <>
              <div className="flex justify-end">
                <HeartsBar
                  hearts={data.progress.hearts ?? 5}
                  max={data.progress.maxHearts ?? 5}
                />
              </div>
              <XpBar
                xp={data.progress.xp}
                color={data.course.color}
                label={`${t.dashboard.level} ${data.progress.level}`}
              />
            </>
          ) : null}
          <p className="text-sm font-bold text-ink-muted">
            {t.coursePage.completed}: {completedCount} / {allLessons.length}
          </p>
          <div className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-brand transition-all"
              style={{
                width: `${Math.min(100, (completedCount / totalCount) * 100)}%`,
              }}
            />
          </div>
        </div>
      </div>

      <CoursePlacementAndAdaptive
        courseSlug={slug}
        locale={locale}
        totalLessons={allLessons.length}
        completedCount={completedCount}
        placementHref={data.placementHref}
        adaptiveSuggestion={data.adaptiveSuggestion}
      />

      {slug === "electrical_engineering" && currentUnit ? (
        <section className="card space-y-3 border-brand/40" aria-label={t.coursePage.currentStage}>
          <p className="text-xs font-black uppercase text-brand-dark">
            {t.coursePage.currentStage} {stageIndex + 1} / {data.units.length}
          </p>
          <h2 className="text-2xl font-black">
            {pickLocale(locale, currentUnit.titleUk, currentUnit.titleEn)}
          </h2>
          {nearestPractice ? (
            <p className="text-sm font-bold text-ink-muted">
              {t.coursePage.nearestPractice}: {pickLocale(locale, nearestPractice.outcomeUk, nearestPractice.outcomeEn)}
            </p>
          ) : null}
          {continueLesson ? (
            <Link
              href={`/courses/${slug}/lessons/${continueLesson.id}`}
              className="btn-primary inline-flex min-h-11"
            >
              {t.coursePage.continue}: {pickLocale(locale, continueLesson.titleUk, continueLesson.titleEn)} →
            </Link>
          ) : null}
        </section>
      ) : null}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-black">{t.coursePage.outline}</h2>
          {q ? (
            <p className="text-xs font-bold text-sky">
              {visibleUnits.flatMap((u) => u.lessons).length}{" "}
              {locale === "en" ? "lessons found" : "уроків знайдено"}
            </p>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-[180px] flex-1 sm:w-60">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={locale === "en" ? "Search lessons..." : "Пошук уроків..."}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 pl-8 text-xs font-bold placeholder:text-ink-muted focus:border-brand focus:outline-none dark:border-slate-700 dark:bg-slate-900"
            />
            <span className="pointer-events-none absolute left-2.5 top-2 text-xs text-ink-muted">🔍</span>
          </div>
          {slug === "electrical_engineering" && !q ? (
            <button
              type="button"
              className="btn-secondary !px-2.5 !py-1.5 text-xs"
              onClick={() => setShowProgram((open) => !open)}
            >
              {showProgram ? t.coursePage.hideProgram : t.coursePage.showProgram}
            </button>
          ) : null}
          <button
            type="button"
            className="btn-secondary !px-2.5 !py-1.5 text-xs"
            onClick={() =>
              setOpenUnits(Object.fromEntries(programUnits.map((u) => [u.id, true])))
            }
          >
            {t.coursePage.expandAll}
          </button>
          <button
            type="button"
            className="btn-secondary !px-2.5 !py-1.5 text-xs"
            onClick={() =>
              setOpenUnits(Object.fromEntries(programUnits.map((u) => [u.id, false])))
            }
          >
            {t.coursePage.collapseAll}
          </button>
        </div>
      </div>
      {oracle ? <OracleSectionBar units={data.units} value={section} onChange={setSection} /> : null}

      {programUnits.map((unit, ui) => {
        const part = parts.find((part) => part.unitSlugs.includes(unit.slug));
        const previousPart = parts.find((part) => part.unitSlugs.includes(programUnits[ui - 1]?.slug ?? ""));
        const showPartHeading = part && part.id !== previousPart?.id;
        const defaultOpenId =
          programUnits.find((u) => u.lessons.some(lessonOpen))?.id ??
          programUnits[0]?.id;
        const open = q ? true : (openUnits[unit.id] ?? unit.id === defaultOpenId);
        const prereq = prerequisiteLabels(unit.slug, data.units, locale);
        const unitDone = unit.lessons.filter((l) => l.status === "completed").length;
        const unitTotal = unit.lessons.length || 1;
        return (
          <Fragment key={unit.id}>
          {showPartHeading ? (
            <h2 id={`part-${part.id}`} className="border-b border-slate-200 pb-3 text-2xl font-black dark:border-slate-800">
              {pickLocale(locale, part.titleUk, part.titleEn)}
            </h2>
          ) : null}
          <section className="space-y-3">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <h3 className="text-lg font-black text-ink">
                <button
                  type="button"
                  className="min-h-11 text-left"
                  aria-expanded={open}
                  onClick={() => setOpenUnits((prev) => ({ ...prev, [unit.id]: !open }))}
                >
                  {open ? "▾" : "▸"} {ui + 1}. {pickLocale(locale, unit.titleUk, unit.titleEn)}
                </button>
              </h3>
              <span className="text-xs font-black text-ink-muted">
                {unitDone}/{unitTotal} · {unitDone === unit.lessons.length && unit.lessons.length > 0 ? t.coursePage.completed : t.coursePage.available}
              </span>
            </div>
            {prereq.length > 0 ? (
              <p className="text-xs text-ink-muted">
                {t.coursePage.prerequisites}: {prereq.join(", ")}
              </p>
            ) : null}
            <div className="h-1.5 max-w-md overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-sky transition-all"
                style={{ width: `${Math.min(100, (unitDone / unitTotal) * 100)}%` }}
              />
            </div>
            {open ? <div className="relative mx-auto flex max-w-md flex-col items-center gap-4">
              {unit.lessons.map((lesson, i) => (
                <div key={lesson.id} className="w-full">
                  {lesson.locked ? (
                    <div
                      className={clsx(
                        "card flex items-center justify-between opacity-80",
                        lesson.isExam && "border-grape/40",
                      )}
                    >
                      <div>
                        <p className="font-black">
                          🔒 {lesson.isExam ? "📝 " : ""}
                          {pickLocale(locale, lesson.titleUk, lesson.titleEn)}
                        </p>
                        <p className="text-sm text-ink-muted">
                          {t.coursePage.locked}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <Link
                      href={`/courses/${slug}/lessons/${lesson.id}`}
                      className={clsx(
                        "card flex min-h-11 items-center justify-between transition hover:border-brand/50",
                        lesson.status === "completed" && "border-brand/40 bg-brand-soft/30",
                        lesson.isExam && "border-grape/40",
                      )}
                      style={{ marginLeft: i % 2 === 0 ? 0 : "12%" }}
                    >
                      <div>
                        <p className="font-black">
                          {lesson.isExam ? "📝 " : ""}
                          {pickLocale(locale, lesson.titleUk, lesson.titleEn)}
                          {lesson.isExam ? (
                            <span className="ml-2 rounded-full bg-grape/15 px-2 py-0.5 text-[10px] font-black text-grape">
                              {locale === "en" ? "Exam" : "Контрольна"}
                            </span>
                          ) : null}
                          {lesson.historicalCompletion ? (
                            <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-black text-amber-800 dark:bg-amber-950 dark:text-amber-200">
                              {t.circuitLab.historicalResult}
                            </span>
                          ) : null}
                          {lesson.hasLocalLab ? (
                            <span className="ml-2 rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-black text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                              💻 {locale === "en" ? "Local Lab" : "Локальний лаб"}
                            </span>
                          ) : null}
                        </p>
                        <p className="text-xs text-ink-muted">
                          +{lesson.baseXp ?? 10} XP
                          {lesson.bestScore > 0
                            ? ` · ${Math.round(lesson.bestScore * 100)}%`
                            : ""}
                        </p>
                      </div>
                      <span className="text-sm font-bold text-ink-muted">
                        {lesson.status === "completed" ? "✓" : "→"}
                      </span>
                    </Link>
                  )}
                </div>
              ))}
            </div> : null}
          </section>
          </Fragment>
        );
      })}

      {continueLesson ? (
        <div className="fixed inset-x-0 bottom-16 z-30 border-t border-slate-200 bg-[var(--ef-card-bg)]/95 p-3 shadow-card backdrop-blur md:bottom-0">
          <div className="mx-auto flex max-w-3xl items-center justify-between gap-3">
            <p className="truncate text-sm font-bold">
              {t.coursePage.continue}: {pickLocale(locale, continueLesson.titleUk, continueLesson.titleEn)}
            </p>
            <Link href={`/courses/${slug}/lessons/${continueLesson.id}`} className="btn-primary shrink-0 !py-2 text-sm min-h-11">
              {t.coursePage.continue} →
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}
