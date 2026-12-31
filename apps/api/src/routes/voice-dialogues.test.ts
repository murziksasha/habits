import { describe, expect, it } from "vitest";
import {
  VOICE_DIALOGUE_SCENARIOS,
  findVoiceScenario,
  scoreTargetPhrases,
} from "@eduforge/shared";
import { isVoiceDialoguesEnabled } from "./voice-dialogues.js";

describe("voice dialogues", () => {
  it("defaults VOICE_DIALOGUES_ENABLED to OFF", () => {
    delete process.env.VOICE_DIALOGUES_ENABLED;
    expect(isVoiceDialoguesEnabled()).toBe(false);
  });

  it("provides scenarios across CEFR levels A1 through C1 with scripted fallbacks", () => {
    const levels = new Set(VOICE_DIALOGUE_SCENARIOS.map((s) => s.cefr));
    expect([...levels].sort()).toEqual(["A1", "A2", "B1", "B2", "C1"]);
    for (const s of VOICE_DIALOGUE_SCENARIOS) {
      expect(s.fallbackReplies.length).toBeGreaterThanOrEqual(2);
      expect(findVoiceScenario(s.id)).toBeDefined();
    }
  });

  it("scores target phrase usage case-insensitively", () => {
    const res = scoreTargetPhrases(
      "Hi! I would like a flat white to go, please.",
      ["I would like", "please", "to go", "how much"],
    );
    expect(res.matched).toEqual(["I would like", "please", "to go"]);
    expect(res.missing).toEqual(["how much"]);
  });
});
