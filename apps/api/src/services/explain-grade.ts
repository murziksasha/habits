/**
 * Server-authoritative evaluator for "explain in your own words" (paraphrase) exercises.
 * Grades by key concept coverage without requiring verbatim wording.
 * Optional AI secondary signal is gated behind TUTOR_EXPLAIN_AI_ASSIST=1 (defaults OFF).
 */

import { xaiChat, xaiConfigured } from "../xai.js";

export type ConceptRequirement = {
  labelUk: string;
  labelEn: string;
  /** Any matching stem/synonym (case-insensitive substring or token prefix) satisfies the concept. */
  anyOf: string[];
};

export type ExplainGradeResult = {
  passed: boolean;
  score: number;
  matchedCount: number;
  totalConcepts: number;
  matchedConcepts: string[];
  missingConcepts: string[];
  aiNote?: string;
};

function normalizeText(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function isExplainAiAssistEnabled(): boolean {
  return process.env.TUTOR_EXPLAIN_AI_ASSIST === "1";
}

export function gradeExplainParaphrase(
  answer: string,
  concepts: ConceptRequirement[],
  opts?: { minWords?: number; minRatio?: number; locale?: "uk" | "en" },
): ExplainGradeResult {
  const locale = opts?.locale ?? "uk";
  const minWords = opts?.minWords ?? 6;
  const minRatio = opts?.minRatio ?? 0.66;

  const norm = normalizeText(answer);
  const words = norm ? norm.split(" ") : [];

  if (concepts.length === 0) {
    const passed = words.length >= minWords;
    return {
      passed,
      score: passed ? 1 : 0,
      matchedCount: 0,
      totalConcepts: 0,
      matchedConcepts: [],
      missingConcepts: [],
    };
  }

  const matchedConcepts: string[] = [];
  const missingConcepts: string[] = [];

  for (const c of concepts) {
    const label = locale === "en" ? c.labelEn : c.labelUk;
    const hit = c.anyOf.some((needle) => {
      const n = normalizeText(needle);
      return n.length > 0 && norm.includes(n);
    });
    if (hit) matchedConcepts.push(label);
    else missingConcepts.push(label);
  }

  const score = matchedConcepts.length / concepts.length;
  const passed = words.length >= minWords && score >= minRatio;

  return {
    passed,
    score: Math.round(score * 100) / 100,
    matchedCount: matchedConcepts.length,
    totalConcepts: concepts.length,
    matchedConcepts,
    missingConcepts,
  };
}

/**
 * Runs deterministic concept grading and optionally appends a brief AI coaching note
 * when TUTOR_EXPLAIN_AI_ASSIST=1 and an AI provider is configured.
 * The deterministic verdict remains authoritative on the server.
 */
export async function gradeExplainWithOptionalAi(
  answer: string,
  concepts: ConceptRequirement[],
  opts?: { prompt?: string; minWords?: number; minRatio?: number; locale?: "uk" | "en" },
): Promise<ExplainGradeResult> {
  const base = gradeExplainParaphrase(answer, concepts, opts);
  if (!isExplainAiAssistEnabled() || !xaiConfigured()) return base;

  const locale = opts?.locale ?? "uk";
  const res = await xaiChat(
    [
      {
        role: "system",
        content:
          locale === "en"
            ? "Give a 1-2 sentence encouraging coaching note on the student's paraphrase. Mention missing concepts if any, without giving away a full model answer."
            : "Дай короткий (1–2 речення) підбадьорливий коментар до переказу учня. Згадай пропущені ідеї, якщо є, без готової еталонної відповіді.",
      },
      {
        role: "user",
        content: `Prompt: ${opts?.prompt ?? "Explain in your own words"}\nStudent answer: ${answer.slice(0, 1000)}\nMissing concepts: ${base.missingConcepts.join(", ") || "none"}`,
      },
    ],
    { temperature: 0.4 },
  );

  return {
    ...base,
    ...(res.source !== "fallback" ? { aiNote: res.text } : {}),
  };
}
