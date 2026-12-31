import { z } from "zod";
import { COURSE_SLUGS } from "./courses.js";
import {
  HISTORY_LIMIT_DEFAULT,
  HISTORY_LIMIT_MAX,
  WEEKLY_TARGET_MAX,
  WEEKLY_TARGET_MIN,
} from "./learning-progress.js";

/** Password: min 8, max 128, at least one letter and one digit. */
export const passwordSchema = z
  .string()
  .min(8)
  .max(128)
  .refine((p) => /[a-zA-Zа-яА-ЯіІїЇєЄ]/.test(p) && /\d/.test(p), {
    message: "password_needs_letter_and_digit",
  });

export const registerSchema = z.object({
  email: z.string().email(),
  password: passwordSchema,
  displayName: z.string().min(2).max(32),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

/** One graded answer inside POST /courses/:slug/lessons/:lessonId/submit. */
export const lessonAnswerSchema = z.object({
  exerciseId: z.string().trim().min(1).max(200),
  answer: z.unknown(),
  wrongAttempts: z.number().int().min(0).max(100).optional(),
  confidence: z.number().int().min(1).max(3).nullable().optional(),
  hintsUsed: z.number().int().min(0).max(20).optional(),
  solutionRevealed: z.boolean().optional(),
  correct: z.boolean().optional(),
  meta: z.record(z.string(), z.unknown()).optional(),
});

/**
 * HTTP body for lesson submit. `lessonId` stays in the URL.
 * Idempotency keys are unhyphenated UUIDs or the e2e `idem-*` form, not only RFC UUIDs.
 */
export const submitLessonSchema = z.object({
  answers: z.array(lessonAnswerSchema).max(200),
  idempotencyKey: z
    .string()
    .trim()
    .min(1)
    .max(64)
    .regex(/^[a-zA-Z0-9_-]+$/)
    .optional(),
  usedHint: z.boolean().optional(),
  durationMs: z.number().int().nonnegative().max(86_400_000).optional(),
});

export const streakShieldChoiceSchema = z.object({
  use: z.boolean(),
});

export const seekGameSchema = z.object({
  timeControl: z.enum(["3+0", "3+2", "5+0", "5+3", "10+0"]),
  rated: z.boolean().default(true),
});

export const chessMoveSchema = z.object({
  gameId: z.string().guid(),
  from: z.string().min(2).max(2),
  to: z.string().min(2).max(2),
  promotion: z.enum(["q", "r", "b", "n"]).optional(),
});

export const courseSlugSchema = z.enum(COURSE_SLUGS);

export const learningProgressQuerySchema = z.object({
  days: z
    .enum(["7", "30", "90"])
    .optional()
    .transform((v) => (v ? (Number(v) as 7 | 30 | 90) : 30)),
  course: z
    .string()
    .trim()
    .min(1)
    .max(64)
    .optional()
    .transform((v) => (!v || v === "all" ? null : v)),
});

export const learningHistoryQuerySchema = z.object({
  days: z
    .enum(["7", "30", "90", "all"])
    .optional()
    .transform((v) => {
      if (!v || v === "all") return "all" as const;
      return Number(v) as 7 | 30 | 90;
    }),
  course: z
    .string()
    .trim()
    .min(1)
    .max(64)
    .optional()
    .transform((v) => (!v || v === "all" ? null : v)),
  limit: z
    .preprocess(
      (v) => (v === undefined || v === "" ? HISTORY_LIMIT_DEFAULT : Number(v)),
      z.number().int().min(1).max(HISTORY_LIMIT_MAX),
    )
    .default(HISTORY_LIMIT_DEFAULT),
  cursor: z.string().min(1).max(512).optional(),
});

export const updateLearningGoalSchema = z.object({
  weeklyTarget: z
    .number()
    .int()
    .min(WEEKLY_TARGET_MIN)
    .max(WEEKLY_TARGET_MAX)
    .nullable(),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type SubmitLessonInput = z.infer<typeof submitLessonSchema>;
export type LessonAnswerInput = z.infer<typeof lessonAnswerSchema>;
export type StreakShieldChoiceInput = z.infer<typeof streakShieldChoiceSchema>;
export type LearningProgressQuery = z.infer<typeof learningProgressQuerySchema>;
export type LearningHistoryQuery = z.infer<typeof learningHistoryQuerySchema>;
export type UpdateLearningGoalInput = z.infer<typeof updateLearningGoalSchema>;
