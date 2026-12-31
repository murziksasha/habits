import { afterEach, describe, expect, it } from "vitest";
import {
  gradeExplainParaphrase,
  gradeExplainWithOptionalAi,
  type ConceptRequirement,
} from "./explain-grade.js";

const origEnv = { ...process.env };
afterEach(() => {
  process.env = { ...origEnv };
});

const concepts: ConceptRequirement[] = [
  { labelUk: "ідемпотентність", labelEn: "idempotency", anyOf: ["ідемпотент", "idempoten", "повторн", "retry"] },
  { labelUk: "унікальний ключ", labelEn: "unique key", anyOf: ["ключ", "key", "токен", "token"] },
  { labelUk: "відсутність дублювання XP", labelEn: "no duplicate XP", anyOf: ["дубл", "двічі", "duplicate", "twice"] },
];

describe("gradeExplainParaphrase", () => {
  it("accepts a genuine paraphrase without verbatim wording", () => {
    const res = gradeExplainParaphrase(
      "Коли клієнт надсилає той самий ключ повторно, сервер не нараховує бали двічі.",
      concepts,
      { locale: "uk" },
    );
    expect(res.passed).toBe(true);
    expect(res.matchedCount).toBe(3);
    expect(res.missingConcepts).toEqual([]);
  });

  it("rejects too-short answers even if keywords are stuffed", () => {
    const res = gradeExplainParaphrase("idempotency key duplicate", concepts, { locale: "en" });
    expect(res.passed).toBe(false);
  });

  it("reports missing concepts when paraphrase is incomplete", () => {
    const res = gradeExplainParaphrase(
      "We attach a unique request key to every HTTP POST request we send to the API.",
      concepts,
      { locale: "en" },
    );
    expect(res.passed).toBe(false);
    expect(res.matchedConcepts).toEqual(["unique key"]);
    expect(res.missingConcepts).toEqual(["idempotency", "no duplicate XP"]);
  });

  it("keeps AI assist disabled by default", async () => {
    delete process.env.TUTOR_EXPLAIN_AI_ASSIST;
    const res = await gradeExplainWithOptionalAi(
      "If the client retries with the same key, the server will not award XP twice.",
      concepts,
      { locale: "en" },
    );
    expect(res.passed).toBe(true);
    expect(res.aiNote).toBeUndefined();
  });
});
