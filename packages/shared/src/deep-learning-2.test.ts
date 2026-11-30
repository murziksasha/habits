import { describe, expect, it } from "vitest";
import { buildCalibration, normalizeConfidence } from "./calibration.js";
import {
  isFirstTry,
  isGraduatedReview,
  shouldTrackMistake,
  srsRatingFromOutcome,
} from "./exercise-srs.js";
import { buildUnitMasteryMap, lessonMasteryState } from "./unit-mastery.js";
import { countWords, gradeExplanation } from "./explain.js";
import { gradeExercise } from "./grade.js";
import { exerciseSchema, isKnownExerciseType } from "./exercises.js";

describe("calibration", () => {
  it("normalizes confidence", () => {
    expect(normalizeConfidence(3)).toBe(3);
    expect(normalizeConfidence("2")).toBe(2);
    expect(normalizeConfidence(7)).toBeNull();
    expect(normalizeConfidence(null)).toBeNull();
  });

  it("needs data below 5 rated answers", () => {
    const r = buildCalibration([{ confidence: 3, firstTry: true }]);
    expect(r.tipCode).toBe("need_data");
    expect(r.score).toBeNull();
  });

  it("detects overconfidence", () => {
    const rows = Array.from({ length: 6 }, (_, i) => ({ confidence: 3, firstTry: i < 2 }));
    const r = buildCalibration(rows);
    expect(r.tipCode).toBe("overconfident");
    expect(r.overconfidence).toBeCloseTo(4 / 6);
  });

  it("detects underconfidence and good calibration", () => {
    const under = buildCalibration(
      Array.from({ length: 5 }, () => ({ confidence: 1, firstTry: true })),
    );
    expect(under.tipCode).toBe("underconfident");
    const good = buildCalibration([
      ...Array.from({ length: 9 }, () => ({ confidence: 3, firstTry: true })),
      { confidence: 3, firstTry: false },
    ]);
    expect(good.tipCode).toBe("calibrated");
    expect(good.score).toBeGreaterThan(0.9);
  });
});

describe("exercise srs", () => {
  it("first try and mistake tracking", () => {
    expect(isFirstTry({ correct: true })).toBe(true);
    expect(isFirstTry({ correct: true, wrongAttempts: 1 })).toBe(false);
    expect(shouldTrackMistake({ correct: true })).toBe(false);
    expect(shouldTrackMistake({ correct: true, wrongAttempts: 2 })).toBe(true);
    expect(shouldTrackMistake({ correct: false })).toBe(true);
    expect(shouldTrackMistake({ correct: true, confidence: 1 })).toBe(true);
  });

  it("maps outcomes to SM-2 ratings", () => {
    expect(srsRatingFromOutcome({ correct: false })).toBe(1);
    expect(srsRatingFromOutcome({ correct: true, wrongAttempts: 1 })).toBe(2);
    expect(srsRatingFromOutcome({ correct: true, confidence: 1 })).toBe(2);
    expect(srsRatingFromOutcome({ correct: true })).toBe(3);
    expect(srsRatingFromOutcome({ correct: true, confidence: 3 })).toBe(4);
  });

  it("graduates after spaced reps", () => {
    expect(isGraduatedReview({ repetitions: 4, intervalDays: 30 })).toBe(true);
    expect(isGraduatedReview({ repetitions: 2, intervalDays: 30 })).toBe(false);
  });
});

describe("unit mastery map", () => {
  const now = new Date("2026-10-28T00:00:00Z");
  it("classifies lesson states", () => {
    expect(lessonMasteryState(null, null)).toBe("new");
    expect(lessonMasteryState({ attempts: 1, status: "available" }, null)).toBe("learning");
    expect(
      lessonMasteryState({ status: "completed", bestScore: 1, completedAt: now }, 95),
    ).toBe("mastered");
    expect(
      lessonMasteryState({ status: "completed", bestScore: 1, completedAt: now }, 40),
    ).toBe("fading");
  });

  it("summarizes units", () => {
    const map = buildUnitMasteryMap(
      [
        {
          slug: "u1",
          titleUk: "Юніт",
          lessons: [
            {
              id: "l1",
              slug: "a",
              titleUk: "A",
              progress: { status: "completed", bestScore: 1, attempts: 2, completedAt: now },
            },
            { id: "l2", slug: "b", titleUk: "B", progress: null },
          ],
        },
      ],
      now,
    );
    expect(map[0]!.completed).toBe(1);
    expect(map[0]!.total).toBe(2);
    expect(map[0]!.mastered).toBe(1);
    expect(map[0]!.avgRetentionPct).toBe(100);
    expect(map[0]!.state).toBe("learning");
    expect(map[0]!.lessons[1]!.state).toBe("new");
  });

  it("treats a fresh successful practice as remembered even when the first completion is old", () => {
    const first = new Date("2026-08-01T00:00:00Z");
    const recent = new Date("2026-10-28T00:00:00Z");
    const map = buildUnitMasteryMap(
      [
        {
          slug: "u1",
          titleUk: "Юніт",
          lessons: [
            {
              id: "l1",
              slug: "a",
              titleUk: "A",
              progress: {
                status: "completed",
                bestScore: 1,
                attempts: 3,
                completedAt: first,
                lastPracticedAt: recent,
                evidenceLevel: "self_verified",
              },
            },
          ],
        },
      ],
      recent,
    );
    expect(map[0]!.lessons[0]!.state).toBe("mastered");
    expect(map[0]!.lessons[0]!.retentionPct).toBe(100);
    expect(map[0]!.lessons[0]!.lastPracticedAt).toBe(recent.toISOString());
    expect(map[0]!.lessons[0]!.evidenceLevel).toBe("self_verified");
  });
});

describe("explain in your own words", () => {
  const ex = {
    id: "x1",
    type: "explain",
    promptUk: "Поясніть замикання",
    promptEn: "Explain closures",
    minWords: 8,
    keyIdeas: [
      { labelUk: "функція", labelEn: "function", anyOf: ["функці", "function"] },
      { labelUk: "зовнішні змінні", labelEn: "outer variables", anyOf: ["зовнішн", "outer"] },
      { labelUk: "після завершення", labelEn: "after return", anyOf: ["після", "after", "return"] },
    ],
  };

  it("is a known validated type", () => {
    expect(isKnownExerciseType("explain")).toBe(true);
    expect(exerciseSchema.safeParse(ex).success).toBe(true);
  });

  it("counts words", () => {
    expect(countWords("  one, two!  three ")).toBe(3);
  });

  it("passes with enough key ideas", () => {
    const g = gradeExplanation(
      "A closure is a function that keeps access to outer variables even after the outer function returns.",
      ex,
    );
    expect(g.correct).toBe(true);
    expect(g.missing).toEqual([]);
    expect(gradeExercise(ex, { text: "Замикання — це функція, яка памʼятає зовнішні змінні навіть після завершення." }).correct).toBe(true);
  });

  it("fails when too short or missing ideas", () => {
    expect(gradeExplanation("function outer", ex).tooShort).toBe(true);
    const g = gradeExercise(ex, "It is something about code that I do not really remember now at all.");
    expect(g.correct).toBe(false);
    expect((g.meta?.missing as string[]).length).toBeGreaterThan(0);
  });

  it("does not pass when one keyword is repeated to fill the word count", () => {
    const stuffed = gradeExplanation("electron ".repeat(20), {
      minWords: 20,
      keyIdeas: [{ labelUk: "електрон", labelEn: "electron", anyOf: ["electron", "електрон"] }],
    });
    expect(stuffed.correct).toBe(false);
    expect(stuffed.tooShort).toBe(true);
  });

  it("accepts a numeric restatement that never uses the planted stem", () => {
    const sampleUk =
      "9+1 = 10, тож частка входу 1/10. 18 пФ / 9 = 2 пФ. Обидва добутки дають 18·10⁻⁶ Ом·Ф. Помилка — поставити в наконечник 10 МОм і чекати ослаблення рівно 10, або підібрати ємність 18 пФ, таку саму, як на вході. Саме слово щуп фіксує модель цього уроку і відділяє її від характерної помилки, яку тут розібрано.";
    const sampleEn =
      "9+1 = 10, so the input keeps 1/10. 18 pF / 9 = 2 pF. Both products give 18·10⁻⁶ Ω·F. The mistake is to put 10 MΩ in the tip and expect an attenuation of exactly 10, or to choose 18 pF, the same capacitance as the input. The word probe names the model of this lesson and separates it from the mistake worked here.";
    const rubric = {
      keyIdeas: [{ labelUk: "щуп", labelEn: "probe", anyOf: ["щуп", "probe"] }],
      minWords: 20,
      passRatio: 1,
      sampleAnswers: [sampleUk, sampleEn],
    };
    const paraphrase =
      "Резистор 9 МОм стоїть послідовно з входом 1 МОм, тож 9+1 дає 10 і на вході лишається частка 1/10. Ємність 18 пФ ділиться на 9 і дає 2 пФ. Обидва добутки однакові. Межа в тому, що не можна ставити 10 МОм у верхнє плече або брати ємність 18 пФ, таку саму, як на вході приладу.";
    expect(paraphrase.includes("щуп")).toBe(false);
    expect(gradeExplanation(paraphrase, { keyIdeas: rubric.keyIdeas, minWords: 20, passRatio: 1 }).correct).toBe(false);
    const graded = gradeExplanation(paraphrase, rubric);
    expect(graded.correct).toBe(true);
    expect(graded.paraphrase).toBe(true);
    expect(graded.missing).toEqual([]);
    const viaGrade = gradeExercise(
      { id: "ee-probe", type: "explain", sampleAnswerUk: sampleUk, sampleAnswerEn: sampleEn, ...rubric },
      { text: paraphrase },
    );
    expect(viaGrade.correct).toBe(true);
    expect(viaGrade.meta?.paraphrase).toBe(true);
    expect(JSON.stringify(viaGrade.meta)).not.toContain("фіксує модель");
    expect(gradeExplanation(sampleUk, rubric).paraphrase).toBe(false);
    const cardinals =
      "Nine megohms sit in series with one megohm, so nine plus one makes ten and the input keeps one tenth. Eighteen picofarads divided by nine leave two picofarads. Both products agree. The limit is that ten megohms in the upper arm, or the same capacitance as the input, is outside this worked case.";
    expect(gradeExplanation(cardinals, rubric).correct).toBe(true);
    const bare = "9 1 10 18 2 9 1 10 18 2 9 10 18 2 1 9 10 2 9 1";
    expect(gradeExplanation(bare, rubric).correct).toBe(false);
    const cooking =
      "I boiled potatoes and carrots then added salt pepper and herbs before serving dinner to the family after a long walk outside tonight in the kitchen.";
    expect(gradeExplanation(cooking, rubric).correct).toBe(false);
  });

  it("treats a comma decimal and a dot decimal as the same worked number", () => {
    const rubric = {
      keyIdeas: [{ labelUk: "щуп", labelEn: "probe", anyOf: ["щуп", "probe"] }],
      minWords: 12,
      passRatio: 1,
      sampleAnswers: ["The first drop is 10,1 volts and the second drop is 2,5 volts in this divider example."],
    };
    const learner =
      "A divider example gives 10.1 volts on the first drop and 2.5 volts on the second drop of the worked case.";
    const graded = gradeExplanation(learner, rubric);
    expect(graded.correct).toBe(true);
    expect(graded.paraphrase).toBe(true);
  });

  it("accepts shared technical words and still rejects a pure synonym", () => {
    const sample = "A closure keeps the outer bindings after return so the function can read them later from the enclosing scope.";
    const rubric = {
      keyIdeas: [{ labelUk: "замикання", labelEn: "closure", anyOf: ["замик", "closure"] }],
      minWords: 12,
      passRatio: 1,
      sampleAnswers: [sample],
    };
    const reused =
      "The function keeps outer bindings after return and can read them later from the enclosing scope in this example.";
    expect(reused.includes("closure")).toBe(false);
    expect(gradeExplanation(reused, rubric).correct).toBe(true);
    const synonym =
      "An inner procedure retains caller links once the caller has finished running its body completely today.";
    expect(gradeExplanation(synonym, rubric).correct).toBe(false);
    expect(gradeExplanation(`${"electron ".repeat(20)}`, { ...rubric, minWords: 20, sampleAnswers: [sample] }).correct).toBe(false);
  });
});
