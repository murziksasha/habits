import { describe, expect, it } from "vitest";
import { exerciseSchema } from "@eduforge/shared";
import { englishContent } from "./index.js";

describe("English listening exercises coverage", () => {
  it("includes at least one valid listening exercise in every English language unit", () => {
    const languageUnits = englishContent.units.filter((u) => u.slug !== "learning-skills");
    expect(languageUnits.length).toBeGreaterThanOrEqual(44);

    let totalListening = 0;
    for (const unit of languageUnits) {
      const listeningInUnit = unit.lessons.flatMap((l) =>
        l.exercises.filter((e) => e.type === "listening"),
      );
      expect(
        listeningInUnit.length,
        `Unit "${unit.slug}" should have at least one listening exercise`,
      ).toBeGreaterThanOrEqual(1);

      for (const ex of listeningInUnit) {
        totalListening += 1;
        const parsed = exerciseSchema.safeParse(ex);
        expect(parsed.success, `Invalid listening exercise ${ex.id}`).toBe(true);
        if (ex.type === "listening") {
          expect(ex.audioText.trim().length).toBeGreaterThan(4);
          expect(ex.accepted.length).toBeGreaterThanOrEqual(1);
          expect(ex.promptUk.trim().length).toBeGreaterThan(4);
          expect((ex.promptEn ?? "").trim().length).toBeGreaterThan(4);
        }
      }
    }

    expect(totalListening).toBeGreaterThanOrEqual(44);
  });
});
