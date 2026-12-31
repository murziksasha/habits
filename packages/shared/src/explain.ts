/**
 * "Explain in your own words" exercise (SPEC 92) — deterministic rubric grading.
 * Each key idea passes when any of its `anyOf` stems appears in the learner's text.
 * When sample answers are provided, a long enough restatement can also pass by
 * covering the worked numbers, or by reusing enough of one sample's technical words.
 * That credit does not copy the sample into the result. A synonym essay that shares
 * neither the numbers nor those words still fails. Keyword padding still fails.
 * The AI tutor can add qualitative feedback on top (POST /deep/explain-feedback),
 * but the pass/fail grade stays deterministic so client and server agree offline.
 */

export type ExplainKeyIdea = {
  labelUk: string;
  labelEn?: string;
  /** Lowercase stems / phrases in UK and/or EN */
  anyOf: string[];
};

export type ExplainGrade = {
  correct: boolean;
  partial: number;
  words: number;
  matched: string[];
  missing: string[];
  tooShort: boolean;
  /** True when numbers or shared technical words carried a pass the stems missed. */
  paraphrase: boolean;
};

const FACT_COVERAGE = 0.6;
const WORD_OVERLAP = 0.28;
const MIN_SHARED_TOKENS = 4;
const MIN_LONG_PROSE = 4;

const SUPERSCRIPT: Record<string, string> = {
  "⁰": "0",
  "¹": "1",
  "²": "2",
  "³": "3",
  "⁴": "4",
  "⁵": "5",
  "⁶": "6",
  "⁷": "7",
  "⁸": "8",
  "⁹": "9",
  "⁻": "-",
  "⁺": "+",
};

/** Whole-token cardinals. Lookups run after apostrophes are folded to '. */
const CARDINALS: Record<string, string> = {
  zero: "0",
  one: "1",
  two: "2",
  three: "3",
  four: "4",
  five: "5",
  six: "6",
  seven: "7",
  eight: "8",
  nine: "9",
  ten: "10",
  eleven: "11",
  twelve: "12",
  thirteen: "13",
  fourteen: "14",
  fifteen: "15",
  sixteen: "16",
  seventeen: "17",
  eighteen: "18",
  nineteen: "19",
  twenty: "20",
  thirty: "30",
  forty: "40",
  fifty: "50",
  sixty: "60",
  seventy: "70",
  eighty: "80",
  ninety: "90",
  hundred: "100",
  thousand: "1000",
  нуль: "0",
  один: "1",
  одна: "1",
  одне: "1",
  два: "2",
  дві: "2",
  три: "3",
  чотири: "4",
  "п'ять": "5",
  пять: "5",
  шість: "6",
  шесть: "6",
  сім: "7",
  семь: "7",
  вісім: "8",
  восемь: "8",
  "дев'ять": "9",
  девять: "9",
  десять: "10",
  одинадцять: "11",
  дванадцять: "12",
  тринадцять: "13",
  чотирнадцять: "14",
  "п'ятнадцять": "15",
  пятнадцять: "15",
  шістнадцять: "16",
  сімнадцять: "17",
  вісімнадцять: "18",
  "дев'ятнадцять": "19",
  девятнадцять: "19",
  двадцять: "20",
  тридцять: "30",
  сорок: "40",
  "п'ятдесят": "50",
  пятдесят: "50",
  шістдесят: "60",
  сімдесят: "70",
  вісімдесят: "80",
  "дев'яносто": "90",
  девяносто: "90",
  сто: "100",
  тисяча: "1000",
  тисячі: "1000",
};

const STOP = new Set(
  [
    "that", "this", "with", "from", "into", "when", "where", "which", "while", "their", "there",
    "these", "those", "about", "after", "before", "because", "would", "could", "should", "still",
    "only", "also", "than", "then", "them", "they", "have", "been", "being", "were", "your",
    "some", "more", "most", "very", "another", "between", "during", "through", "until", "again",
    "already", "without", "within", "across", "model", "lesson", "word", "names", "mistake",
    "error", "worked", "here", "limit", "each", "both", "does", "done", "will", "just", "like",
    "what", "same", "such", "over", "under", "into", "does", "into",
    "або", "але", "цього", "тільки", "поки", "коли", "якщо", "після", "перед", "між", "через",
    "тому", "тож", "саме", "слово", "урок", "уроку", "модель", "моделі", "який", "яка", "яке",
    "які", "щоб", "дуже", "може", "можна", "треба", "потрібно", "тут", "там", "всі", "весь",
    "вона", "вони", "було", "була", "були", "буде", "будуть", "немає", "нема", "ніж", "також",
    "інше", "інший", "інша", "один", "одна", "одне", "помилка", "помилку", "помилки", "помилці",
    "межа", "межі", "цьому", "цієї", "цього", "таку", "саму", "саме", "обидва", "дають", "дає",
  ].filter((word) => word.length >= 4),
);

export function normalizeExplainText(s: string): string {
  return String(s ?? "")
    .toLowerCase()
    .replace(/[’`ʼ]/g, "'")
    .replace(/[^\p{L}\p{N}'\s=>.()[\]{}_-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function countWords(s: string): number {
  const t = normalizeExplainText(s);
  return t ? t.split(" ").filter(Boolean).length : 0;
}

/** A token counts at most twice, so repeating one keyword cannot fill minWords. */
function cappedWordCount(tokens: string[]): number {
  const seen = new Map<string, number>();
  let count = 0;
  for (const token of tokens) {
    const used = seen.get(token) ?? 0;
    if (used >= 2) continue;
    seen.set(token, used + 1);
    count += 1;
  }
  return count;
}

function stemTokenSet(ideas: ExplainKeyIdea[]): Set<string> {
  const stems = new Set<string>();
  for (const idea of ideas) {
    for (const raw of idea.anyOf) {
      for (const part of normalizeExplainText(raw).split(" ")) {
        if (part) stems.add(part);
      }
    }
  }
  return stems;
}

function isNumericToken(token: string): boolean {
  return /^-?\d+(?:\.\d+)?(?:e[+-]?\d+)?$/i.test(token) || /^\p{N}+$/u.test(token);
}

function canonNumber(raw: string): string | null {
  const n = Number(raw);
  if (!Number.isFinite(n)) return null;
  const rounded = Math.round(n * 1e6) / 1e6;
  if (Object.is(rounded, -0)) return "0";
  return String(rounded);
}

function foldNumericText(text: string): string {
  const supers = text
    .toLowerCase()
    .replace(/[’`ʼ]/g, "'")
    .replace(/[−–—]/g, "-")
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]/g, (ch) => SUPERSCRIPT[ch] ?? ch)
    .replace(/(\d),(\d)/g, "$1.$2")
    .replace(/[·×∙⋅]/g, " ");
  return supers.replace(/\p{L}[\p{L}']*/gu, (word) => CARDINALS[word] ?? word);
}

/** Distinct worked numbers, including UK/EN cardinals and comma decimals. */
function numericFacts(text: string): Set<string> {
  const facts = new Set<string>();
  const folded = foldNumericText(text);
  for (const match of folded.matchAll(/(?<![\p{L}\d.])(-?\d+(?:\.\d+)?)(?:e([+-]?\d+))?/giu)) {
    const body = match[1];
    if (!body) continue;
    const whole = match[2] != null ? `${body}e${match[2]}` : body;
    const key = canonNumber(whole);
    if (key) facts.add(key);
    if (match[2] != null) {
      const sig = canonNumber(body);
      if (sig) facts.add(sig);
    }
  }
  return facts;
}

function contentTokenSet(text: string, stems: Set<string>): Set<string> {
  const set = new Set<string>();
  for (const token of normalizeExplainText(text).split(" ")) {
    if (!token || token.length < 4 || STOP.has(token) || stems.has(token) || isNumericToken(token)) continue;
    set.add(token);
  }
  return set;
}

function factCoverage(learner: Set<string>, sample: Set<string>): number {
  if (sample.size < 2) return 0;
  let covered = 0;
  for (const fact of sample) if (learner.has(fact)) covered += 1;
  if (covered < 2) return 0;
  return covered / sample.size;
}

function bestWordOverlap(learner: Set<string>, samples: string[], stems: Set<string>): { shared: number; ratio: number } {
  let shared = 0;
  let ratio = 0;
  for (const sample of samples) {
    const words = contentTokenSet(sample, stems);
    if (words.size === 0) continue;
    let hit = 0;
    for (const token of learner) if (words.has(token)) hit += 1;
    const next = hit / words.size;
    if (hit > shared) shared = hit;
    if (next > ratio) ratio = next;
  }
  return { shared, ratio };
}

function proseSupportsParaphrase(tokens: string[], stems: Set<string>, minOther: number): boolean {
  const prose = tokens.filter((token) => !stems.has(token) && !isNumericToken(token));
  const long = prose.filter((token) => token.length >= 4).length;
  return cappedWordCount(prose) >= minOther && long >= MIN_LONG_PROSE;
}

export function gradeExplanation(
  text: string,
  rubric: {
    keyIdeas: ExplainKeyIdea[];
    minWords?: number;
    passRatio?: number;
    /** Worked examples. Used only to recognize a restatement; never returned. */
    sampleAnswers?: string[];
  },
): ExplainGrade {
  const norm = normalizeExplainText(text);
  const rawTokens = norm ? norm.split(" ").filter(Boolean) : [];
  const words = cappedWordCount(rawTokens);
  const minWords = Math.max(0, rubric.minWords ?? 12);
  const passRatio = Math.min(1, Math.max(0.1, rubric.passRatio ?? 0.6));
  const ideas = rubric.keyIdeas ?? [];
  const matched: string[] = [];
  const missing: string[] = [];
  for (const idea of ideas) {
    const hit = idea.anyOf.some((n) => {
      const needle = normalizeExplainText(n);
      return needle.length > 0 && norm.includes(needle);
    });
    (hit ? matched : missing).push(idea.labelEn || idea.labelUk);
  }
  const stems = stemTokenSet(ideas);
  const otherWords = cappedWordCount(rawTokens.filter((token) => !stems.has(token)));
  const minOther = ideas.length ? Math.max(4, Math.ceil(minWords * 0.45)) : minWords;
  let ratio = ideas.length ? matched.length / ideas.length : words >= minWords ? 1 : 0;
  const keywordPadding = otherWords < minOther;
  const tooShort = words < minWords || keywordPadding;
  let paraphrase = false;
  const samples = (rubric.sampleAnswers ?? []).map((sample) => sample.trim()).filter(Boolean);
  if (!tooShort && ideas.length > 0 && samples.length > 0 && ratio + 1e-9 < passRatio && proseSupportsParaphrase(rawTokens, stems, minOther)) {
    const sampleText = samples.join("\n");
    const facts = factCoverage(numericFacts(text), numericFacts(sampleText));
    const overlap = bestWordOverlap(contentTokenSet(norm, stems), samples, stems);
    const strong = facts + 1e-9 >= FACT_COVERAGE || (overlap.shared >= MIN_SHARED_TOKENS && overlap.ratio + 1e-9 >= WORD_OVERLAP);
    if (strong) {
      paraphrase = true;
      ratio = 1;
      matched.length = 0;
      missing.length = 0;
      for (const idea of ideas) matched.push(idea.labelEn || idea.labelUk);
    }
  }
  const correct = !tooShort && ratio + 1e-9 >= passRatio;
  return {
    correct,
    partial: tooShort ? Math.min(ratio, words / Math.max(1, minWords)) : ratio,
    words,
    matched,
    missing,
    tooShort,
    paraphrase,
  };
}
