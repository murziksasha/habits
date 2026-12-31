import type { AuthedUser } from "../../auth.js";

export type SubmitAnswer = {
  exerciseId: string;
  answer: unknown;
  /** Wrong soft attempts before this answer (client-reported, SPEC 92) */
  wrongAttempts?: number;
  /** 1 guess · 2 unsure · 3 sure (optional, SPEC 92) */
  confidence?: number | null;
  /** Hint levels opened before this answer. */
  hintsUsed?: number;
  /** The learner opened the worked solution before this answer. */
  solutionRevealed?: boolean;
};

export type GradedExerciseResult = {
  exerciseId: string;
  type: string;
  correct: boolean;
  partial?: number;
  meta?: Record<string, unknown>;
  [k: string]: unknown;
};

export type LessonGradingResult = {
  results: GradedExerciseResult[];
  correctCount: number;
  accuracy: number;
  passThreshold: number;
  passed: boolean;
  isExam: boolean;
  examFailed: boolean;
};

export type NextLessonSummary = {
  id: string;
  titleUk: string;
  titleEn: string | null;
  href: string;
};

export type GuestSubmitResultBody = {
  guest: true;
  accuracy: number;
  passed: boolean;
  results: GradedExerciseResult[];
  correctCount: number;
  total: number;
  isExam: boolean;
  examFailed: boolean;
  passThreshold: number;
  nextLesson: NextLessonSummary | null;
  xpGain: 0;
};


export type SubmitLessonInput = {
  user: AuthedUser;
  lessonId: string;
  courseSlug?: string;
  answers: SubmitAnswer[];
  usedHint?: boolean;
};

export type SubmitLessonError = {
  ok: false;
  status: 404 | 403;
  error: "not_found" | "exam_locked";
};

export type SubmitLessonSuccess = {
  ok: true;
  status: 200;
  body: Record<string, unknown>;
};

export type SubmitLessonJudgeUnavailable = {
  ok: false;
  status: 503;
  error: "judge_unavailable";
  exerciseId: string;
};

export type SubmitLessonCircuitEngineUnavailable = {
  ok: false;
  status: 503;
  error: "circuit_engine_unavailable";
  exerciseId: string;
};

export type SubmitLessonResult =
  | SubmitLessonError
  | SubmitLessonSuccess
  | SubmitLessonJudgeUnavailable
  | SubmitLessonCircuitEngineUnavailable;

