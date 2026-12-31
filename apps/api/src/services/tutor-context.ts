/**
 * Builds a safe, answer-redacted lesson & exercise context block for AI Tutor system prompts.
 * Never includes answer keys, solutions, or grading rubrics so the tutor guides Socratically.
 */

export type LessonContextSource = {
  id: string;
  titleUk: string;
  titleEn?: string | null;
  contentJson?: unknown;
  exercisesJson?: unknown;
};

function clip(s: string, max: number): string {
  const clean = s.replace(/\s+/g, " ").trim();
  return clean.length > max ? clean.slice(0, max - 1) + "…" : clean;
}

function extractTheorySnippet(contentJson: unknown, locale: "uk" | "en"): string {
  if (!contentJson || typeof contentJson !== "object") return "";
  const obj = contentJson as Record<string, unknown>;
  const parts: string[] = [];

  const intro =
    (locale === "en" && typeof obj.introEn === "string" && obj.introEn) ||
    (typeof obj.introUk === "string" && obj.introUk) ||
    (typeof obj.intro === "string" && obj.intro) ||
    (typeof obj.summary === "string" && obj.summary) ||
    "";
  if (intro) parts.push(clip(intro, 400));

  const cards = Array.isArray(obj.conceptCards)
    ? obj.conceptCards
    : Array.isArray(obj.cards)
      ? obj.cards
      : [];
  for (const raw of cards.slice(0, 4)) {
    if (!raw || typeof raw !== "object") continue;
    const c = raw as Record<string, unknown>;
    const title =
      (locale === "en" && typeof c.titleEn === "string" && c.titleEn) ||
      (typeof c.titleUk === "string" && c.titleUk) ||
      (typeof c.title === "string" && c.title) ||
      "";
    const body =
      (locale === "en" && typeof c.bodyEn === "string" && c.bodyEn) ||
      (typeof c.bodyUk === "string" && c.bodyUk) ||
      (typeof c.body === "string" && c.body) ||
      (typeof c.text === "string" && c.text) ||
      "";
    if (title || body) parts.push(clip([title, body].filter(Boolean).join(": "), 250));
  }

  return clip(parts.join(" | "), 1100);
}

function extractExercisePromptOnly(
  exercisesJson: unknown,
  exerciseId: string,
  locale: "uk" | "en",
): string {
  if (!Array.isArray(exercisesJson)) return "";
  const found = exercisesJson.find(
    (e): e is Record<string, unknown> =>
      Boolean(e && typeof e === "object" && (e as Record<string, unknown>).id === exerciseId),
  );
  if (!found) return "";

  const type = typeof found.type === "string" ? found.type : "exercise";
  const prompt =
    (locale === "en" && typeof found.promptEn === "string" && found.promptEn) ||
    (typeof found.promptUk === "string" && found.promptUk) ||
    (typeof found.prompt === "string" && found.prompt) ||
    (typeof found.question === "string" && found.question) ||
    (typeof found.instruction === "string" && found.instruction) ||
    "";

  if (!prompt) return `Current exercise type: ${type}.`;
  return `Current exercise (${type}): ${clip(prompt, 450)}`;
}

export function buildLessonTutorContext(
  lesson: LessonContextSource,
  opts?: { exerciseId?: string | null; locale?: "uk" | "en" },
): string {
  const locale = opts?.locale ?? "uk";
  const title =
    locale === "en" ? lesson.titleEn || lesson.titleUk : lesson.titleUk;
  const lines: string[] = [`Lesson context: "${clip(title, 160)}" (id: ${lesson.id}).`];

  const theory = extractTheorySnippet(lesson.contentJson, locale);
  if (theory) lines.push(`Lesson theory summary: ${theory}`);

  if (opts?.exerciseId) {
    const exLine = extractExercisePromptOnly(lesson.exercisesJson, opts.exerciseId, locale);
    if (exLine) lines.push(exLine);
  }

  lines.push(
    "Pedagogy rule: Reference concepts from this lesson; do NOT give away the final answer directly before the learner tries.",
  );
  return lines.join("\n");
}
