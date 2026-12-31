import { and, asc, eq, gt } from "drizzle-orm";
import { lessons } from "@eduforge/db";
import { db } from "../../db.js";
import { gradeLessonAttempt, gradeLessonAttemptAsync } from "./grading.js";
import type {
  GuestSubmitResultBody,
  NextLessonSummary,
  SubmitAnswer,
} from "./types.js";

export async function getNextCourseLesson(
  courseId: string,
  courseSlug: string,
  currentSortOrder: number,
): Promise<NextLessonSummary | null> {
  const next = await db.query.lessons.findFirst({
    where: and(
      eq(lessons.courseId, courseId),
      gt(lessons.sortOrder, currentSortOrder),
    ),
    orderBy: [asc(lessons.sortOrder)],
  });
  if (!next) return null;
  return {
    id: next.id,
    titleUk: next.titleUk,
    titleEn: next.titleEn ?? null,
    href: `/courses/${courseSlug}/lessons/${next.id}`,
  };
}

export function buildGuestSubmitResult(opts: {
  exercises: { id: string; type: string; [k: string]: unknown }[];
  answers: SubmitAnswer[];
  isExam: boolean;
  passThreshold?: number | null;
  nextLesson: NextLessonSummary | null;
}): GuestSubmitResultBody {
  const grading = gradeLessonAttempt(
    opts.exercises,
    opts.answers,
    opts.isExam,
    opts.passThreshold,
  );
  return {
    guest: true,
    accuracy: grading.accuracy,
    passed: grading.passed,
    results: grading.results,
    correctCount: grading.correctCount,
    total: opts.exercises.length,
    isExam: grading.isExam,
    examFailed: grading.examFailed,
    passThreshold: grading.passThreshold,
    nextLesson: grading.passed ? opts.nextLesson : null,
    xpGain: 0,
  };
}

export async function buildGuestSubmitResultAsync(opts: {
  exercises: { id: string; type: string; [k: string]: unknown }[];
  answers: SubmitAnswer[];
  isExam: boolean;
  passThreshold?: number | null;
  nextLesson: NextLessonSummary | null;
}): Promise<
  | GuestSubmitResultBody
  | { error: "judge_unavailable" | "circuit_engine_unavailable"; exerciseId: string; status: 503 }
> {
  const asyncGrading = await gradeLessonAttemptAsync(
    opts.exercises,
    opts.answers,
    opts.isExam,
    opts.passThreshold,
  );
  if (!asyncGrading.ok) {
    return { error: asyncGrading.error, exerciseId: asyncGrading.exerciseId, status: 503 };
  }
  const grading = asyncGrading.grading;
  return {
    guest: true,
    accuracy: grading.accuracy,
    passed: grading.passed,
    results: grading.results,
    correctCount: grading.correctCount,
    total: opts.exercises.length,
    isExam: grading.isExam,
    examFailed: grading.examFailed,
    passThreshold: grading.passThreshold,
    nextLesson: grading.passed ? opts.nextLesson : null,
    xpGain: 0,
  };
}
