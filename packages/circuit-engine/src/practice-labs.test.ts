import { describe, expect, it } from "vitest";
import type { CircuitDocument } from "@eduforge/shared";
import { evaluateCircuitLab } from "./evaluator.js";
import { dividerLab } from "../../content/src/electrical-engineering/lesson-kit.ts";
import {
  acReactanceDividerLab,
  acResistiveLab,
  acSeriesRlLab,
  constantDropLab,
  fixEquivalentLab,
  loadedDividerLab,
  nodalJoinLab,
  parallelPairLab,
  rcChargeLab,
  resistiveSourceLab,
  seriesResonanceLab,
  seriesTripleLab,
} from "../../content/src/electrical-engineering/practice-labs.ts";

function asExercise(exercise: ReturnType<typeof loadedDividerLab>) {
  return {
    circuit: exercise.circuit,
    analysis: exercise.analysis,
    criteria: exercise.criteria,
    scenarios: exercise.scenarios,
    constraints: exercise.constraints,
    rejectOutputSubstitution: exercise.rejectOutputSubstitution,
  };
}

function withValue(doc: CircuitDocument, id: string, value: string): CircuitDocument {
  return {
    ...doc,
    components: doc.components.map((component) => (component.id === id ? { ...component, value } : component)),
  };
}

describe("intermediate electrical labs", () => {
  it("accepts the loaded 4 V divider and rejects the unloaded 6 V reading", async () => {
    const exercise = asExercise(loadedDividerLab("t-loaded", "uk", "en"));
    const ok = await evaluateCircuitLab(exercise.circuit, exercise);
    expect(ok.ok, ok.error).toBe(true);
    const unloaded = await evaluateCircuitLab(withValue(exercise.circuit as CircuitDocument, "RL", "100000000"), exercise);
    expect(unloaded.ok).toBe(false);
  });

  it("rejects the wrong series resistance and accepts 1200 ohm", async () => {
    const exercise = asExercise(fixEquivalentLab("t-fix", "uk", "en"));
    const wrong = await evaluateCircuitLab(exercise.circuit, exercise);
    expect(wrong.ok).toBe(false);
    const fixed = await evaluateCircuitLab(withValue(exercise.circuit as CircuitDocument, "RTH", "1200"), exercise);
    expect(fixed.ok, fixed.error).toBe(true);
  });

  it("accepts the lesson reference for the early DC labs and rejects a changed resistor", async () => {
    const cases = [
      resistiveSourceLab("t-ohm", "uk", "en", 12, 2400),
      resistiveSourceLab("t-power", "uk", "en", 20, 10),
      dividerLab("t-divider", "uk", "en", 12, 100, 300),
      seriesTripleLab("t-series", "uk", "en", 12, 120, 180, 300),
      parallelPairLab("t-parallel", "uk", "en", 12, 200, 300),
    ];
    for (const exercise of cases) {
      const card = asExercise(exercise);
      const ok = await evaluateCircuitLab(exercise.circuit, card);
      expect(ok.ok, `${exercise.id} ${ok.error ?? ""}`).toBe(true);
      const wrong = await evaluateCircuitLab(withValue(exercise.circuit as CircuitDocument, "R1", "1"), card);
      expect(wrong.ok, exercise.id).toBe(false);
    }
  });

  it("accepts the later lesson references and rejects a changed resistor", async () => {
    const cases = [
      dividerLab("t-power-balance", "uk", "en", 12, 75, 225),
      nodalJoinLab("t-nodal", "uk", "en", 10, 5, 1000),
      dividerLab("t-wiper", "uk", "en", 10, 7000, 3000),
      acResistiveLab("t-rms", "uk", "en", 10, 100, 50),
      acSeriesRlLab("t-rl", "uk", "en", 10, 30, 40, 50),
      acReactanceDividerLab("t-jdiv", "uk", "en", 10, 100, 100, 50),
      resistiveSourceLab("t-watts", "uk", "en", 100, 50),
      constantDropLab("t-drop", "uk", "en", 5, 0.7, 430),
      dividerLab("t-zener-off", "uk", "en", 12, 220, 100),
      resistiveSourceLab("t-loop", "uk", "en", 230, 2),
      resistiveSourceLab("t-coil", "uk", "en", 24, 115.2),
      seriesResonanceLab("t-rlc", "uk", "en", 10, 10, 1e-6, 1000),
      resistiveSourceLab("t-square", "uk", "en", 48, 12),
      dividerLab("t-line", "uk", "en", 230, 0.3, 11.2),
    ];
    for (const exercise of cases) {
      const card = asExercise(exercise);
      const ok = await evaluateCircuitLab(exercise.circuit, card);
      expect(ok.ok, `${exercise.id} ${ok.error ?? ""}`).toBe(true);
      const wrong = await evaluateCircuitLab(withValue(exercise.circuit as CircuitDocument, "R1", "1"), card);
      expect(wrong.ok, exercise.id).toBe(false);
    }
  });

  it("checks the RC voltage near one time constant and after the capacitance doubles", async () => {
    const exercise = asExercise(rcChargeLab("t-rc", "uk", "en"));
    const ok = await evaluateCircuitLab(exercise.circuit, exercise);
    expect(ok.ok, ok.error).toBe(true);
    expect(ok.criteriaPassed).toBe(ok.criteriaTotal);
  });
});
