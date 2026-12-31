/** Pure rule: certificate only when every course lesson id is completed (incl. exams). */
export function isFullCourseComplete(
  lessonIds: string[],
  completedLessonIds: string[],
): boolean {
  if (lessonIds.length === 0) return false;
  const done = new Set(completedLessonIds);
  return lessonIds.every((id) => done.has(id));
}

/**
 * A completed row counts toward the current course only when it records the
 * lesson's content version. Version 1 lessons keep status==="completed".
 * A null completed version is historical version 1.
 */
export function lessonCountsAsCurrentMastery(row: {
  status: string;
  lessonContentVersion: number;
  completedContentVersion: number | null;
}): boolean {
  if (row.status !== "completed") return false;
  const required = row.lessonContentVersion > 0 ? row.lessonContentVersion : 1;
  if (required <= 1) return true;
  const done = row.completedContentVersion ?? 1;
  return done >= required;
}

export type CourseLessonForCert = {
  id: string;
  slug: string;
  titleUk: string;
  titleEn?: string | null;
  isExam?: boolean | null;
  passThreshold?: number | null;
  contentVersion?: number | null;
  exercises?: unknown;
};

export type LessonProgressForCert = {
  status: string;
  bestScore?: number | null;
  completedContentVersion?: number | null;
};

export type CapstoneSummary = {
  id: string;
  titleUk: string;
  titleEn: string;
};

const CAPSTONE_SLUG_RE = /(^|[-_])(capstone|final[-_]?project)([-_]|$)/i;
const CAPSTONE_TITLE_EN_RE = /\b(capstone|final project)\b/i;
const CAPSTONE_TITLE_UK_RE = /\bcapstone\b|фінальний проєкт|підсумковий проєкт|підсумковий проект/i;

/**
 * Generic detection of capstone / project lessons across all courses:
 * matches by lesson slug, bilingual title, or containing a `code_project` exercise.
 */
export function isCapstoneLesson(
  lesson: Pick<CourseLessonForCert, "slug" | "titleUk" | "titleEn" | "exercises">,
): boolean {
  if (CAPSTONE_SLUG_RE.test(lesson.slug)) return true;
  if (CAPSTONE_TITLE_EN_RE.test(lesson.titleEn ?? "")) return true;
  if (CAPSTONE_TITLE_UK_RE.test(lesson.titleUk ?? "")) return true;
  if (Array.isArray(lesson.exercises)) {
    for (const ex of lesson.exercises) {
      if (ex && typeof ex === "object" && (ex as { type?: unknown }).type === "code_project") {
        return true;
      }
    }
  }
  return false;
}

export function findCourseCapstoneLessons<
  T extends Pick<CourseLessonForCert, "id" | "slug" | "titleUk" | "titleEn" | "exercises">,
>(courseLessons: readonly T[]): T[] {
  return courseLessons.filter((l) => isCapstoneLesson(l));
}

export function isCertRequireCapstoneEnabled(
  env: Record<string, string | undefined> = process.env,
): boolean {
  return env.CERT_REQUIRE_CAPSTONE === "1";
}

export type CertificateEligibilityResult = {
  complete: boolean;
  total: number;
  completed: number;
  capstoneRequired: boolean;
  capstonePassed: boolean;
  capstoneLesson: CapstoneSummary | null;
};

/**
 * Evaluates full-course completion and optional capstone passing requirement.
 * When `requireCapstone` is true and the course has capstone/project lesson(s),
 * every capstone must be completed with current mastery and `bestScore >= passThreshold` (default 0.7).
 */
export function evaluateCertificateEligibility(input: {
  lessons: readonly CourseLessonForCert[];
  progressByLessonId: ReadonlyMap<string, LessonProgressForCert>;
  requireCapstone?: boolean;
}): CertificateEligibilityResult {
  if (input.lessons.length === 0) {
    return {
      complete: false,
      total: 0,
      completed: 0,
      capstoneRequired: false,
      capstonePassed: true,
      capstoneLesson: null,
    };
  }

  const completedIds = input.lessons
    .filter((lesson) => {
      const row = input.progressByLessonId.get(lesson.id);
      return lessonCountsAsCurrentMastery({
        status: row?.status ?? "",
        lessonContentVersion: lesson.contentVersion ?? 1,
        completedContentVersion: row?.completedContentVersion ?? null,
      });
    })
    .map((lesson) => lesson.id);

  const allLessonsComplete = isFullCourseComplete(
    input.lessons.map((l) => l.id),
    completedIds,
  );

  const capstones = findCourseCapstoneLessons(input.lessons);
  const capstoneRequired = Boolean(input.requireCapstone && capstones.length > 0);

  const capstonePassed = capstones.every((cap) => {
    const row = input.progressByLessonId.get(cap.id);
    if (!row) return false;
    const mastered = lessonCountsAsCurrentMastery({
      status: row.status,
      lessonContentVersion: cap.contentVersion ?? 1,
      completedContentVersion: row.completedContentVersion ?? null,
    });
    if (!mastered) return false;
    const minScore = typeof cap.passThreshold === "number" && cap.passThreshold > 0 ? cap.passThreshold : 0.7;
    return (row.bestScore ?? 0) >= minScore;
  });

  const primaryCapstone = capstones.length > 0 ? capstones[capstones.length - 1]! : null;
  const capstoneLesson: CapstoneSummary | null = primaryCapstone
    ? {
        id: primaryCapstone.id,
        titleUk: primaryCapstone.titleUk,
        titleEn: primaryCapstone.titleEn?.trim() ? primaryCapstone.titleEn : primaryCapstone.titleUk,
      }
    : null;

  return {
    complete: allLessonsComplete && (!capstoneRequired || capstonePassed),
    total: input.lessons.length,
    completed: new Set(completedIds).size,
    capstoneRequired,
    capstonePassed: capstones.length === 0 ? true : capstonePassed,
    capstoneLesson,
  };
}
