import { describe, expect, it } from "vitest";
import { gradeExplanation } from "@eduforge/shared";
import { electricalEngineeringContent } from "./index.js";
import {
  GENERIC_EXPLAIN_PROMPT_EN,
  GENERIC_EXPLAIN_PROMPT_UK,
  cleanStem,
  enrichExplain,
  labelFragment,
  lessonExplainPrompt,
} from "./explain-ideas.js";
import type { Exercise } from "../types.js";

type Explain = Extract<Exercise, { type: "explain" }>;

const lessons = electricalEngineeringContent.units.flatMap((unit) => unit.lessons);
const explains = lessons.flatMap((lesson) =>
  lesson.exercises
    .filter((exercise): exercise is Explain => exercise.type === "explain")
    .map((exercise) => ({ lesson, exercise })),
);

const norm = (text: string) => text.toLowerCase().replace(/\s+/g, " ").trim();
const GENERIC_LABEL = /окрема ознака пояснення|separate point in the explanation/i;
const cyrillic = /[А-Яа-яІіЇїЄєҐґ]/u;

describe("electrical engineering explain quality", () => {
  it("covers all 300 explain exercises", () => {
    expect(explains.length).toBe(300);
  });

  it("has no generic placeholder prompt and no duplicate prompt within the course", () => {
    const uk = new Map<string, string[]>();
    const en = new Map<string, string[]>();
    for (const { exercise } of explains) {
      expect(exercise.promptUk.trim(), exercise.id).not.toBe(GENERIC_EXPLAIN_PROMPT_UK);
      expect((exercise.promptEn ?? "").trim(), exercise.id).not.toBe(GENERIC_EXPLAIN_PROMPT_EN);
      uk.set(norm(exercise.promptUk), [...(uk.get(norm(exercise.promptUk)) ?? []), exercise.id]);
      const key = norm(exercise.promptEn ?? "");
      en.set(key, [...(en.get(key) ?? []), exercise.id]);
    }
    expect([...uk.values()].filter((ids) => ids.length > 1)).toEqual([]);
    expect([...en.values()].filter((ids) => ids.length > 1)).toEqual([]);
  });

  it("ties every generated prompt to its own lesson title and concept question", () => {
    let generated = 0;
    for (const { lesson, exercise } of explains) {
      if (!exercise.promptUk.startsWith("Поясніть своїми словами тему «")) continue;
      generated += 1;
      const expected = lessonExplainPrompt(lesson);
      expect(exercise.promptUk, exercise.id).toBe(expected?.promptUk);
      expect(exercise.promptEn, exercise.id).toBe(expected?.promptEn);
      expect(exercise.promptUk, exercise.id).toContain(`«${lesson.titleUk}»`);
    }
    expect(generated).toBe(255);
  });

  it("keeps UK and EN prompts and rubric labels localized", () => {
    for (const { exercise } of explains) {
      expect(exercise.promptEn, exercise.id).toBeTruthy();
      expect(cyrillic.test(exercise.promptEn ?? ""), exercise.id).toBe(false);
      for (const idea of exercise.keyIdeas) {
        expect(idea.labelEn, exercise.id).toBeTruthy();
        expect(cyrillic.test(idea.labelEn ?? ""), `${exercise.id}: ${idea.labelEn}`).toBe(false);
      }
    }
  });

  it("replaces the generic rubric point with a labelled lesson point", () => {
    let labelled = 0;
    for (const { exercise } of explains) {
      expect(exercise.keyIdeas.length, exercise.id).toBeGreaterThanOrEqual(2);
      for (const idea of exercise.keyIdeas) {
        expect(GENERIC_LABEL.test(`${idea.labelUk} ${idea.labelEn ?? ""}`), exercise.id).toBe(false);
      }
      if (exercise.keyIdeas.some((idea) => /^(характерна помилка|межа моделі|обґрунтування з розбору): /u.test(idea.labelUk))) {
        labelled += 1;
      }
    }
    expect(labelled).toBe(295);
  });

  it("has no stems or labels with glued sentence punctuation", () => {
    for (const { exercise } of explains) {
      for (const idea of exercise.keyIdeas) {
        for (const stem of [...idea.anyOf, idea.labelUk]) {
          expect(cleanStem(stem), `${exercise.id}: ${stem}`).toBe(stem.trim());
        }
      }
    }
  });

  it("grades sample answers as correct and keyword stuffing as wrong", () => {
    for (const { exercise } of explains) {
      const rubric = {
        keyIdeas: exercise.keyIdeas,
        minWords: exercise.minWords,
        passRatio: exercise.passRatio,
        sampleAnswers: [exercise.sampleAnswerUk ?? "", exercise.sampleAnswerEn ?? ""],
      };
      expect(gradeExplanation(exercise.sampleAnswerUk ?? "", rubric).correct, exercise.id).toBe(true);
      expect(gradeExplanation(exercise.sampleAnswerEn ?? "", rubric).correct, exercise.id).toBe(true);
      const stuffed = exercise.keyIdeas.flatMap((idea) => idea.anyOf).join(" ");
      expect(gradeExplanation(`${stuffed} `.repeat(12), rubric).correct, exercise.id).toBe(false);
      expect(gradeExplanation("", rubric).correct, exercise.id).toBe(false);
    }
  });

  it("is idempotent: enriching an already enriched exercise changes nothing", () => {
    for (const { lesson, exercise } of explains) {
      expect(enrichExplain(exercise, lesson), exercise.id).toEqual(exercise);
    }
  });
});

describe("explain enrichment helpers", () => {
  it("strips glued sentence punctuation but keeps abbreviations and code tokens", () => {
    expect(cleanStem("themselves.")).toBe("themselves");
    expect(cleanStem("опором.")).toBe("опором");
    expect(cleanStem("e.p.")).toBe("e.p.");
    expect(cleanStem("import.meta.url")).toBe("import.meta.url");
    expect(cleanStem("short-circuit.")).toBe("short-circuit");
  });

  it("shortens long label fragments on a word boundary", () => {
    const long = `${"слово ".repeat(40)}кінець.`;
    const fragment = labelFragment(long, 40);
    expect(fragment.length).toBeLessThanOrEqual(41);
    expect(fragment.endsWith("…")).toBe(true);
    expect(labelFragment("короткий текст.")).toBe("короткий текст");
  });

  it("builds a lesson-specific prompt and leaves authored prompts alone", () => {
    const lesson = lessons.find((item) => item.slug === "ee-25-l1")!;
    const prompt = lessonExplainPrompt(lesson);
    expect(prompt?.promptUk).toContain("Що фіксує модель постійного спаду");
    expect(prompt?.promptEn).toContain("What the constant-drop model fixes");
    const authored = lessons
      .find((item) => item.slug === "ee-01-l1")!
      .exercises.find((exercise): exercise is Explain => exercise.type === "explain")!;
    const generic: Explain = {
      ...authored,
      promptUk: GENERIC_EXPLAIN_PROMPT_UK,
      promptEn: GENERIC_EXPLAIN_PROMPT_EN,
    };
    const enriched = enrichExplain(generic, lessons.find((item) => item.slug === "ee-01-l1")!) as Explain;
    expect(enriched.promptUk).not.toBe(GENERIC_EXPLAIN_PROMPT_UK);
    expect(enrichExplain(authored) as Explain).toEqual(authored);
  });
});
