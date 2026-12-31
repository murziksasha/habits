import { normalizeExplainText } from "@eduforge/shared";
import type { Exercise, LessonContent } from "../types.js";

type ExplainExercise = Extract<Exercise, { type: "explain" }>;
type KeyIdea = ExplainExercise["keyIdeas"][number];

/** Lesson fields the explain prompt and rubric are derived from. */
export type ExplainLessonContext = Pick<LessonContent, "titleUk" | "titleEn"> & {
  exercises: readonly Exercise[];
};

/** Placeholder prompt written by ee-emit.mjs when a lesson record has no own explain question. */
export const GENERIC_EXPLAIN_PROMPT_UK = "Поясніть своїми словами, як отримано результат і де межа моделі.";
export const GENERIC_EXPLAIN_PROMPT_EN =
  "Explain in your own words how the result was obtained and where the model stops.";

const GENERIC_RUBRIC_LABELS = new Set(["окрема ознака пояснення", "a separate point in the explanation"]);

const UK_STOP = new Set(
  "і й та або але це не на в у з із зі до що як для від при по за про є має мають його її їх той те вже уже лише тільки поки коли якщо без після перед між через тому тож саме слово урок уроку модель моделі цього цій ця цей ці яка який яке які щоб бо ні так дуже може можна треба потрібно тут там ще всі весь вся все вона він вони було була були буде будуть немає нема ніж також інше інший інша один одна одне помилка помилку помилки помилці межа межі типова вважати думати називати сказати порахувати отримати записати написати будь-якому будь-який будь-яка будь-яке ніби наче хоча завжди ніколи кожен кожна приклад прикладі відповідь результат".split(
    " ",
  ),
);

const EN_STOP = new Set(
  "the and that this with from into when where which while their there these those about after before because would could should still only also than then them they have has been being were was are not for but its over under such same each both does did done will your you our out all any one two what how why who just like some more most very another between during through until again already without within across model lesson word names mistake error worked here limit common thinking calling always never every instead rather merely simply though although since whose answer result example".split(
    " ",
  ),
);

const BOILERPLATE = /саме слово|the word |names the model|фіксує модель/i;

function sentences(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((part) => part.trim())
    .filter((part) => part.length > 0 && !BOILERPLATE.test(part));
}

/** Removes sentence punctuation glued to a stem ("themselves."), keeping "e.p." and "import.meta.url". */
export function cleanStem(raw: string): string {
  const trimmed = raw.trim();
  if (/^(\p{L}\.){2,}$/u.test(trimmed)) return trimmed;
  return trimmed.replace(/[.,;:!?]+$/u, "").trim();
}

function isTruncated(raw: string): boolean {
  return cleanStem(raw) !== raw.trim();
}

function overlaps(token: string, stems: string[]): boolean {
  return stems.some((stem) => stem.length > 0 && (token.includes(stem) || stem.includes(token)));
}

function tokensOf(text: string): string[] {
  return normalizeExplainText(text)
    .split(" ")
    .map((token) => cleanStem(token))
    .filter(Boolean);
}

function candidates(text: string, stop: Set<string>, stems: string[]): string[] {
  const out: string[] = [];
  for (const sentence of sentences(text)) {
    for (const token of tokensOf(sentence)) {
      if (token.length < 5 || stop.has(token) || overlaps(token, stems) || /^\d/.test(token)) continue;
      if (!out.includes(token)) out.push(token);
    }
  }
  return out.sort((a, b) => b.length - a.length);
}

function containsStem(text: string, stem: string): boolean {
  const needle = normalizeExplainText(stem);
  return needle.length > 0 && normalizeExplainText(text).includes(needle);
}

function section(body: string, start: RegExp, end: RegExp): string {
  const match = body.match(start);
  if (!match || match.index === undefined) return "";
  const rest = body.slice(match.index + match[0].length);
  const endIndex = rest.search(end);
  return (endIndex < 0 ? rest : rest.slice(0, endIndex)).trim();
}

function conceptOf(lesson: ExplainLessonContext | undefined): Extract<Exercise, { type: "concept" }> | undefined {
  return lesson?.exercises.find(
    (exercise): exercise is Extract<Exercise, { type: "concept" }> => exercise.type === "concept",
  );
}

function mistakeSection(body: string, lang: "uk" | "en"): string {
  const text =
    lang === "uk"
      ? section(body, /(?:Типова помилка|Помилка)\s*[:—-]?\s*/u, /\s*Межа/u)
      : section(body, /(?:A common mistake|Common mistake|Mistake)\s*(?:is|:)?\s*/u, /\s*Limit/u);
  return text
    .replace(/^(?:Помилка|Типова помилка)\s*[—:-]\s*/iu, "")
    .replace(/^(?:The mistake is to|A common mistake is to|The mistake is|Mistake:)\s*/iu, "")
    .trim();
}

function limitSection(body: string, lang: "uk" | "en"): string {
  return lang === "uk" ? section(body, /Межа(?: моделі)?:\s*/u, /$^/u) : section(body, /Limit:\s*/u, /$^/u);
}

function lowerFirst(text: string): string {
  const first = text.charAt(0);
  const second = text.charAt(1);
  // Keep acronyms and symbols ("RC-ланка", "SPICE") capitalised.
  if (second && second === second.toUpperCase() && second !== second.toLowerCase()) return text;
  return first.toLowerCase() + text.slice(1);
}

function stripQuestionMark(text: string): string {
  return text.trim().replace(/[?？]+$/u, "").trim();
}

/**
 * Lesson-specific explain prompt built from the lesson title and the question of its concept card.
 * UK and EN follow the same structure.
 */
export function lessonExplainPrompt(lesson: ExplainLessonContext): { promptUk: string; promptEn: string } | null {
  const concept = conceptOf(lesson);
  const questionUk = stripQuestionMark(concept?.promptUk ?? "");
  const questionEn = stripQuestionMark(concept?.promptEn ?? "");
  if (!questionUk || !questionEn || !lesson.titleUk || !lesson.titleEn) return null;
  return {
    promptUk: `Поясніть своїми словами тему «${lesson.titleUk}»: ${lowerFirst(questionUk)}? Назвіть характерну помилку та межу моделі цього уроку.`,
    promptEn: `Explain the topic “${lesson.titleEn}” in your own words: ${lowerFirst(questionEn)}? Name the characteristic mistake and the model limit of this lesson.`,
  };
}

function distinctiveToken(text: string, stop: Set<string>, stems: string[]): string | null {
  const lines = sentences(text);
  const pools = lines.length ? [lines[lines.length - 1]!, ...lines.slice(0, -1).reverse()] : [text];
  for (const pool of pools) {
    let best: string | null = null;
    for (const token of tokensOf(pool)) {
      if (token.length < 5 || stop.has(token) || overlaps(token, stems) || /^\d/.test(token)) continue;
      if (!best || token.length > best.length) best = token;
    }
    if (best) return best;
  }
  return null;
}

/** A second idea drawn from the sample's own check or mistake, not from the keyword. */
export function secondExplainIdea(
  sampleUk: string,
  sampleEn: string,
  firstAnyOf: string[],
): { labelUk: string; labelEn: string; anyOf: string[] } | null {
  const stems = firstAnyOf.flatMap((raw) => tokensOf(raw));
  const uk = distinctiveToken(sampleUk, UK_STOP, stems);
  const en = distinctiveToken(sampleEn, EN_STOP, stems);
  const anyOf = [...new Set([uk, en].filter((token): token is string => Boolean(token)))];
  if (anyOf.length === 0) return null;
  return {
    labelUk: "окрема ознака пояснення",
    labelEn: "a separate point in the explanation",
    anyOf,
  };
}

type IdeaSource = "mistake" | "limit" | "sample";

const SOURCE_LABELS: Record<IdeaSource, { uk: string; en: string }> = {
  mistake: { uk: "характерна помилка", en: "characteristic mistake" },
  limit: { uk: "межа моделі", en: "model limit" },
  sample: { uk: "обґрунтування з розбору", en: "reasoning from the worked answer" },
};

const LABEL_MAX = 110;

/** Shortens a section to a readable label fragment, cutting on a word boundary. */
export function labelFragment(text: string, max = LABEL_MAX): string {
  const flat = text
    .replace(/\$([^$]*)\$/g, "$1")
    .replace(/\\mathrm\{([^}]*)\}/g, "$1")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/[.;:]+$/u, "");
  if (flat.length <= max) return flat;
  const cut = flat.slice(0, max);
  const space = cut.lastIndexOf(" ");
  return `${(space > max / 2 ? cut.slice(0, space) : cut).replace(/[,;:—-]+$/u, "")}…`;
}

function pickStem(source: string, sample: string, stop: Set<string>, stems: string[]): string | null {
  return candidates(source, stop, stems).find((token) => containsStem(sample, token)) ?? null;
}

function makeLabel(source: IdeaSource, fragment: string, lang: "uk" | "en", token: string | null): string {
  const base = SOURCE_LABELS[source][lang];
  const detail = fragment || token || "";
  if (!detail) return base;
  return lang === "uk" ? `${base}: «${detail}»` : `${base}: “${detail}”`;
}

/**
 * Replaces the generic second rubric point with a meaningful one.
 * Preference: a term from the lesson's characteristic mistake, then from its model limit,
 * otherwise a term from the sample explanation. Every stem occurs in the matching sample
 * answer, so the sample still passes its own rubric. Labels quote the lesson text (UK/EN).
 */
function meaningfulSecondIdea(
  exercise: ExplainExercise,
  lesson: ExplainLessonContext | undefined,
  first: KeyIdea,
  previous: KeyIdea | undefined,
): KeyIdea | null {
  const stems = first.anyOf.flatMap((raw) => tokensOf(raw));
  const sampleUk = exercise.sampleAnswerUk ?? "";
  const sampleEn = exercise.sampleAnswerEn ?? "";
  const concept = conceptOf(lesson);
  const bodyUk = concept?.bodyUk ?? "";
  const bodyEn = concept?.bodyEn ?? "";

  const previousStems = (previous?.anyOf ?? []).map(cleanStem).filter(Boolean);
  const previousUk = previousStems.find((token) => /[а-яіїєґ]/iu.test(token) && containsStem(sampleUk, token)) ?? null;
  const previousEn =
    previousStems.find(
      (token) => /[a-z]/i.test(token) && !/[а-яіїєґ]/iu.test(token) && containsStem(sampleEn, token),
    ) ?? null;

  const sources: { source: IdeaSource; uk: string; en: string }[] = [
    { source: "mistake", uk: mistakeSection(bodyUk, "uk"), en: mistakeSection(bodyEn, "en") },
    { source: "limit", uk: limitSection(bodyUk, "uk"), en: limitSection(bodyEn, "en") },
  ];

  for (const entry of sources) {
    if (!entry.uk && !entry.en) continue;
    const uk = pickStem(entry.uk, sampleUk, UK_STOP, stems);
    const en = pickStem(entry.en, sampleEn, EN_STOP, stems);
    if (!uk && !en) continue;
    const anyOf = [...new Set([uk ?? previousUk, en ?? previousEn].filter((token): token is string => Boolean(token)))];
    if (anyOf.length === 0) continue;
    return {
      labelUk: makeLabel(entry.source, labelFragment(entry.uk), "uk", uk),
      labelEn: makeLabel(entry.source, labelFragment(entry.en), "en", en),
      anyOf,
    };
  }

  const fallbackUk = previousUk ?? distinctiveToken(sampleUk, UK_STOP, stems);
  const fallbackEn = previousEn ?? distinctiveToken(sampleEn, EN_STOP, stems);
  const anyOf = [...new Set([fallbackUk, fallbackEn].filter((token): token is string => Boolean(token)))];
  if (anyOf.length === 0) return null;
  const reasoningUk = sentences(sampleUk).filter((part) => !/^помилка/iu.test(part))[0] ?? "";
  const reasoningEn = sentences(sampleEn).filter((part) => !/^the mistake/iu.test(part))[0] ?? "";
  return {
    labelUk: makeLabel("sample", labelFragment(reasoningUk), "uk", fallbackUk),
    labelEn: makeLabel("sample", labelFragment(reasoningEn), "en", fallbackEn),
    anyOf,
  };
}

function cleanIdea(idea: KeyIdea): KeyIdea {
  const anyOf = [...new Set(idea.anyOf.map(cleanStem).filter(Boolean))];
  return {
    ...idea,
    labelUk: isTruncated(idea.labelUk) ? cleanStem(idea.labelUk) : idea.labelUk,
    ...(idea.labelEn !== undefined ? { labelEn: isTruncated(idea.labelEn) ? cleanStem(idea.labelEn) : idea.labelEn } : {}),
    anyOf: anyOf.length ? anyOf : idea.anyOf,
  };
}

function isGenericLabel(idea: KeyIdea): boolean {
  return GENERIC_RUBRIC_LABELS.has(idea.labelUk.trim()) || GENERIC_RUBRIC_LABELS.has((idea.labelEn ?? "").trim());
}

/**
 * Enriches an electrical-engineering explain exercise:
 * - replaces the generic placeholder prompt with a lesson-specific one (when the lesson is given);
 * - guarantees a second key idea;
 * - replaces the generic "окрема ознака пояснення" rubric point with a labelled lesson point;
 * - strips sentence punctuation glued to stems.
 * The number of key ideas and passRatio are unchanged for exercises that already had two ideas,
 * so gradeExplanation keeps the same threshold.
 */
export function enrichExplain(exercise: ExplainExercise, lesson?: ExplainLessonContext): Exercise {
  let next: ExplainExercise = exercise;

  if (
    lesson &&
    (exercise.promptUk.trim() === GENERIC_EXPLAIN_PROMPT_UK ||
      (exercise.promptEn ?? "").trim() === GENERIC_EXPLAIN_PROMPT_EN)
  ) {
    const prompt = lessonExplainPrompt(lesson);
    if (prompt) next = { ...next, promptUk: prompt.promptUk, promptEn: prompt.promptEn };
  }

  let ideas = next.keyIdeas.map(cleanIdea);
  const first = ideas[0];
  if (!first) return { ...next, keyIdeas: ideas };

  if (ideas.length < 2) {
    const extra = secondExplainIdea(next.sampleAnswerUk ?? "", next.sampleAnswerEn ?? "", first.anyOf);
    if (!extra) return { ...next, keyIdeas: ideas };
    ideas = [first, extra];
    next = { ...next, passRatio: 1 };
  }

  const genericIndex = ideas.findIndex((idea, index) => index > 0 && isGenericLabel(idea));
  if (genericIndex > 0) {
    const replacement = meaningfulSecondIdea(next, lesson, first, ideas[genericIndex]);
    if (replacement) ideas = ideas.map((idea, index) => (index === genericIndex ? replacement : idea));
  }

  return { ...next, keyIdeas: ideas };
}
