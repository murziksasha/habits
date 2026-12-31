import { describe, expect, it } from "vitest";
import { ALL_COURSE_CONTENTS } from "./index.js";
import { programmingConceptCards } from "./concept-cards/programming.js";
import { embeddedCppConceptCards } from "./concept-cards/embedded-cpp.js";
import { sysadminConceptCards } from "./concept-cards/sysadmin.js";
import { devopsConceptCards } from "./concept-cards/devops.js";
import type { Exercise } from "./types.js";

const COVERED_COURSES: ReadonlyArray<{
  slug: string;
  cards: Readonly<Record<string, Exercise>>;
}> = [
  { slug: "programming", cards: programmingConceptCards },
  { slug: "embedded_cpp", cards: embeddedCppConceptCards },
  { slug: "sysadmin", cards: sysadminConceptCards },
  { slug: "devops", cards: devopsConceptCards },
];

describe("coding courses concept cards coverage", () => {
  for (const { slug, cards } of COVERED_COURSES) {
    it(`every regular lesson in ${slug} starts with a bilingual concept card`, () => {
      const course = ALL_COURSE_CONTENTS.find((c) => c.slug === slug);
      expect(course, `course ${slug} exists`).toBeDefined();

      const regularSlugs = new Set<string>();
      const missing: string[] = [];
      const badOrder: string[] = [];
      const badLocale: string[] = [];

      for (const unit of course!.units) {
        for (const lesson of unit.lessons) {
          if (lesson.isExam) continue;
          regularSlugs.add(lesson.slug);
          const first = lesson.exercises[0];
          const hasConcept = lesson.exercises.some((ex) => ex.type === "concept");
          if (!hasConcept) {
            missing.push(`${unit.slug}/${lesson.slug}`);
            continue;
          }
          if (!first || first.type !== "concept") {
            badOrder.push(`${unit.slug}/${lesson.slug}`);
            continue;
          }
          if (
            !first.promptUk?.trim() ||
            !first.promptEn?.trim() ||
            !first.bodyUk?.trim() ||
            !first.bodyEn?.trim()
          ) {
            badLocale.push(`${unit.slug}/${lesson.slug}`);
          }
        }
      }

      const unusedKeys = Object.keys(cards).filter((k) => !regularSlugs.has(k));
      expect(missing, `${slug} regular lessons missing concept card`).toEqual([]);
      expect(badOrder, `${slug} regular lessons without concept card first`).toEqual([]);
      expect(badLocale, `${slug} concept cards missing UK/EN title or body`).toEqual([]);
      expect(unusedKeys, `${slug} concept card map has unused lesson slugs`).toEqual([]);
    });
  }
});
