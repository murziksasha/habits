import {
  gradeCircuitServerEvaluation,
  lessonCompleteThreshold,
  type GrantedRewardItem,
  type LootDrop,
} from "@eduforge/shared";
import {
  getJudgeMode,
  runJudge,
  type JudgeLang,
  type JudgeTest,
} from "@eduforge/judge";
import { evaluateCircuitLab } from "@eduforge/circuit-engine";
import { gradeCodeJudgeText, gradeExercise } from "../../grade.js";
import { CircuitQueueFull, withCircuitSlot } from "../circuit-queue.js";
import type {
  GradedExerciseResult,
  LessonGradingResult,
  SubmitAnswer,
} from "./types.js";

export function lootDropToRewardItem(drop: LootDrop): GrantedRewardItem {
  switch (drop.kind) {
    case "xp":
      return {
        kind: "bonus_xp",
        amount: drop.amount ?? 0,
        labelUk: drop.labelUk,
        labelEn: drop.labelEn,
        icon: drop.icon,
        source: "loot",
      };
    case "freeze":
      return {
        kind: "freeze",
        amount: drop.amount ?? 1,
        labelUk: drop.labelUk,
        labelEn: drop.labelEn,
        icon: drop.icon,
        source: "loot",
      };
    case "avatar":
      return {
        kind: "avatar",
        key: drop.key,
        labelUk: drop.labelUk,
        labelEn: drop.labelEn,
        icon: drop.icon,
        source: "loot",
      };
    case "title":
      return {
        kind: "title",
        key: drop.key,
        labelUk: drop.labelUk,
        labelEn: drop.labelEn,
        icon: drop.icon,
        source: "loot",
      };
    case "frame":
      return {
        kind: "frame",
        key: drop.key,
        labelUk: drop.labelUk,
        labelEn: drop.labelEn,
        icon: drop.icon,
        source: "loot",
      };
    case "skill_point":
      return {
        kind: "skill_points",
        amount: drop.amount ?? 1,
        labelUk: drop.labelUk,
        labelEn: drop.labelEn,
        icon: drop.icon,
        source: "loot",
      };
  }
}

export async function gradeLessonAttemptAsync(
  exercises: { id: string; type: string; [k: string]: unknown }[],
  answers: SubmitAnswer[],
  isExam: boolean,
  passThreshold?: number | null,
  userId?: string | null,
): Promise<
  | { ok: true; grading: LessonGradingResult }
  | { ok: false; error: "judge_unavailable" | "circuit_engine_unavailable"; exerciseId: string }
> {
  const results: GradedExerciseResult[] = [];

  for (const ex of exercises) {
    const a = answers.find((x) => x.exerciseId === ex.id);

    if (ex.type === "circuit_lab") {
      const rawAns = a?.answer;
      let circuitDoc = rawAns;
      if (typeof rawAns === "object" && rawAns !== null && "circuit" in rawAns) {
        circuitDoc = (rawAns as { circuit?: unknown }).circuit;
      }
      try {
        const evalRes = await withCircuitSlot(userId ?? null, () => evaluateCircuitLab(circuitDoc, ex as unknown as Parameters<typeof evaluateCircuitLab>[1]));
        if (evalRes.error && evalRes.error.includes("circuit_engine_unavailable")) {
          return { ok: false, error: "circuit_engine_unavailable", exerciseId: ex.id };
        }
        const graded = gradeCircuitServerEvaluation({
          ok: evalRes.ok,
          criteriaPassed: evalRes.criteriaPassed,
          criteriaTotal: evalRes.criteriaTotal,
          criteriaResults: evalRes.criteriaResults,
          error: evalRes.error,
        });
        results.push({ exerciseId: ex.id, type: ex.type, ...graded });
      } catch (err) {
        if (err instanceof CircuitQueueFull || (err instanceof Error && err.message.includes("circuit_engine_unavailable"))) {
          return { ok: false, error: "circuit_engine_unavailable", exerciseId: ex.id };
        }
        return { ok: false, error: "circuit_engine_unavailable", exerciseId: ex.id };
      }
    } else if (ex.type === "code_judge") {
      const rawAns = a?.answer;
      const ansObj =
        typeof rawAns === "object" && rawAns !== null
          ? (rawAns as Record<string, unknown>)
          : { source: String(rawAns ?? "") };
      const mode = ansObj.mode === "text" ? "text" : "behavior";
      const source = String(ansObj.source ?? ansObj.code ?? "");

      if (mode === "text") {
        // Text mode verification: pure static analysis, no execution
        const graded = gradeCodeJudgeText(ex, source);
        results.push({ exerciseId: ex.id, type: ex.type, ...graded });
      } else {
        // Behavior mode: MUST run isolated Docker runner on server!
        // Client-supplied `ok: true` or test passes are completely ignored!
        const judgeMode = getJudgeMode();
        if (judgeMode === "off") {
          return { ok: false, error: "judge_unavailable", exerciseId: ex.id };
        }
        try {
          const tests = (ex.tests as JudgeTest[]) ?? [];
          const judgeRes = await runJudge({
            lang: ex.language as JudgeLang,
            source,
            tests,
            timeoutMs: Number(ex.timeoutMs ?? 3000),
          });
          if (judgeRes.mode === "disabled" || judgeRes.error === "judge_disabled") {
            return { ok: false, error: "judge_unavailable", exerciseId: ex.id };
          }
          const total = judgeRes.tests.length || (judgeRes.ok ? 1 : 0);
          const passed = judgeRes.tests.filter((t) => t.pass).length || (judgeRes.ok ? 1 : 0);
          const ratio = total > 0 ? passed / total : judgeRes.ok ? 1 : 0;
          results.push({
            exerciseId: ex.id,
            type: ex.type,
            correct: judgeRes.ok && ratio >= 1,
            partial: ratio,
            meta: {
              judge: true,
              mode: "behavior",
              serverVerified: true,
              stdout: judgeRes.stdout,
              stderr: judgeRes.stderr,
              passed,
              total,
            },
          });
        } catch {
          return { ok: false, error: "judge_unavailable", exerciseId: ex.id };
        }
      }
    } else {
      const graded = gradeExercise(ex, a?.answer, { userId });
      results.push({ exerciseId: ex.id, type: ex.type, ...graded });
    }
  }

  for (const row of results) {
    const ex = exercises.find((item) => item.id === row.exerciseId);
    const version = ex?.contentVersion ?? ex?.exerciseVersion;
    row.exerciseVersion = version === undefined || version === null || version === "" ? "1" : String(version);
  }

  const correctCount = results.filter((r) => r.correct).length;
  const accuracy = exercises.length
    ? results.reduce((sum, r) => {
        if (typeof r.partial === "number") return sum + Math.min(1, Math.max(0, r.partial));
        return sum + (r.correct ? 1 : 0);
      }, 0) / exercises.length
    : 0;

  const completeBar = lessonCompleteThreshold({
    isExam,
    passThreshold,
  });
  const passed = accuracy + 1e-9 >= completeBar;

  return {
    ok: true,
    grading: {
      results,
      correctCount,
      accuracy,
      passThreshold: completeBar,
      passed,
      isExam,
      examFailed: isExam && !passed,
    },
  };
}

export function gradeLessonAttempt(
  exercises: { id: string; type: string; [k: string]: unknown }[],
  answers: SubmitAnswer[],
  isExam: boolean,
  passThreshold?: number | null,
): LessonGradingResult {
  const results = exercises.map((ex) => {
    const a = answers.find((x) => x.exerciseId === ex.id);
    const graded = gradeExercise(ex, a?.answer);
    return { exerciseId: ex.id, type: ex.type, ...graded };
  });

  const correctCount = results.filter((r) => r.correct).length;
  const accuracy = exercises.length
    ? results.reduce((sum, r) => {
        if (typeof r.partial === "number") return sum + Math.min(1, Math.max(0, r.partial));
        return sum + (r.correct ? 1 : 0);
      }, 0) / exercises.length
    : 0;

  const completeBar = lessonCompleteThreshold({
    isExam,
    passThreshold,
  });
  const passed = accuracy + 1e-9 >= completeBar;

  return {
    results,
    correctCount,
    accuracy,
    passThreshold: completeBar,
    passed,
    isExam,
    examFailed: isExam && !passed,
  };
}
