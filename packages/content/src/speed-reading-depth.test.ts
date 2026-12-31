import { describe, expect, it } from "vitest";
import { exerciseSchema } from "@eduforge/shared";
import { speedReadingContent } from "./index.js";

const PASSIVE_TYPES = new Set(["concept", "rsvp", "video"]);

describe("speed_reading course depth quality gate", () => {
  it("has at least one exam per unit, each with >= 4 assessment exercises", () => {
    for (const unit of speedReadingContent.units) {
      const exams = unit.lessons.filter((l) => l.isExam);
      expect(exams.length, "unit " + unit.slug + " must have at least 1 exam").toBeGreaterThanOrEqual(1);
      for (const exam of exams) {
        const assessments = exam.exercises.filter((e) => !PASSIVE_TYPES.has(e.type)).length;
        expect(assessments, "exam " + exam.slug + " must have >= 4 assessments").toBeGreaterThanOrEqual(4);
      }
    }
  });

  it("gives every regular lesson a concept card and >= 3 assessment exercises", () => {
    for (const unit of speedReadingContent.units) {
      for (const lesson of unit.lessons.filter((l) => !l.isExam)) {
        const concept = lesson.exercises.find((e) => e.type === "concept");
        expect(concept, "lesson " + lesson.slug + " must have a concept card").toBeTruthy();
        if (concept && concept.type === "concept") {
          expect(concept.bodyUk.trim().length).toBeGreaterThan(20);
          expect(concept.bodyEn?.trim().length ?? 0).toBeGreaterThan(20);
        }
        const assessments = lesson.exercises.filter((e) => !PASSIVE_TYPES.has(e.type)).length;
        expect(assessments, "lesson " + lesson.slug + " must have >= 3 assessments").toBeGreaterThanOrEqual(3);
      }
    }
  });

  it("provides UK and EN explanations on every exercise and passes shared exerciseSchema", () => {
    const types = new Set<string>();
    for (const unit of speedReadingContent.units) {
      for (const lesson of unit.lessons) {
        for (const ex of lesson.exercises) {
          types.add(ex.type);
          expect(ex.explanationUk?.trim().length ?? 0, ex.id + " missing explanationUk").toBeGreaterThan(10);
          expect(ex.explanationEn?.trim().length ?? 0, ex.id + " missing explanationEn").toBeGreaterThan(10);
          const parsed = exerciseSchema.safeParse(ex);
          expect(parsed.success, ex.id + " schema error").toBe(true);
        }
      }
    }
    expect(types.has("concept")).toBe(true);
    expect(types.has("rsvp")).toBe(true);
    expect(types.has("comprehension")).toBe(true);
    expect(types.has("mcq")).toBe(true);
    expect(types.has("match")).toBe(true);
    expect(types.has("explain")).toBe(true);
  });
});
