import { describe, expect, it } from "vitest";
import { exerciseSchema, isKnownExerciseType } from "./exercises.js";
import { gradeExercise, normListeningText } from "./grade.js";
import { exerciseTypeLabel } from "./ux.js";

describe("listening exercise type", () => {
  const sample = {
    id: "en-listen-1",
    type: "listening" as const,
    promptUk: "Прослухай фразу та напиши її англійською",
    promptEn: "Listen to the phrase and type it in English",
    audioText: "Good morning, how are you?",
    accepted: ["Good morning, how are you?", "Good morning how are you"],
    lang: "en-US",
  };

  it("is registered as a known exercise type and passes Zod validation", () => {
    expect(isKnownExerciseType("listening")).toBe(true);
    const parsed = exerciseSchema.safeParse(sample);
    expect(parsed.success).toBe(true);
  });

  it("rejects listening exercise without audioText or accepted", () => {
    expect(
      exerciseSchema.safeParse({
        id: "bad-1",
        type: "listening",
        promptUk: "Прослухай",
        audioText: "",
        accepted: ["hello"],
      }).success,
    ).toBe(false);
    expect(
      exerciseSchema.safeParse({
        id: "bad-2",
        type: "listening",
        promptUk: "Прослухай",
        audioText: "Hello",
        accepted: [],
      }).success,
    ).toBe(false);
  });

  it("grades dictation answers with case, whitespace, and punctuation tolerance", () => {
    expect(gradeExercise(sample, "Good morning, how are you?").correct).toBe(true);
    expect(gradeExercise(sample, "  good morning how are you  ").correct).toBe(true);
    expect(gradeExercise(sample, "Good morning; how are you!").correct).toBe(true);
    expect(gradeExercise(sample, "Good evening, how are you?").correct).toBe(false);
    expect(gradeExercise(sample, "   ").correct).toBe(false);
  });

  it("normalizes punctuation in normListeningText", () => {
    expect(normListeningText("Yes, please; thank you!")).toBe("yes please thank you");
  });

  it("has localized exerciseTypeLabel in UK and EN", () => {
    expect(exerciseTypeLabel("listening", "uk")).toBe("Аудіювання");
    expect(exerciseTypeLabel("listening", "en")).toBe("Listening");
  });
});
