"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { resolvePersona } from "@eduforge/shared";
import { useAuth } from "@/lib/auth-context";
import { useLocale } from "@/lib/locale-context";
import { api } from "@/lib/api";
import { useApiQuery } from "@/lib/use-api-query";
import { XpBar } from "@/components/xp-bar";
import { OnboardingCard } from "@/components/onboarding";
import { PrimaryMission } from "@/components/primary-mission";
import { EmptyState, Skeleton } from "@/components/ui";
import { OnboardingWizard } from "@/components/onboarding-wizard";
import { StreakCalendar } from "@/components/streak-calendar";
import { WeeklyRecapCard } from "@/components/weekly-recap-card";
import { StreakShieldOffer } from "@/components/streak-shield-offer";
import type { LearningWeeklyRecap } from "@eduforge/shared";

type HomePayload = {
  progress: {
    slug: string;
    titleUk: string;
    icon: string;
    color: string;
    xp: number;
    level: number;
    completedLessons: number;
  }[];
  activity: {
    id: string;
    kind: string;
    payload: Record<string, unknown>;
    createdAt: string;
  }[];
  recommendations: {
    kind: string;
    titleUk: string;
    titleEn: string;
    href: string;
  }[];
  minisRace: {
    weekKey: string;
    totalRace: number;
    me: { rank: number; score: number; canClaim: boolean } | null;
  } | null;
  examBoard: {
    summary: { totalExams: number; passed: number; ready: number; locked: number };
  } | null;
  studyDates?: string[];
  weeklyRecap?: LearningWeeklyRecap | null;
};

/**
 * Thin home shell: continue-where-you-left-off, weekly summary, primary mission,
 * streak/hearts, and a few chips. Daily quests stay on /learn.
 */
export function DashboardClient() {
  const { character, setCharacter, refresh } = useAuth();
  const { t, locale } = useLocale();
  const {
    data: home,
    error: homeErrorMsg,
    loading: homeLoading,
    ready,
    user,
    token,
  } = useApiQuery<HomePayload>("/me/home");
  const homeError = Boolean(homeErrorMsg);
  const [loginBonus, setLoginBonus] = useState<number | null>(null);
  const [sessionDuration, setSessionDuration] = useState<5 | 10 | 20>(() => {
    if (typeof window !== "undefined") {
      const saved = Number(localStorage.getItem("eduforge_session_duration"));
      if (saved === 5 || saved === 10 || saved === 20) return saved;
    }
    return 10;
  });

  const persona = resolvePersona(character?.onboarding);

  // Role-based first destination for parent/teacher
  useEffect(() => {
    if (!character?.onboarding?.wizardCompleted) return;
    if (persona === "parent" && typeof window !== "undefined") {
      const once = sessionStorage.getItem("ef_home_redirect");
      if (!once) {
        sessionStorage.setItem("ef_home_redirect", "1");
        // soft: stay on dashboard if they navigated intentionally; only deep link from logo uses /learn
      }
    }
  }, [character, persona]);

  useEffect(() => {
    if (!token || !ready) return;
    void api<{
      alreadyClaimed?: boolean;
      rewardXp?: number;
      character?: NonNullable<typeof character>;
    }>("/me/login-bonus", { method: "POST", token })
      .then(async (d) => {
        if (d.character) setCharacter(d.character);
        if (!d.alreadyClaimed && (d.rewardXp ?? 0) > 0) {
          setLoginBonus(d.rewardXp ?? 0);
          await refresh();
        }
      })
      .catch(() => undefined);
  }, [token, ready, setCharacter, refresh]);

  if (!ready || homeLoading || !user) {
    return (
      <div className="space-y-4" aria-busy="true" aria-live="polite">
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-20 w-full" />
        <p className="sr-only">{t.common.loading}</p>
      </div>
    );
  }

  if (token && !home && !homeError) {
    return (
      <div className="space-y-4" aria-busy="true">
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-40 w-full" />
        <p className="sr-only">{t.common.loading}</p>
      </div>
    );
  }

  const activeDates = home?.studyDates ?? [];

  const chips =
    persona === "parent"
      ? [
          { href: "/parents", icon: "👪", label: t.nav.parents },
          { href: "/family", icon: "👨‍👩‍👧‍👦", label: locale === "en" ? "Family" : "Сімʼя" },
          { href: "/learn", icon: "🗺️", label: t.nav.learn },
        ]
      : persona === "teacher"
        ? [
            { href: "/teacher", icon: "👩‍🏫", label: locale === "en" ? "Desk" : "Учитель" },
            { href: "/homework", icon: "📝", label: t.nav.homework },
            { href: "/learn", icon: "🗺️", label: t.nav.learn },
          ]
        : [
            { href: "/learn", icon: "🗺️", label: t.nav.learn },
            { href: "/programming", icon: "💻", label: t.nav.programming },
            { href: "/profile", icon: "⭐", label: locale === "en" ? "Build" : "Прокачка" },
          ];

  return (
    <div className="space-y-6">
      <OnboardingWizard />
      <OnboardingCard />

      {loginBonus != null && loginBonus > 0 && (
        <div className="card border-sun/40 bg-sun/10 text-sm font-black">
          🎁 {locale === "en" ? "Daily check-in" : "Щоденний бонус"}: +{loginBonus} XP
        </div>
      )}

      {homeError && (
        <EmptyState
          title={locale === "en" ? "Could not load home" : "Не вдалося завантажити"}
          description={
            locale === "en"
              ? "Check your connection and try again."
              : "Перевірте зʼєднання і спробуйте ще раз."
          }
          actionHref="/learn"
          actionLabel={t.nav.learn}
        />
      )}

      <section className="card flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-4">
          <div className="grid h-16 w-16 place-items-center rounded-3xl bg-brand-soft text-3xl">
            🧙‍♂️
          </div>
          <div>
            <p className="text-sm font-bold text-ink-muted">{t.dashboard.welcome}</p>
            <h1 className="text-2xl font-black">{character?.displayName}</h1>
            <p className="text-sm text-ink-muted flex flex-wrap items-center gap-2">
              <span>
                🔥 {t.dashboard.streak}: {character?.streakDays ?? 0}
              </span>
              <span className="rounded-full bg-sky/15 px-2 py-0.5 text-xs font-black text-sky">
                🛡️ {t.streak.shields}: {character?.streakFreezes ?? 0}
              </span>
              {(character?.progression?.skillPoints ?? 0) > 0 ? (
                <Link
                  href="/profile"
                  className="rounded-full bg-grape/15 px-2 py-0.5 text-xs font-black text-grape hover:underline"
                >
                  ⭐{" "}
                  {locale === "en" ? "Skill points" : "Очки навичок"}:{" "}
                  {character?.progression?.skillPoints}
                </Link>
              ) : null}
            </p>
          </div>
        </div>
        <div className="w-full max-w-sm space-y-3">
          <XpBar
            xp={character?.globalXp ?? 0}
            label={`${t.dashboard.level} ${character?.globalLevel ?? 1}`}
          />
          {(() => {
            const goal = character?.dailyGoalXp ?? 50;
            const daily = character?.dailyXp ?? 0;
            const ratio = Math.min(1, daily / Math.max(1, goal));
            return (
              <div>
                <div className="mb-1 flex justify-between text-xs font-bold text-ink-muted">
                  <span>🎯 {t.dashboard.dailyGoal}</span>
                  <span>
                    {daily}/{goal} XP
                  </span>
                </div>
                <div className="h-3 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-sky transition-all"
                    style={{ width: `${ratio * 100}%` }}
                  />
                </div>
              </div>
            );
          })()}
        </div>
      </section>

      <StreakShieldOffer />

      {/* One learning action. Daily quests stay on /learn. */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-black uppercase text-ink-muted">
            {t.learn.sessionTitle}
          </h2>
          <div className="flex items-center gap-1.5 rounded-2xl border border-slate-200 bg-white p-1 text-xs font-bold dark:border-slate-800 dark:bg-slate-900">
            <span className="px-2 text-ink-muted">⏱️ {t.learn.sessionTime}</span>
            {([5, 10, 20] as const).map((mins) => (
              <button
                key={mins}
                type="button"
                onClick={() => {
                  setSessionDuration(mins);
                  if (typeof window !== "undefined") {
                    localStorage.setItem("eduforge_session_duration", String(mins));
                  }
                }}
                className={`rounded-xl px-2.5 py-1 transition ${
                  sessionDuration === mins
                    ? "bg-brand text-white font-black shadow-sm"
                    : "text-ink-muted hover:text-ink hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
                aria-pressed={sessionDuration === mins}
              >
                {mins} {t.learn.minutesUnit}
              </button>
            ))}
          </div>
        </div>
        <PrimaryMission minutes={sessionDuration} showSecondary={false} />
      </section>

      {home?.progress && home.progress.length > 0 && (
        <section className="space-y-2">
          <h2 className="text-sm font-black uppercase text-ink-muted">
            {locale === "en" ? "Your courses" : "Ваші курси"}
          </h2>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {home.progress.slice(0, 6).map((p) => (
              <Link
                key={p.slug}
                href={`/courses/${p.slug}`}
                className="card min-w-[9.5rem] shrink-0 space-y-1 border-l-4 py-3"
                style={{ borderLeftColor: p.color || "#58CC02" }}
              >
                <p className="text-lg" aria-hidden>
                  {p.icon}
                </p>
                <p className="truncate text-xs font-black">{p.titleUk}</p>
                <p className="text-[10px] font-bold text-ink-muted">
                  L{p.level} · {p.completedLessons}{" "}
                  {locale === "en" ? "lessons" : "уроків"}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}

      <StreakCalendar
        activeDates={activeDates}
        streakDays={character?.streakDays ?? 0}
        progressHref="/calendar"
      />

      {home?.weeklyRecap ? <WeeklyRecapCard recap={home.weeklyRecap} /> : null}

      <div className="grid gap-3 sm:grid-cols-3">
        {chips.map((x) => (
          <Link
            key={x.href}
            href={x.href}
            className="card flex min-h-11 items-center gap-3 hover:border-brand/40"
          >
            <span className="text-2xl" aria-hidden>
              {x.icon}
            </span>
            <span className="font-black">{x.label}</span>
          </Link>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        <Link href="/review" className="btn-secondary !py-2 text-sm">
          🔁 {t.nav.review}
        </Link>
        <Link href="/quests" className="btn-secondary !py-2 text-sm">
          🗡️ {t.nav.quests}
        </Link>
      </div>

      {home?.examBoard && home.examBoard.summary.ready > 0 && (
        <Link
          href="/learn#exams"
          className="card flex items-center justify-between border-grape/30 hover:border-grape/50"
        >
          <span className="font-black">
            📝 {t.learn.examsReady}: {home.examBoard.summary.ready}
          </span>
          <span className="text-grape font-black">→</span>
        </Link>
      )}

      {home?.minisRace && (
        <Link
          href="/programming"
          className="card flex items-center justify-between border-grape/20 text-sm font-bold hover:border-grape/40"
        >
          <span>
            🏁 {t.programming.minisRace}: {home.minisRace.me?.score ?? 0}/
            {home.minisRace.totalRace}
          </span>
          <span>→</span>
        </Link>
      )}

      <p className="text-center text-sm font-bold text-ink-muted">
        <Link href="/learn" className="text-sky hover:underline">
          {t.nav.learn} →
        </Link>
      </p>
    </div>
  );
}
