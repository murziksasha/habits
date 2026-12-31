import { z } from "zod";
import type { ExerciseType } from "./courses.js";

/** Canonical exercise type ids used in content + grade engine. */
export const EXERCISE_TYPES = [
  "mcq",
  "translate",
  "match",
  "order_words",
  "fill_blank",
  "listening",
  "typing",
  "rsvp",
  "comprehension",
  "logic_puzzle",
  "chess_puzzle",
  "chess_lesson",
  "chess_plan",
  "chess_endgame_drill",
  "code_read",
  "code_output",
  "code_fill",
  "code_order",
  "code_project",
  "code_run",
  "video",
  "code_judge",
  "concept",
  "explain",
  "composite_artifact",
  "dataset_query",
  "incident_step",
  "numeric",
  "circuit_lab",
] as const satisfies readonly ExerciseType[];

export const exerciseTypeSchema = z.enum(EXERCISE_TYPES);

/**
 * Structural shape check for seeded exercises (not full per-type grading schema).
 * Extra fields are allowed so content can evolve without blocking the shared package.
 */
export const exerciseShapeSchema = z
  .object({
    id: z.string().min(1),
    type: exerciseTypeSchema,
    promptUk: z.string().optional(),
    promptEn: z.string().optional(),
  })
  .passthrough();

export type ExerciseShape = z.infer<typeof exerciseShapeSchema>;

export function parseExerciseShape(value: unknown): {
  ok: boolean;
  data?: ExerciseShape;
  error?: string;
} {
  const r = exerciseShapeSchema.safeParse(value);
  if (!r.success) {
    return { ok: false, error: r.error.issues.map((i) => i.message).join("; ") };
  }
  return { ok: true, data: r.data };
}

export function isKnownExerciseType(type: string): type is ExerciseType {
  return (EXERCISE_TYPES as readonly string[]).includes(type);
}

export const chessSourceSchema = z.object({
  kind: z.enum(["game", "lichess", "composed", "theory"]),
  white: z.string().optional(),
  black: z.string().optional(),
  year: z.number().int().optional(),
  event: z.string().optional(),
  lichessId: z.string().optional(),
  gameUrl: z.string().url().optional(),
});

const base = {
  id: z.string().min(1).max(128),
  promptUk: z.string().min(1).max(8000),
  promptEn: z.string().max(8000).optional(),
  explanationUk: z.string().max(4000).optional(),
  explanationEn: z.string().max(4000).optional(),
  contentVersion: z.string().max(16).optional(),
  examVariant: z.enum(["A", "B", "C"]).optional(),
};

/** Zod schemas for exercise payloads (admin publish + soft validation). */
export const exerciseSchema = z.discriminatedUnion("type", [
  z.object({
    ...base,
    type: z.literal("mcq"),
    options: z.array(z.string()).min(2).max(12),
    optionsEn: z.array(z.string().min(1).max(500)).max(12).optional(),
    correctIndex: z.number().int().min(0),
    explanationUk: z.string().max(2000).optional(),
    explanationEn: z.string().max(2000).optional(),
  }),
  z.object({
    ...base,
    type: z.literal("translate"),
    source: z.string().min(1),
    accepted: z.array(z.string()).min(1),
    direction: z.enum(["en_uk", "uk_en"]),
  }),
  z.object({
    ...base,
    type: z.literal("match"),
    pairs: z.array(z.object({ left: z.string(), right: z.string() })).min(1),
    pairsEn: z.array(z.object({ left: z.string().min(1), right: z.string().min(1) })).optional(),
  }),
  z.object({
    ...base,
    type: z.literal("order_words"),
    words: z.array(z.string()).min(1),
    correct: z.array(z.string()).min(1),
  }),
  z.object({
    ...base,
    type: z.literal("fill_blank"),
    sentence: z.string().min(1),
    accepted: z.array(z.string()).min(1),
  }),
  z.object({
    ...base,
    type: z.literal("listening"),
    audioText: z.string().min(1).max(1000),
    accepted: z.array(z.string().min(1)).min(1),
    lang: z.string().max(16).optional(),
    hintUk: z.string().max(500).optional(),
    hintEn: z.string().max(500).optional(),
    explanationUk: z.string().max(2000).optional(),
    explanationEn: z.string().max(2000).optional(),
  }),
  z.object({
    ...base,
    type: z.literal("typing"),
    text: z.string().min(1),
    layout: z.enum(["en", "uk"]),
    targetWpm: z.number().optional(),
  }),
  z.object({
    ...base,
    type: z.literal("rsvp"),
    text: z.string().min(1),
    textEn: z.string().min(1).optional(),
    wpm: z.number().positive(),
  }),
  z.object({
    ...base,
    type: z.literal("comprehension"),
    passage: z.string().min(1),
    passageEn: z.string().min(1).optional(),
    questions: z
      .array(
        z.object({
          q: z.string(),
          qEn: z.string().optional(),
          options: z.array(z.string()).min(2),
          optionsEn: z.array(z.string()).min(2).optional(),
          correctIndex: z.number().int().min(0),
        }),
      )
      .min(1),
  }),
  z.object({
    ...base,
    type: z.literal("logic_puzzle"),
    category: z.string(),
    difficulty: z.number().int().min(1).max(5),
    options: z.array(z.string()).min(2),
    optionsEn: z.array(z.string().min(1)).optional(),
    correctIndex: z.number().int().min(0),
    hintUk: z.string().optional(),
    hintEn: z.string().optional(),
  }),
  z.object({
    ...base,
    type: z.literal("chess_puzzle"),
    fen: z.string().min(1),
    solutionSans: z.array(z.string()).min(1),
    difficulty: z.number().int().min(1).max(5),
    goal: z.enum(["mate", "win_material", "draw", "promote", "best_move"]).optional(),
    acceptedAlternatives: z.record(z.string(), z.array(z.string().min(1))).optional(),
    alternativeLines: z.array(z.array(z.string().min(1)).min(1)).max(3).optional(),
    goalThresholdCp: z.number().int().optional(),
    themes: z.array(z.string().min(1)).optional(),
    hintUk: z.string().optional(),
    hintEn: z.string().optional(),
    hintSquareUk: z.string().optional(),
    hintSquareEn: z.string().optional(),
    hintSquare: z.string().regex(/^[a-h][1-8]$/).optional(),
    hintPiece: z.string().regex(/^[a-h][1-8]$/).optional(),
    explanationUk: z.string().optional(),
    explanationEn: z.string().optional(),
    explanationKind: z.enum(["template", "authored"]).optional(),
    plyExplanations: z
      .array(z.object({ ply: z.number().int().min(0), uk: z.string().min(1), en: z.string().optional() }))
      .optional(),
    source: chessSourceSchema.optional(),
    rating: z.number().int().min(400).max(3200).optional(),
    reviewOf: z.string().optional(),
  }),
  z.object({
    ...base,
    type: z.literal("chess_plan"),
    fen: z.string().min(1),
    choices: z
      .array(
        z.object({
          san: z.string().min(1),
          explanationUk: z.string().min(1),
          explanationEn: z.string().optional(),
        }),
      )
      .length(3),
    correctIndex: z.number().int().min(0).max(2),
    themes: z.array(z.string().min(1)).optional(),
    source: chessSourceSchema.optional(),
    reviewOf: z.string().optional(),
  }),
  z.object({
    ...base,
    type: z.literal("chess_endgame_drill"),
    fen: z.string().min(1),
    goal: z.enum(["win", "draw", "promote"]),
    maxMoves: z.number().int().min(1).max(100),
    botLevel: z.enum(["club", "strong"]).optional(),
    themes: z.array(z.string().min(1)).optional(),
    hintUk: z.string().optional(),
    hintEn: z.string().optional(),
    explanationUk: z.string().optional(),
    explanationEn: z.string().optional(),
    source: chessSourceSchema.optional(),
  }),
  z.object({
    ...base,
    type: z.literal("chess_lesson"),
    fen: z.string().min(1),
    notesUk: z.string(),
    notesEn: z.string().optional(),
    quiz: z
      .object({
        q: z.string(),
        qEn: z.string().optional(),
        options: z.array(z.string()).min(2),
        optionsEn: z.array(z.string()).min(2).optional(),
        correctIndex: z.number().int().min(0),
      })
      .optional(),
  }),
  z.object({
    ...base,
    type: z.literal("concept"),
    bodyUk: z.string().min(1).max(16000),
    bodyEn: z.string().max(16000).optional(),
    keyPointsUk: z.array(z.string().max(500)).max(8).optional(),
    keyPointsEn: z.array(z.string().max(500)).max(8).optional(),
    code: z.string().max(4000).optional(),
    language: z.string().optional(),
    check: z
      .object({
        qUk: z.string().min(1),
        qEn: z.string().optional(),
        options: z.array(z.string()).min(2).max(8),
        correctIndex: z.number().int().min(0),
      })
      .optional(),
    fen: z.string().max(120).optional(),
    lineSans: z.array(z.string().max(12)).max(20).optional(),
  }),
  z.object({
    ...base,
    type: z.literal("explain"),
    keyIdeas: z
      .array(
        z.object({
          labelUk: z.string().min(1).max(200),
          labelEn: z.string().max(200).optional(),
          anyOf: z.array(z.string().min(1).max(80)).min(1).max(12),
        }),
      )
      .min(1)
      .max(8),
    minWords: z.number().int().min(0).max(400).optional(),
    passRatio: z.number().min(0.1).max(1).optional(),
    sampleAnswerUk: z.string().max(2000).optional(),
    sampleAnswerEn: z.string().max(2000).optional(),
  }),
  z.object({
    ...base,
    type: z.literal("code_read"),
    code: z.string(),
    language: z.string(),
    options: z.array(z.string()).min(2),
    optionsEn: z.array(z.string().min(1)).optional(),
    correctIndex: z.number().int().min(0),
    explanationUk: z.string().optional(),
    explanationEn: z.string().optional(),
  }),
  z.object({
    ...base,
    type: z.literal("code_output"),
    code: z.string(),
    language: z.string(),
    options: z.array(z.string()).min(2).optional(),
    optionsEn: z.array(z.string().min(1)).optional(),
    correctIndex: z.number().int().min(0).optional(),
    accepted: z.array(z.string()).optional(),
    explanationUk: z.string().optional(),
    explanationEn: z.string().optional(),
  }),
  z.object({
    ...base,
    type: z.literal("code_fill"),
    code: z.string(),
    language: z.string(),
    accepted: z.array(z.string()).min(1),
    caseSensitive: z.boolean().optional(),
    explanationUk: z.string().optional(),
    explanationEn: z.string().optional(),
  }),
  z.object({
    ...base,
    type: z.literal("code_order"),
    language: z.string().optional(),
    lines: z.array(z.string()).min(1),
    linesUk: z.array(z.string()).min(1).optional(),
    correct: z.array(z.string()).min(1),
    explanationUk: z.string().optional(),
    explanationEn: z.string().optional(),
  }),
  z.object({
    ...base,
    type: z.literal("code_project"),
    files: z
      .array(
        z.object({
          id: z.string(),
          name: z.string(),
          language: z.string(),
          starter: z.string(),
        }),
      )
      .min(1),
    checks: z
      .array(
        z.object({
          fileId: z.string().optional(),
          contains: z.array(z.string()).optional(),
          containsHtml: z.array(z.string()).optional(),
          forbidden: z.array(z.string()).optional(),
          kind: z.enum(["source", "dom"]).optional(),
          selector: z.string().optional(),
          minCount: z.number().optional(),
        }),
      )
      .min(1),
    caseSensitive: z.boolean().optional(),
    hintUk: z.string().optional(),
    hintEn: z.string().optional(),
    explanationUk: z.string().optional(),
    explanationEn: z.string().optional(),
  }),
  z.object({
    ...base,
    type: z.literal("code_run"),
    language: z.string().min(1),
    starter: z.string(),
    tests: z
      .array(
        z.object({
          stdin: z.string().optional(),
          stdout: z.string(),
        }),
      )
      .min(1),
    requiredSource: z.array(z.string()).optional(),
    forbiddenSource: z.array(z.string()).optional(),
    timeLimitMs: z.number().optional(),
    caseSensitive: z.boolean().optional(),
    hintUk: z.string().optional(),
    hintEn: z.string().optional(),
    explanationUk: z.string().optional(),
    explanationEn: z.string().optional(),
    solutionUk: z.string().optional(),
    solutionEn: z.string().optional(),
    limitationsUk: z.string().optional(),
    limitationsEn: z.string().optional(),
    checkMode: z.enum(["behavior", "text", "both"]).optional(),
  }),
  z.object({
    ...base,
    type: z.literal("video"),
    videoUrl: z.string().min(1),
    durationSec: z.number().optional(),
    minWatchRatio: z.number().optional(),
    explanationUk: z.string().optional(),
    explanationEn: z.string().optional(),
  }),
  z.object({
    ...base,
    type: z.literal("code_judge"),
    language: z.enum(["javascript", "typescript", "python", "bash"]),
    starter: z.string(),
    tests: z
      .array(
        z.object({
          type: z.enum([
            "stdout_contains",
            "stdout_equals",
            "exit_code",
            "not_stdout_contains",
          ]),
          value: z.union([z.string(), z.number()]),
        }),
      )
      .min(1),
    timeoutMs: z.number().optional(),
    accepted: z.array(z.string()).optional(),
    requiredSource: z.array(z.string()).optional(),
    forbiddenSource: z.array(z.string()).optional(),
    caseSensitive: z.boolean().optional(),
    checkMode: z.enum(["behavior", "text", "both"]).optional(),
    limitationsUk: z.string().optional(),
    limitationsEn: z.string().optional(),
    explanationUk: z.string().optional(),
    explanationEn: z.string().optional(),
  }),
  z.object({
    ...base,
    type: z.literal("numeric"),
    target: z.union([z.number(), z.string(), z.object({ real: z.number(), imag: z.number() })]).optional(),
    unit: z.string().optional(),
    absTolerance: z.number().optional(),
    relTolerance: z.number().optional(),
    requireUnit: z.boolean().optional(),
    fields: z
      .array(
        z.object({
          name: z.string(),
          labelUk: z.string().optional(),
          labelEn: z.string().optional(),
          target: z.union([z.number(), z.string(), z.object({ real: z.number(), imag: z.number() })]),
          unit: z.string().optional(),
          absTolerance: z.number().optional(),
          relTolerance: z.number().optional(),
          requireUnit: z.boolean().optional(),
        }),
      )
      .optional(),
    hintUk: z.string().optional(),
    hintEn: z.string().optional(),
    explanationUk: z.string().optional(),
    explanationEn: z.string().optional(),
  }),
  z.object({
    ...base,
    type: z.literal("circuit_lab"),
    circuit: z.union([z.record(z.string(), z.unknown()), z.string()]),
    allowedModifications: z
      .object({
        canAddComponents: z.boolean().optional(),
        canRemoveComponents: z.boolean().optional(),
        canChangeValues: z.boolean().optional(),
        allowedComponentTypes: z.array(z.string()).optional(),
        editableComponentIds: z.array(z.string()).optional(),
      })
      .optional(),
    analysis: z.object({
      type: z.enum(["op", "dc", "ac", "tran", "noise"]),
      dc: z.record(z.string(), z.unknown()).optional(),
      ac: z.record(z.string(), z.unknown()).optional(),
      tran: z.record(z.string(), z.unknown()).optional(),
      noise: z.record(z.string(), z.unknown()).optional(),
      params: z.record(z.string(), z.union([z.string(), z.number()])).optional(),
    }),
    criteria: z.array(z.record(z.string(), z.unknown())).min(1),
    constraints: z
      .object({
        canAddComponents: z.boolean().optional(),
        canRemoveComponents: z.boolean().optional(),
        canChangeValues: z.boolean().optional(),
        allowedComponentTypes: z.array(z.string()).optional(),
        editableComponentIds: z.array(z.string()).optional(),
        maxComponents: z.number().int().positive().optional(),
      })
      .optional(),
    scenarios: z
      .array(
        z.object({
          id: z.string(),
          overrides: z.record(z.string(), z.string()).optional(),
          faults: z.array(z.string()).optional(),
          criteria: z.array(z.record(z.string(), z.unknown())).min(1),
        }),
      )
      .optional(),
    rejectOutputSubstitution: z.boolean().optional(),
    starterNetlist: z.string().optional(),
    solutionNetlist: z.string().optional(),
    hintUk: z.string().optional(),
    hintEn: z.string().optional(),
    explanationUk: z.string().optional(),
    explanationEn: z.string().optional(),
  }),
]);

export const exercisesArraySchema = z.array(exerciseSchema).min(1);

export const courseSlugPattern = /^[a-z][a-z0-9_]{1,62}$/;

export function validateExercises(
  exercises: unknown,
  opts?: { requireBothLocales?: boolean },
): {
  ok: boolean;
  errors: string[];
} {
  const parsed = z.array(z.unknown()).safeParse(exercises);
  if (!parsed.success) return { ok: false, errors: ["exercises_must_be_array"] };
  const errors: string[] = [];
  parsed.data.forEach((ex, i) => {
    const r = exerciseSchema.safeParse(ex);
    if (!r.success) {
      errors.push(`exercise[${i}]: ${r.error.issues[0]?.message ?? "invalid"}`);
      return;
    }
    const row = r.data as {
      promptUk?: string;
      promptEn?: string;
      options?: string[];
      optionsEn?: string[];
      pairs?: unknown[];
      pairsEn?: unknown[];
    };
    if (opts?.requireBothLocales && (!row.promptUk || !row.promptEn)) {
      errors.push(`exercise[${i}]: missing_prompt_en_or_uk`);
    }
    if (row.optionsEn && row.optionsEn.length !== (row.options?.length ?? -1)) {
      errors.push(`exercise[${i}]: options_en_length`);
    }
    if (row.pairsEn && row.pairsEn.length !== (row.pairs?.length ?? -1)) {
      errors.push(`exercise[${i}]: pairs_en_length`);
    }
  });
  return { ok: errors.length === 0, errors };
}
