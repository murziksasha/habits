import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ALL_COURSE_CONTENTS } from "./index.js";
import {
  RATCHET_RULES,
  auditCourseContent,
  evaluateContentQa,
  formatViolations,
  isTruncatedIdea,
  type QaBaseline,
} from "./content-qa.js";
import type { CourseContent } from "./types.js";

const baseline = JSON.parse(
  readFileSync(new URL("./content-qa-baseline.json", import.meta.url), "utf8"),
) as QaBaseline;

describe("course content QA gate", () => {
  it("passes hard rules and does not regress ratchet baselines", () => {
    const { violations } = evaluateContentQa(ALL_COURSE_CONTENTS, baseline);
    expect(formatViolations(violations)).toBe("");
  });

  it("records a baseline for every course and every ratchet rule", () => {
    for (const course of ALL_COURSE_CONTENTS) {
      const recorded = baseline.courses[course.slug];
      expect(recorded, course.slug).toBeDefined();
      for (const rule of RATCHET_RULES) expect(typeof recorded?.[rule], `${course.slug}.${rule}`).toBe("number");
    }
  });

  it("keeps electrical engineering explain exercises specific", () => {
    const ee = ALL_COURSE_CONTENTS.find((course) => course.slug === "electrical_engineering")!;
    const report = auditCourseContent(ee);
    expect(report.metrics.duplicateExplainPrompts).toBe(0);
    expect(report.metrics.genericRubricPoints).toBe(0);
    expect(report.metrics.truncatedKeyIdeas).toBe(0);
  });
});

function course(overrides: Partial<CourseContent> & { units: CourseContent["units"] }): CourseContent {
  return {
    slug: "fixture",
    titleUk: "Курс",
    titleEn: "Course",
    descriptionUk: "",
    descriptionEn: "",
    icon: "x",
    color: "#000",
    ...overrides,
  } as CourseContent;
}

const explain = (id: string, promptUk: string, labelUk = "струм", anyOf = ["струм"]) =>
  ({
    id,
    type: "explain",
    promptUk,
    promptEn: `Explain ${id}`,
    keyIdeas: [{ labelUk, labelEn: "current", anyOf }],
    sampleAnswerUk: "зразок",
    sampleAnswerEn: "sample",
  }) as CourseContent["units"][number]["lessons"][number]["exercises"][number];

const concept = (id: string) =>
  ({ id, type: "concept", promptUk: "Теорія", promptEn: "Theory", bodyUk: "Текст", bodyEn: "Text" }) as never;
const numeric = (id: string, promptUk = `Обчисліть ${id}`) =>
  ({ id, type: "numeric", promptUk, promptEn: `Compute ${id}`, target: 1 }) as never;

describe("content QA rules", () => {
  it("detects duplicate explain prompts within a course", () => {
    const report = auditCourseContent(
      course({
        units: [
          {
            slug: "u1",
            titleUk: "u",
            titleEn: "u",
            lessons: [
              { slug: "l1", titleUk: "a", titleEn: "a", difficulty: 1, baseXp: 1, exercises: [explain("e1", "Поясніть результат.")] },
              { slug: "l2", titleUk: "b", titleEn: "b", difficulty: 1, baseXp: 1, exercises: [explain("e2", "поясніть  результат.")] },
            ],
          },
        ],
      }),
    );
    expect(report.metrics.duplicateExplainPrompts).toBe(2);
  });

  it("detects generic rubric labels and truncated stems", () => {
    const report = auditCourseContent(
      course({
        units: [
          {
            slug: "u1",
            titleUk: "u",
            titleEn: "u",
            lessons: [
              {
                slug: "l1",
                titleUk: "a",
                titleEn: "a",
                difficulty: 1,
                baseXp: 1,
                exercises: [
                  explain("e1", "Питання один?", "окрема ознака пояснення"),
                  explain("e2", "Питання два?", "струм", ["themselves."]),
                ],
              },
            ],
          },
        ],
      }),
    );
    expect(report.metrics.genericRubricPoints).toBe(1);
    expect(report.metrics.truncatedKeyIdeas).toBe(1);
    expect(isTruncatedIdea("e.p.")).toBe(false);
    expect(isTruncatedIdea("виконана?")).toBe(false);
    expect(isTruncatedIdea("resistance.")).toBe(true);
  });

  it("counts exact duplicate exercises, lessons without theory, thin lessons and units without exams", () => {
    const dup = numeric("n1", "Однакове завдання");
    const dupCopy = { ...(dup as object), id: "n2" } as never;
    const report = auditCourseContent(
      course({
        units: [
          {
            slug: "u1",
            titleUk: "u",
            titleEn: "u",
            lessons: [
              { slug: "l1", titleUk: "a", titleEn: "a", difficulty: 1, baseXp: 1, exercises: [concept("c1"), dup, numeric("n3"), numeric("n4")] },
              { slug: "l2", titleUk: "b", titleEn: "b", difficulty: 1, baseXp: 1, exercises: [dupCopy] },
            ],
          },
        ],
      }),
    );
    expect(report.metrics.exactDuplicateExercises).toBe(1);
    expect(report.metrics.lessonsWithoutConcept).toBe(1);
    expect(report.metrics.lessonsWithFewExercises).toBe(1);
    expect(report.metrics.unitsWithoutExam).toBe(1);
  });

  it("fails a ratchet only when a course gets worse than its baseline", () => {
    const fixture = course({
      units: [
        {
          slug: "u1",
          titleUk: "u",
          titleEn: "u",
          lessons: [{ slug: "l1", titleUk: "a", titleEn: "a", difficulty: 1, baseXp: 1, exercises: [numeric("n1")] }],
        },
      ],
    });
    const base: QaBaseline = {
      version: 1,
      courses: {
        fixture: { exactDuplicateExercises: 0, lessonsWithoutConcept: 1, lessonsWithFewExercises: 1, unitsWithoutExam: 1 },
      },
    };
    expect(evaluateContentQa([fixture], base).violations).toEqual([]);
    const worse = evaluateContentQa([fixture], {
      version: 1,
      courses: { fixture: { ...base.courses.fixture, lessonsWithoutConcept: 0 } },
    });
    expect(worse.violations.map((v) => v.rule)).toEqual(["lessonsWithoutConcept"]);
    const improved = evaluateContentQa([fixture], {
      version: 1,
      courses: { fixture: { ...base.courses.fixture, lessonsWithoutConcept: 3 } },
    });
    expect(improved.violations).toEqual([]);
    expect(improved.improvements.map((v) => v.rule)).toEqual(["lessonsWithoutConcept"]);
  });

  it("requires a new course without a baseline to be clean on ratchet rules", () => {
    const fixture = course({
      units: [
        {
          slug: "u1",
          titleUk: "u",
          titleEn: "u",
          lessons: [{ slug: "l1", titleUk: "a", titleEn: "a", difficulty: 1, baseXp: 1, exercises: [numeric("n1")] }],
        },
      ],
    });
    const result = evaluateContentQa([fixture], { version: 1, courses: {} });
    expect(result.violations.map((v) => v.rule).sort()).toEqual(
      ["lessonsWithoutConcept", "lessonsWithFewExercises", "unitsWithoutExam"].sort(),
    );
  });
});
