"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { CEFR_LEVELS, pickLocale, type CefrLevel } from "@eduforge/shared";
import { useAuth } from "@/lib/auth-context";
import { useLocale } from "@/lib/locale-context";
import { api } from "@/lib/api";
import { listenOnce, speakText } from "@/lib/speech";
import {
  useVoiceDialoguesStatus,
  type VoiceDialogueScenarioDto,
} from "@/lib/use-voice-dialogues";
import { Breadcrumbs, Skeleton } from "@/components/ui";

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  source?: string;
  budgetExceeded?: boolean;
};

type TurnFeedback = {
  matched: string[];
  missing: string[];
  source: string;
  budgetExceeded?: boolean;
};

type TurnResponse = {
  reply: string;
  source: string;
  model?: string;
  budgetExceeded?: boolean;
  matchedPhrases: string[];
  missingPhrases: string[];
};

function isCefrLevel(v: string | null): v is CefrLevel {
  return Boolean(v && (CEFR_LEVELS as readonly string[]).includes(v));
}

export function DialoguesClient() {
  const { user, token, loading: authLoading } = useAuth();
  const { t, locale } = useLocale();
  const searchParams = useSearchParams();
  const initialCefrParam = searchParams.get("cefr");
  const initialScenarioParam = searchParams.get("scenario");

  const { enabled, scenarios, loading } = useVoiceDialoguesStatus(token, Boolean(user));

  const [cefrFilter, setCefrFilter] = useState<CefrLevel | "ALL">(() =>
    isCefrLevel(initialCefrParam) ? initialCefrParam : "ALL",
  );
  const [activeId, setActiveId] = useState<string | null>(initialScenarioParam);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [matchedAll, setMatchedAll] = useState<string[]>([]);
  const [lastFeedback, setLastFeedback] = useState<TurnFeedback | null>(null);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [listeningMic, setListeningMic] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(false);
  const [statusNotice, setStatusNotice] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const inputRef = useRef<HTMLInputElement | null>(null);
  const logEndRef = useRef<HTMLDivElement | null>(null);

  const activeScenario: VoiceDialogueScenarioDto | null = useMemo(
    () => (activeId ? scenarios.find((s) => s.id === activeId) ?? null : null),
    [activeId, scenarios],
  );

  // Initialize chat with opening line when a scenario is selected
  useEffect(() => {
    if (!activeScenario) {
      setMessages([]);
      setMatchedAll([]);
      setLastFeedback(null);
      setErrorMsg("");
      setStatusNotice("");
      return;
    }
    setMessages([
      {
        id: `open-${activeScenario.id}`,
        role: "assistant",
        content: activeScenario.openingLine,
        source: "scripted",
      },
    ]);
    setMatchedAll([]);
    setLastFeedback(null);
    setErrorMsg("");
    setStatusNotice("");
    inputRef.current?.focus();
  }, [activeScenario]);

  useEffect(() => {
    logEndRef.current?.scrollIntoView?.({ behavior: "smooth", block: "nearest" });
  }, [messages.length]);

  const filteredScenarios = useMemo(() => {
    if (cefrFilter === "ALL") return scenarios;
    return scenarios.filter((s) => s.cefr === cefrFilter);
  }, [cefrFilter, scenarios]);

  async function playLine(text: string) {
    setStatusNotice("");
    try {
      await speakText(text, { lang: "en-US", rate: 0.9 });
    } catch {
      setStatusNotice(t.speech.unsupported);
    }
  }

  async function sendTurn(rawText: string) {
    const clean = rawText.trim();
    if (!clean || !activeScenario || !token || sending) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      role: "user",
      content: clean,
    };
    const historyPayload = messages.slice(-10).map((m) => ({
      role: m.role,
      content: m.content,
    }));
    const userTurnIndex = messages.filter((m) => m.role === "user").length;

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setSending(true);
    setErrorMsg("");

    try {
      const res = await api<TurnResponse>("/voice-dialogues/turn", {
        method: "POST",
        token,
        body: {
          scenarioId: activeScenario.id,
          userText: clean,
          turnIndex: userTurnIndex,
          history: historyPayload,
        },
      });

      const assistantMsg: ChatMessage = {
        id: `a-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        role: "assistant",
        content: res.reply,
        source: res.source,
        budgetExceeded: res.budgetExceeded,
      };

      setMessages((prev) => [...prev, assistantMsg]);
      setMatchedAll((prev) => {
        const next = new Set(prev);
        for (const p of res.matchedPhrases ?? []) next.add(p);
        return [...next];
      });
      setLastFeedback({
        matched: res.matchedPhrases ?? [],
        missing: res.missingPhrases ?? [],
        source: res.source,
        budgetExceeded: res.budgetExceeded,
      });

      if (autoSpeak) {
        void speakText(res.reply, { lang: "en-US", rate: 0.9 }).catch(() => {
          setStatusNotice(t.speech.unsupported);
        });
      }
    } catch {
      setErrorMsg(t.voiceDialogues.turnError);
    } finally {
      setSending(false);
      inputRef.current?.focus();
    }
  }

  async function handleSpeakInput() {
    if (listeningMic || sending) return;
    setListeningMic(true);
    setStatusNotice(t.voiceDialogues.listeningNow);
    setErrorMsg("");
    try {
      const heard = await listenOnce("en-US");
      const transcript = heard.transcript.trim();
      setStatusNotice("");
      if (transcript) {
        setInput(transcript);
        await sendTurn(transcript);
      }
    } catch {
      setStatusNotice(t.voiceDialogues.recognitionFallback);
    } finally {
      setListeningMic(false);
    }
  }

  function resetScenario() {
    if (!activeScenario) return;
    setMessages([
      {
        id: `open-${activeScenario.id}-${Date.now()}`,
        role: "assistant",
        content: activeScenario.openingLine,
        source: "scripted",
      },
    ]);
    setMatchedAll([]);
    setLastFeedback(null);
    setErrorMsg("");
    setStatusNotice("");
    inputRef.current?.focus();
  }

  const breadcrumbs = [
    { label: t.nav.courses, href: "/courses" },
    { label: locale === "en" ? "English" : "Англійська", href: "/courses/english" },
    { label: t.voiceDialogues.title },
  ];

  if (authLoading || loading) {
    return (
      <div className="mx-auto max-w-4xl space-y-4 pb-16" aria-busy="true">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-xl space-y-4 pb-16">
        <Breadcrumbs items={breadcrumbs} />
        <div className="card space-y-4 text-center">
          <h1 className="text-2xl font-black">🎙️ {t.voiceDialogues.title}</h1>
          <p className="text-sm font-semibold text-ink-muted">{t.voiceDialogues.signInHint}</p>
          <div className="flex justify-center gap-3">
            <Link
              href="/login?next=/courses/english/dialogues"
              className="btn-primary inline-flex"
            >
              {t.auth.submitLogin}
            </Link>
            <Link href="/courses/english" className="btn-secondary inline-flex">
              {t.common.back}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!enabled) {
    return (
      <div className="mx-auto max-w-xl space-y-4 pb-16">
        <Breadcrumbs items={breadcrumbs} />
        <div className="card space-y-3 text-center" role="status">
          <h1 className="text-2xl font-black">🎙️ {t.voiceDialogues.disabledTitle}</h1>
          <p className="text-sm font-semibold text-ink-muted">{t.voiceDialogues.disabledHint}</p>
          <div className="pt-2">
            <Link href="/courses/english" className="btn-secondary inline-flex">
              ← {t.common.back}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const allMatched =
    activeScenario != null &&
    activeScenario.targetPhrases.length > 0 &&
    activeScenario.targetPhrases.every((p) => matchedAll.includes(p));

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-20">
      <Breadcrumbs items={breadcrumbs} />

      <div className="card space-y-2">
        <h1 className="text-2xl font-black md:text-3xl">🎙️ {t.voiceDialogues.title}</h1>
        <p className="text-sm font-semibold text-ink-muted">{t.voiceDialogues.subtitle}</p>
      </div>

      {!activeScenario ? (
        <div className="space-y-4">
          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-label={t.voiceDialogues.allLevels}
          >
            <button
              type="button"
              className={
                cefrFilter === "ALL"
                  ? "btn-primary !py-1.5 !px-3.5 text-sm"
                  : "btn-secondary !py-1.5 !px-3.5 text-sm"
              }
              aria-pressed={cefrFilter === "ALL"}
              onClick={() => setCefrFilter("ALL")}
            >
              {t.voiceDialogues.allLevels} ({scenarios.length})
            </button>
            {CEFR_LEVELS.map((lvl) => {
              const count = scenarios.filter((s) => s.cefr === lvl).length;
              return (
                <button
                  key={lvl}
                  type="button"
                  className={
                    cefrFilter === lvl
                      ? "btn-primary !py-1.5 !px-3.5 text-sm"
                      : "btn-secondary !py-1.5 !px-3.5 text-sm"
                  }
                  aria-pressed={cefrFilter === lvl}
                  onClick={() => setCefrFilter(lvl)}
                >
                  {lvl} ({count})
                </button>
              );
            })}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {filteredScenarios.map((sc) => (
              <div
                key={sc.id}
                className="card flex flex-col justify-between gap-3 border border-slate-200/80 dark:border-slate-800"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex rounded-full bg-sky/15 px-2.5 py-0.5 text-xs font-black text-sky-dark dark:text-sky-light">
                      {sc.cefr}
                    </span>
                    <span className="text-xs font-bold text-ink-muted">
                      {sc.userRole} ↔ {sc.partnerRole}
                    </span>
                  </div>
                  <h2 className="text-lg font-black">
                    {pickLocale(locale, sc.titleUk, sc.titleEn)}
                  </h2>
                  <p className="text-sm font-medium text-ink-muted">
                    {pickLocale(locale, sc.situationUk, sc.situationEn)}
                  </p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {sc.targetPhrases.map((p) => (
                      <span
                        key={p}
                        className="rounded-lg bg-slate-100 px-2 py-0.5 text-xs font-bold text-ink-muted dark:bg-slate-800"
                      >
                        {p}
                      </span>
                    ))}
                  </div>
                </div>
                <button
                  type="button"
                  className="btn-primary w-full"
                  onClick={() => setActiveId(sc.id)}
                >
                  {t.voiceDialogues.startScenario} →
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="card space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="inline-flex rounded-full bg-sky/15 px-2.5 py-0.5 text-xs font-black text-sky-dark dark:text-sky-light">
                  {activeScenario.cefr}
                </span>
                <h2 className="text-xl font-black">
                  {pickLocale(locale, activeScenario.titleUk, activeScenario.titleEn)}
                </h2>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  className="btn-secondary !py-1.5 !px-3 text-xs"
                  onClick={resetScenario}
                >
                  ↺ {t.voiceDialogues.resetChat}
                </button>
                <button
                  type="button"
                  className="btn-secondary !py-1.5 !px-3 text-xs"
                  onClick={() => setActiveId(null)}
                >
                  ← {t.voiceDialogues.backToList}
                </button>
              </div>
            </div>

            <p className="text-sm font-semibold text-ink-muted">
              {pickLocale(locale, activeScenario.situationUk, activeScenario.situationEn)}
            </p>

            <div className="flex flex-wrap gap-4 text-xs font-bold text-ink-muted">
              <span>
                {t.voiceDialogues.yourRole}: <strong className="text-ink">{activeScenario.userRole}</strong>
              </span>
              <span>
                {t.voiceDialogues.partnerRole}:{" "}
                <strong className="text-ink">{activeScenario.partnerRole}</strong>
              </span>
            </div>

            <div className="space-y-1.5 pt-1">
              <p className="text-xs font-black uppercase text-ink-muted">
                {t.voiceDialogues.targetPhrases} ({matchedAll.length}/
                {activeScenario.targetPhrases.length})
              </p>
              <div className="flex flex-wrap gap-1.5">
                {activeScenario.targetPhrases.map((phrase) => {
                  const hit = matchedAll.includes(phrase);
                  return (
                    <span
                      key={phrase}
                      className={
                        hit
                          ? "rounded-lg border border-emerald-400 bg-emerald-50 px-2.5 py-1 text-xs font-black text-emerald-800 dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                          : "rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-ink-muted dark:bg-slate-800"
                      }
                    >
                      {hit ? "✓ " : ""}
                      {phrase}
                    </span>
                  );
                })}
              </div>
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-bold text-ink-muted">
              <input
                type="checkbox"
                checked={autoSpeak}
                onChange={(e) => setAutoSpeak(e.target.checked)}
              />
              <span>{t.voiceDialogues.autoSpeak}</span>
            </label>
          </div>

          <div
            role="log"
            aria-live="polite"
            aria-relevant="additions"
            aria-label={t.voiceDialogues.title}
            className="card max-h-[26rem] space-y-3 overflow-y-auto"
          >
            {messages.map((m) => (
              <div
                key={m.id}
                className={
                  m.role === "user"
                    ? "ml-auto max-w-[85%] rounded-2xl bg-brand/15 px-4 py-3 text-sm font-semibold text-ink"
                    : "mr-auto max-w-[85%] space-y-2 rounded-2xl bg-slate-100 px-4 py-3 text-sm font-semibold text-ink dark:bg-slate-800"
                }
              >
                <div className="flex items-center justify-between gap-2 text-xs font-black text-ink-muted">
                  <span>
                    {m.role === "user" ? activeScenario.userRole : activeScenario.partnerRole}
                  </span>
                  {m.role === "assistant" ? (
                    <button
                      type="button"
                      className="text-sky hover:underline"
                      onClick={() => void playLine(m.content)}
                      aria-label={`${t.voiceDialogues.listenReply}: ${m.content}`}
                    >
                      🔊 {t.voiceDialogues.listenReply}
                    </button>
                  ) : null}
                </div>
                <p className="whitespace-pre-wrap">{m.content}</p>
              </div>
            ))}
            <div ref={logEndRef} />
          </div>

          {allMatched ? (
            <div
              role="status"
              aria-live="polite"
              className="rounded-2xl border border-emerald-400 bg-emerald-50 p-3 text-sm font-black text-emerald-900 dark:border-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-200"
            >
              🎉 {t.voiceDialogues.allPhrasesDone}
            </div>
          ) : null}

          {lastFeedback ? (
            <div
              role="status"
              aria-live="polite"
              className="card space-y-1.5 border border-slate-200/80 text-xs dark:border-slate-800"
            >
              <div className="flex flex-wrap items-center gap-2 font-bold text-ink-muted">
                <span>
                  {lastFeedback.source === "scripted"
                    ? t.voiceDialogues.sourceScripted
                    : t.voiceDialogues.sourceAi}
                </span>
                {lastFeedback.budgetExceeded ? (
                  <span className="text-amber-600 dark:text-amber-400">
                    · {t.voiceDialogues.budgetNotice}
                  </span>
                ) : null}
              </div>
              {lastFeedback.matched.length > 0 ? (
                <p className="font-bold text-emerald-700 dark:text-emerald-300">
                  ✓ {t.voiceDialogues.feedbackMatched}: {lastFeedback.matched.join(", ")}
                </p>
              ) : null}
              {lastFeedback.missing.length > 0 ? (
                <p className="font-semibold text-ink-muted">
                  → {t.voiceDialogues.feedbackTryNext}: {lastFeedback.missing.join(", ")}
                </p>
              ) : null}
            </div>
          ) : null}

          {statusNotice ? (
            <p role="status" aria-live="polite" className="text-xs font-bold text-ink-muted">
              {statusNotice}
            </p>
          ) : null}
          {errorMsg ? (
            <p role="alert" className="text-xs font-bold text-red-500">
              {errorMsg}
            </p>
          ) : null}

          <form
            className="flex flex-wrap gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              void sendTurn(input);
            }}
          >
            <input
              ref={inputRef}
              className="input min-w-0 flex-1"
              value={input}
              placeholder={t.voiceDialogues.inputPlaceholder}
              aria-label={t.voiceDialogues.inputPlaceholder}
              disabled={sending}
              onChange={(e) => setInput(e.target.value)}
            />
            <button
              type="button"
              className="btn-secondary min-h-11"
              disabled={sending || listeningMic}
              onClick={() => void handleSpeakInput()}
            >
              🎤 {listeningMic ? t.voiceDialogues.listeningNow : t.voiceDialogues.speakBtn}
            </button>
            <button
              type="submit"
              className="btn-primary min-h-11"
              disabled={sending || !input.trim()}
            >
              {t.voiceDialogues.sendBtn}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
