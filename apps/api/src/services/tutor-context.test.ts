import { describe, expect, it } from "vitest";
import { buildLessonTutorContext } from "./tutor-context.js";

describe("buildLessonTutorContext", () => {
  const sampleLesson = {
    id: "11111111-1111-4111-8111-111111111111",
    titleUk: "Умовні конструкції в TypeScript",
    titleEn: "Type Narrowing in TypeScript",
    contentJson: {
      introEn: "TypeScript narrows union types using typeof and in checks.",
      conceptCards: [
        { titleEn: "typeof guard", bodyEn: "Checks primitive types at runtime." },
      ],
    },
    exercisesJson: [
      {
        id: "ex-1",
        type: "mcq",
        promptEn: "Which operator checks a property on an object union?",
        options: ["in", "typeof", "void"],
        correctIndex: 0,
        answer: "SECRET_ANSWER_TOKEN",
        solution: "SECRET_SOLUTION_TOKEN",
      },
    ],
  };

  it("includes lesson title, concept cards, and exercise prompt in requested locale", () => {
    const ctx = buildLessonTutorContext(sampleLesson, {
      exerciseId: "ex-1",
      locale: "en",
    });
    expect(ctx).toContain("Type Narrowing in TypeScript");
    expect(ctx).toContain("typeof guard");
    expect(ctx).toContain("Which operator checks a property on an object union?");
  });

  it("never leaks answer keys or solutions into the tutor prompt", () => {
    const ctx = buildLessonTutorContext(sampleLesson, {
      exerciseId: "ex-1",
      locale: "en",
    });
    expect(ctx).not.toContain("SECRET_ANSWER_TOKEN");
    expect(ctx).not.toContain("SECRET_SOLUTION_TOKEN");
    expect(ctx).not.toContain("correctIndex");
  });
});
