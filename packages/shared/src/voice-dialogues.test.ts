import { describe, expect, it } from "vitest";
import {
  CEFR_LEVELS,
  VOICE_DIALOGUE_SCENARIOS,
  findRecommendedVoiceScenario,
  findVoiceScenario,
  getVoiceScenariosByCefr,
  mapEnglishUnitToCefr,
  scoreTargetPhrases,
} from "./voice-dialogues.js";

describe("voice-dialogues", () => {
  it("provides 15 scenarios (3 per CEFR level A1..C1) with unique ids and valid fields", () => {
    expect(VOICE_DIALOGUE_SCENARIOS.length).toBe(15);
    const ids = new Set(VOICE_DIALOGUE_SCENARIOS.map((s) => s.id));
    expect(ids.size).toBe(15);

    for (const level of CEFR_LEVELS) {
      const list = getVoiceScenariosByCefr(level);
      expect(list.length).toBe(3);
    }

    for (const s of VOICE_DIALOGUE_SCENARIOS) {
      expect(s.titleUk.trim().length).toBeGreaterThan(2);
      expect(s.titleEn.trim().length).toBeGreaterThan(2);
      expect(s.situationUk.trim().length).toBeGreaterThan(5);
      expect(s.situationEn.trim().length).toBeGreaterThan(5);
      expect(s.openingLine.trim().length).toBeGreaterThan(5);
      expect(s.targetPhrases.length).toBeGreaterThanOrEqual(3);
      expect(s.fallbackReplies.length).toBeGreaterThanOrEqual(3);
      expect(findVoiceScenario(s.id)).toEqual(s);
    }
  });

  it("maps English units and fallback difficulties to CEFR levels", () => {
    expect(mapEnglishUnitToCefr("basics-1")).toBe("A1");
    expect(mapEnglishUnitToCefr("travel")).toBe("A2");
    expect(mapEnglishUnitToCefr("meetings-phone")).toBe("B1");
    expect(mapEnglishUnitToCefr("engineering-collaboration-en")).toBe("B2");
    expect(mapEnglishUnitToCefr("en-deep-business-it")).toBe("C1");
    expect(mapEnglishUnitToCefr("unknown-unit", 1)).toBe("A1");
    expect(mapEnglishUnitToCefr("unknown-unit", 4)).toBe("B2");
    expect(mapEnglishUnitToCefr(undefined, 5)).toBe("C1");
  });

  it("recommends a matching scenario for an English unit", () => {
    const s1 = findRecommendedVoiceScenario("basics-1");
    expect(s1.cefr).toBe("A1");
    const s2 = findRecommendedVoiceScenario("engineering-collaboration-en");
    expect(s2.id).toBe("pr-code-review");
    expect(s2.cefr).toBe("B2");
    const s3 = findRecommendedVoiceScenario("en-deep-business-it");
    expect(s3.cefr).toBe("C1");
  });

  it("scores target phrases case-insensitively", () => {
    const res = scoreTargetPhrases(
      "Excuse me, WHERE IS the metro station? Thank you!",
      ["excuse me", "where is", "how far", "thank you"],
    );
    expect(res.matched).toEqual(["excuse me", "where is", "thank you"]);
    expect(res.missing).toEqual(["how far"]);
  });
});
