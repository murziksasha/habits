import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { CoursePlacementAndAdaptive } from "./course-placement-adaptive.js";

describe("CoursePlacementAndAdaptive", () => {
  it("renders placement CTA on large featured courses (sql, js, chess, english, programming)", () => {
    for (const [slug, expectedHref] of [
      ["sql_fundamentals", "/placement/sql_fundamentals"],
      ["js_fundamentals", "/placement/js_fundamentals"],
      ["chess", "/placement/chess"],
      ["english", "/placement"],
      ["programming", "/placement/programming"],
    ] as const) {
      const html = renderToStaticMarkup(
        <CoursePlacementAndAdaptive
          courseSlug={slug}
          locale="en"
          totalLessons={20}
          completedCount={0}
        />,
      );
      expect(html).toContain("Take placement test");
      expect(html).toContain(`href="${expectedHref}"`);
    }
  });

  it("hides placement CTA once the learner completed all lessons", () => {
    const html = renderToStaticMarkup(
      <CoursePlacementAndAdaptive
        courseSlug="sql_fundamentals"
        locale="uk"
        totalLessons={20}
        completedCount={20}
      />,
    );
    expect(html).toBe("");
  });

  it("renders adaptive review suggestion in Ukrainian when mode is review", () => {
    const html = renderToStaticMarkup(
      <CoursePlacementAndAdaptive
        courseSlug="js_fundamentals"
        locale="uk"
        totalLessons={20}
        completedCount={3}
        adaptiveSuggestion={{
          mode: "review",
          recentAccuracy: 0.6,
          sampleSize: 3,
          difficultyDelta: -1,
          recommendedLesson: { id: "les-1", titleUk: "Змінні", titleEn: "Variables" },
          titleUk: "Варто закріпити базу",
          titleEn: "Reinforce fundamentals first",
          reasonUk: "Середня точність останніх уроків — 60%.",
          reasonEn: "Recent lesson accuracy is 60%.",
        }}
      />,
    );
    expect(html).toContain("Варто закріпити базу");
    expect(html).toContain("60%");
    expect(html).toContain("/courses/js_fundamentals/lessons/les-1");
  });

  it("renders adaptive skip-ahead suggestion in English when mode is skip_ahead", () => {
    const html = renderToStaticMarkup(
      <CoursePlacementAndAdaptive
        courseSlug="chess"
        locale="en"
        totalLessons={30}
        completedCount={5}
        adaptiveSuggestion={{
          mode: "skip_ahead",
          recentAccuracy: 0.96,
          sampleSize: 4,
          difficultyDelta: 1,
          recommendedLesson: { id: "les-9", titleUk: "Тактика", titleEn: "Tactics" },
          titleUk: "Можна підвищити складність",
          titleEn: "Ready to skip ahead",
          reasonUk: "Середня точність — 96%.",
          reasonEn: "Your accuracy across the last 4 lessons is 96%.",
        }}
      />,
    );
    expect(html).toContain("Ready to skip ahead");
    expect(html).toContain("96%");
    expect(html).toContain("/courses/chess/lessons/les-9");
  });
});
