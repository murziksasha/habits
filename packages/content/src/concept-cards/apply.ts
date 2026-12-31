import type { CourseContent, Exercise } from "../types.js";

/**
 * Prepends concept cards to regular lessons in a course that do not already have one.
 * Keeps base course files untouched while guaranteeing every targeted lesson starts with theory.
 */
export function attachConceptCards(
  course: CourseContent,
  cardsByLessonSlug: Readonly<Record<string, Exercise>>,
): CourseContent {
  return {
    ...course,
    units: course.units.map((unit) => ({
      ...unit,
      lessons: unit.lessons.map((lesson) => {
        if (lesson.isExam) return lesson;
        const card = cardsByLessonSlug[lesson.slug];
        if (!card) return lesson;
        if (lesson.exercises.some((ex) => ex.type === "concept")) return lesson;
        return {
          ...lesson,
          exercises: [card, ...lesson.exercises],
        };
      }),
    })),
  };
}
