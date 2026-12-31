import { describe, expect, it } from "vitest";
import { exerciseSchema } from "@eduforge/shared";
import { logicContent } from "./index.js";

const PASSIVE_TYPES = new Set(["concept", "rsvp", "video"]);
const ARTIFACT_TYPES = new Set([
  "chess_puzzle", "typing", "comprehension", "code_project", "code_judge",
  "composite_artifact", "dataset_query", "incident_step", "numeric", "circuit_lab",
]);

function solveNumericSequence(nums: number[]): number | null {
  if (nums.length < 3) return null;
  const diffs = nums.slice(1).map((v, i) => v - nums[i]!);
  if (diffs.every((d) => d === diffs[0])) {
    return nums.at(-1)! + diffs[0]!;
  }
  if (nums.every((n) => n !== 0)) {
    const ratios = nums.slice(1).map((v, i) => v / nums[i]!);
    if (ratios.every((r) => Math.abs(r - ratios[0]!) < 1e-9)) {
      return nums.at(-1)! * ratios[0]!;
    }
  }
  if (diffs.length >= 2) {
    const diffs2 = diffs.slice(1).map((v, i) => v - diffs[i]!);
    if (diffs2.every((d) => d === diffs2[0])) {
      return nums.at(-1)! + diffs.at(-1)! + diffs2[0]!;
    }
  }
  if (nums.length >= 4 && nums.slice(2).every((v, i) => v === nums[i]! + nums[i + 1]!)) {
    return nums.at(-1)! + nums.at(-2)!;
  }
  return null;
}

describe("logic course depth and answer correctness gate", () => {
  it("has at least one exam per unit, each with >= 4 assessment exercises", () => {
    for (const unit of logicContent.units) {
      const exams = unit.lessons.filter((l) => l.isExam);
      expect(exams.length, "unit " + unit.slug + " must have at least 1 exam").toBeGreaterThanOrEqual(1);
      for (const exam of exams) {
        const assessments = exam.exercises.filter((e) => !PASSIVE_TYPES.has(e.type)).length;
        expect(assessments, "exam " + exam.slug + " must have >= 4 assessments").toBeGreaterThanOrEqual(4);
      }
    }
  });

  it("gives every regular lesson a concept card, >= 3 assessments, and >= 1 artifact per unit", () => {
    for (const unit of logicContent.units) {
      let unitHasArtifact = false;
      for (const lesson of unit.lessons.filter((l) => !l.isExam)) {
        const concept = lesson.exercises.find((e) => e.type === "concept");
        expect(concept, "lesson " + lesson.slug + " must have a concept card").toBeTruthy();
        if (concept && concept.type === "concept") {
          expect(concept.bodyUk.trim().length).toBeGreaterThan(20);
          expect(concept.bodyEn?.trim().length ?? 0).toBeGreaterThan(20);
        }
        const assessments = lesson.exercises.filter((e) => !PASSIVE_TYPES.has(e.type)).length;
        expect(assessments, "lesson " + lesson.slug + " must have >= 3 assessments").toBeGreaterThanOrEqual(3);
        if (lesson.exercises.some((e) => ARTIFACT_TYPES.has(e.type))) unitHasArtifact = true;
      }
      expect(unitHasArtifact, "unit " + unit.slug + " must have at least 1 artifact exercise").toBe(true);
    }
  });

  it("provides UK and EN explanations on every exercise, diverse types, and passes exerciseSchema", () => {
    const types = new Set<string>();
    for (const unit of logicContent.units) {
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
    expect(types.has("logic_puzzle")).toBe(true);
    expect(types.has("mcq")).toBe(true);
    expect(types.has("match")).toBe(true);
    expect(types.has("code_order")).toBe(true);
    expect(types.has("numeric")).toBe(true);
    expect(types.has("explain")).toBe(true);
  });

  it("validates mathematical correctness of numeric sequence puzzles and numeric targets", () => {
    let checkedSequences = 0;
    let checkedNumerics = 0;
    for (const unit of logicContent.units) {
      for (const lesson of unit.lessons) {
        for (const ex of lesson.exercises) {
          if (ex.type === "logic_puzzle" && ex.category === "sequence") {
            const m = ex.promptUk.match(/(\d+(?:\s*,\s*-?\d+){2,})\s*,\s*\?/);
            if (m) {
              const nums = m[1]!.split(",").map((s) => Number(s.trim())).filter((n) => !Number.isNaN(n));
              const expected = solveNumericSequence(nums);
              if (expected !== null) {
                const actual = Number(ex.options[ex.correctIndex]);
                expect(actual, "sequence " + ex.id + " (" + ex.promptUk + ")").toBe(expected);
                checkedSequences++;
              }
            }
          }
          if (ex.type === "numeric") {
            expect(typeof ex.target).toBe("number");
            expect(Number.isFinite(ex.target as number)).toBe(true);
            checkedNumerics++;
          }
        }
      }
    }
    expect(checkedSequences).toBeGreaterThanOrEqual(7);
    expect(checkedNumerics).toBeGreaterThanOrEqual(14);
  });
});
