"use client";

import { useContext, useState } from "react";
import { useLocale } from "@/lib/locale-context";
import { speakText } from "@/lib/speech";
import { AssistanceCtx, ExamModeCtx, type Exercise, usePrompt } from "./shared";

/**
 * Listen-and-type (dictation) exercise for English using browser SpeechSynthesis.
 * Provides normal/slow playback, accessible status announcements, and a transcript
 * fallback when browser TTS is unavailable so learners are never blocked.
 */
export function ListeningExercise({
  exercise,
  onAnswer,
}: {
  exercise: Exercise;
  onAnswer: (a: unknown) => void;
}) {
  const { t, locale } = useLocale();
  const prompt = usePrompt(exercise);
  const examMode = useContext(ExamModeCtx);
  const assistance = useContext(AssistanceCtx);

  const [value, setValue] = useState("");
  const [playing, setPlaying] = useState(false);
  const [ttsFailed, setTtsFailed] = useState(false);
  const [showTranscript, setShowTranscript] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");

  const audioText = String(exercise.audioText ?? "");
  const lang = typeof exercise.lang === "string" && exercise.lang ? exercise.lang : "en-US";
  const hint =
    locale === "en"
      ? String(exercise.hintEn ?? exercise.hintUk ?? "")
      : String(exercise.hintUk ?? exercise.hintEn ?? "");

  async function play(rate: number) {
    if (!audioText.trim()) return;
    setPlaying(true);
    setStatusMsg(t.listening.playing);
    try {
      await speakText(audioText, { lang, rate });
      setStatusMsg("");
    } catch {
      setTtsFailed(true);
      setStatusMsg(t.listening.ttsUnavailable);
    } finally {
      setPlaying(false);
    }
  }

  return (
    <div className="space-y-4">
      <p id={`ex-prompt-${exercise.id}`} className="text-xl font-black">
        {prompt}
      </p>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          className="btn-secondary !py-2 !px-4 text-sm font-black"
          disabled={playing || !audioText.trim()}
          onClick={() => void play(0.9)}
          aria-label={t.listening.play}
        >
          🔊 {playing ? t.listening.playing : t.listening.play}
        </button>
        <button
          type="button"
          className="btn-secondary !py-2 !px-3.5 text-sm font-bold"
          disabled={playing || !audioText.trim()}
          onClick={() => void play(0.65)}
          aria-label={t.listening.playSlow}
        >
          🐢 {t.listening.playSlow}
        </button>
        {!examMode && hint ? (
          <button
            type="button"
            className="btn-secondary !py-2 !px-3 text-xs font-bold"
            onClick={() => {
              if (!showHint) assistance.onHintUsed?.();
              setShowHint((v) => !v);
            }}
          >
            💡 {t.listening.hint}
          </button>
        ) : null}
      </div>

      <p role="status" aria-live="polite" className="min-h-5 text-xs font-bold text-ink-muted">
        {statusMsg}
      </p>

      {showHint && hint ? (
        <p className="rounded-xl border border-amber-300/60 bg-amber-50/70 px-3 py-2 text-sm font-semibold text-amber-950 dark:border-amber-700/60 dark:bg-amber-950/40 dark:text-amber-200">
          💡 {hint}
        </p>
      ) : null}

      {ttsFailed && !examMode ? (
        <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900">
          <button
            type="button"
            className="text-xs font-black text-sky hover:underline"
            onClick={() => setShowTranscript((v) => !v)}
          >
            {showTranscript ? t.listening.hideTranscript : t.listening.showTranscript}
          </button>
          {showTranscript ? (
            <p className="text-sm font-bold text-ink">{audioText}</p>
          ) : null}
        </div>
      ) : null}

      <input
        className="input"
        value={value}
        placeholder={t.listening.placeholder}
        aria-labelledby={`ex-prompt-${exercise.id}`}
        autoComplete="off"
        spellCheck={false}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && value.trim()) {
            e.preventDefault();
            onAnswer(value);
          }
        }}
      />

      <button
        type="button"
        className="btn-primary"
        disabled={!value.trim()}
        onClick={() => onAnswer(value)}
      >
        {t.lesson.check}
      </button>
    </div>
  );
}
