import type { CourseContent, Exercise, LessonContent } from "./types.js";

/**
 * Course content QA metrics (see instructions/content-qa.md).
 *
 * Hard rules must be zero for every course.
 * Ratchet rules may be non-zero today (other work is improving them); they fail only
 * when a course gets worse than the recorded baseline in content-qa-baseline.json.
 */

export const HARD_RULES = ["duplicateExplainPrompts", "genericRubricPoints", "truncatedKeyIdeas"] as const;
/**
 * Reported per course but not enforced: deepening work legitimately reuses exercises in unit exams
 * and repeated drills (typing, speed_reading, logic), so a ratchet here would break parallel work.
 */
export const INFO_RULES = ["exactDuplicateExercises"] as const;
export const RATCHET_RULES = [
  "lessonsWithoutConcept",
  "lessonsWithFewExercises",
  "unitsWithoutExam",
] as const;

export type HardRule = (typeof HARD_RULES)[number];
export type RatchetRule = (typeof RATCHET_RULES)[number];
export type InfoRule = (typeof INFO_RULES)[number];
export type QaRule = HardRule | RatchetRule | InfoRule;

export type CourseQaMetrics = Record<QaRule, number>;

export type CourseQaReport = {
  course: string;
  metrics: CourseQaMetrics;
  details: Record<QaRule, string[]>;
};

export type QaBaseline = {
  version: 1;
  description?: string;
  courses: Record<string, Partial<Record<RatchetRule, number>>>;
};

/** Passive cards that teach but are not assessed. Same set as scripts/course-depth-audit.mjs. */
const PASSIVE_TYPES = new Set(["concept", "rsvp", "video"]);
/** Theory cards: a concept card, a video lesson, or a reading passage. */
const THEORY_TYPES = new Set(["concept", "video", "rsvp"]);

export const MIN_ASSESSED_EXERCISES_PER_LESSON = 3;

const GENERIC_RUBRIC_LABELS = [
  "окрема ознака пояснення",
  "a separate point in the explanation",
  "ключова ідея",
  "key idea",
];

type ExplainExercise = Extract<Exercise, { type: "explain" }>;

function isExplain(exercise: Exercise): exercise is ExplainExercise {
  return exercise.type === "explain";
}

export function normalizePrompt(text: string | undefined): string {
  return String(text ?? "")
    .toLowerCase()
    .replace(/[’`ʼ]/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

/** A stem or label that ends with sentence punctuation glued to a word, e.g. "themselves.". */
export function isTruncatedIdea(raw: string | undefined): boolean {
  const text = String(raw ?? "").trim();
  if (!text) return false;
  if (/^(\p{L}\.){2,}$/u.test(text)) return false; // abbreviations such as "e.p."
  return /\p{L}[.,;:]$/u.test(text);
}

function isGenericRubricLabel(label: string | undefined): boolean {
  const text = normalizePrompt(label);
  return GENERIC_RUBRIC_LABELS.includes(text);
}

function stableStringify(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(",")}]`;
  if (value && typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>)
      .filter(([, v]) => v !== undefined)
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
    return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${stableStringify(v)}`).join(",")}}`;
  }
  return JSON.stringify(value) ?? "null";
}

function exerciseFingerprint(exercise: Exercise): string {
  const { id: _id, ...rest } = exercise as Exercise & { id: string };
  void _id;
  return stableStringify(rest);
}

function assessedCount(lesson: LessonContent): number {
  return lesson.exercises.filter((exercise) => !PASSIVE_TYPES.has(exercise.type)).length;
}

export function auditCourseContent(course: CourseContent): CourseQaReport {
  const details: Record<QaRule, string[]> = {
    duplicateExplainPrompts: [],
    genericRubricPoints: [],
    truncatedKeyIdeas: [],
    exactDuplicateExercises: [],
    lessonsWithoutConcept: [],
    lessonsWithFewExercises: [],
    unitsWithoutExam: [],
  };

  const explainByPrompt = new Map<string, string[]>();
  const byFingerprint = new Map<string, string[]>();

  for (const unit of course.units) {
    if (!unit.lessons.some((lesson) => lesson.isExam)) details.unitsWithoutExam.push(unit.slug);

    for (const lesson of unit.lessons) {
      const loc = `${unit.slug}/${lesson.slug}`;
      if (!lesson.isExam) {
        if (!lesson.exercises.some((exercise) => THEORY_TYPES.has(exercise.type))) {
          details.lessonsWithoutConcept.push(loc);
        }
        const assessed = assessedCount(lesson);
        if (assessed < MIN_ASSESSED_EXERCISES_PER_LESSON) {
          details.lessonsWithFewExercises.push(`${loc}:${assessed}`);
        }
      }

      for (const exercise of lesson.exercises) {
        const id = `${lesson.slug}/${exercise.id}`;
        const fingerprint = exerciseFingerprint(exercise);
        byFingerprint.set(fingerprint, [...(byFingerprint.get(fingerprint) ?? []), `${id}:${exercise.type}`]);

        if (!isExplain(exercise)) continue;
        for (const prompt of [exercise.promptUk, exercise.promptEn]) {
          const key = normalizePrompt(prompt);
          if (!key) continue;
          const ids = explainByPrompt.get(key) ?? [];
          if (!ids.includes(id)) ids.push(id);
          explainByPrompt.set(key, ids);
        }
        if (
          exercise.keyIdeas.some(
            (idea) => isGenericRubricLabel(idea.labelUk) || isGenericRubricLabel(idea.labelEn),
          )
        ) {
          details.genericRubricPoints.push(id);
        }
        if (
          exercise.keyIdeas.some(
            (idea) =>
              isTruncatedIdea(idea.labelUk) ||
              isTruncatedIdea(idea.labelEn) ||
              idea.anyOf.some((stem) => isTruncatedIdea(stem)),
          )
        ) {
          details.truncatedKeyIdeas.push(id);
        }
      }
    }
  }

  const duplicated = new Set<string>();
  for (const ids of explainByPrompt.values()) {
    if (ids.length > 1) for (const id of ids) duplicated.add(id);
  }
  details.duplicateExplainPrompts = [...duplicated].sort();

  for (const ids of byFingerprint.values()) {
    if (ids.length > 1) details.exactDuplicateExercises.push(ids.join(" = "));
  }

  const metrics = Object.fromEntries(
    (Object.keys(details) as QaRule[]).map((rule) => [rule, details[rule].length]),
  ) as CourseQaMetrics;
  // Exact duplicates are counted as groups, which is stable when a copy is added to an existing group.
  return { course: course.slug, metrics, details };
}

export type QaViolation = {
  course: string;
  rule: QaRule;
  kind: "hard" | "ratchet" | "improved";
  actual: number;
  baseline?: number;
  examples: string[];
};

export function evaluateContentQa(
  courses: readonly CourseContent[],
  baseline: QaBaseline,
): { reports: CourseQaReport[]; violations: QaViolation[]; improvements: QaViolation[] } {
  const reports = courses.map(auditCourseContent);
  const violations: QaViolation[] = [];
  const improvements: QaViolation[] = [];
  for (const report of reports) {
    for (const rule of HARD_RULES) {
      const actual = report.metrics[rule];
      if (actual > 0) {
        violations.push({ course: report.course, rule, kind: "hard", actual, examples: report.details[rule].slice(0, 5) });
      }
    }
    const recorded = baseline.courses[report.course];
    for (const rule of RATCHET_RULES) {
      const actual = report.metrics[rule];
      const base = recorded?.[rule];
      if (base === undefined) {
        // A course without a baseline must be clean, or be added to the baseline explicitly.
        if (actual > 0) {
          violations.push({ course: report.course, rule, kind: "ratchet", actual, examples: report.details[rule].slice(0, 5) });
        }
        continue;
      }
      if (actual > base) {
        violations.push({
          course: report.course,
          rule,
          kind: "ratchet",
          actual,
          baseline: base,
          examples: report.details[rule].slice(0, 5),
        });
      } else if (actual < base) {
        improvements.push({ course: report.course, rule, kind: "improved", actual, baseline: base, examples: [] });
      }
    }
  }
  return { reports, violations, improvements };
}

export function baselineFromReports(reports: readonly CourseQaReport[]): QaBaseline {
  const courses: QaBaseline["courses"] = {};
  for (const report of [...reports].sort((a, b) => a.course.localeCompare(b.course))) {
    courses[report.course] = Object.fromEntries(RATCHET_RULES.map((rule) => [rule, report.metrics[rule]]));
  }
  return {
    version: 1,
    description:
      "Per-course baseline for ratchet content QA rules. A course fails only if a count grows. Lower a count here after improving content; never raise it. See instructions/content-qa.md.",
    courses,
  };
}

export function formatViolations(violations: readonly QaViolation[]): string {
  return violations
    .map(
      (v) =>
        `${v.course}: ${v.rule} = ${v.actual}${v.baseline !== undefined ? ` (baseline ${v.baseline})` : v.kind === "hard" ? "" : " (no baseline)"}${v.examples.length ? ` — e.g. ${v.examples.join("; ")}` : ""}`,
    )
    .join("\n");
}
