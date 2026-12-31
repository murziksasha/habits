import { describe, expect, it, vi } from "vitest";

vi.mock("../db.js", () => ({ db: {} }));

const { planExerciseLearning, reviewSessionXp, clampWrongAttempts } = await import(
  "./exercise-learning.js"
);

const now = new Date("2026-10-28T10:00:00Z");
const replayable = () => true;

describe("exercise learning planner", () => {
  it("logs attempts with firstTry + confidence, skips concept", () => {
    const { attempts } = planExerciseLearning(
      [
        { lessonId: "L", exerciseId: "a", type: "mcq", correct: true, confidence: 3 },
        { lessonId: "L", exerciseId: "b", type: "mcq", correct: true, wrongAttempts: 2 },
        { lessonId: "L", exerciseId: "c", type: "concept", correct: true },
      ],
      new Map(),
      now,
      { replayable },
    );
    expect(attempts).toHaveLength(2);
    expect(attempts[0]).toMatchObject({
      firstTry: true,
      firstCheckPassed: true,
      confidence: 3,
      hintsUsed: 0,
      solutionRevealed: false,
      practiceMode: "guided",
      verificationMethod: "lesson",
    });
    expect(attempts[1]).toMatchObject({
      firstTry: false,
      firstCheckPassed: false,
      wrongAttempts: 2,
      confidence: null,
      feedbackCategory: "accepted_alternative",
    });
  });

  it("tracks new mistakes due now and leaves clean answers alone", () => {
    const { reviews } = planExerciseLearning(
      [
        { lessonId: "L", exerciseId: "a", type: "mcq", correct: true },
        { lessonId: "L", exerciseId: "b", type: "mcq", correct: true, wrongAttempts: 1 },
      ],
      new Map(),
      now,
      { replayable },
    );
    expect(reviews).toHaveLength(1);
    expect(reviews[0]).toMatchObject({ exerciseId: "b", isNew: true });
    expect(reviews[0]!.dueAt.getTime()).toBe(now.getTime());
  });

  it("advances existing review on a clean answer", () => {
    const existing = new Map([["L:a", { ease: 250, intervalDays: 1, repetitions: 1, lapses: 0 }]]);
    const { reviews } = planExerciseLearning(
      [{ lessonId: "L", exerciseId: "a", type: "mcq", correct: true, confidence: 3 }],
      existing,
      now,
      { replayable },
    );
    expect(reviews[0]!.isNew).toBe(false);
    expect(reviews[0]!.repetitions).toBe(2);
    expect(reviews[0]!.dueAt.getTime()).toBeGreaterThan(now.getTime());
  });

  it("does not track non-replayable exercises", () => {
    const { reviews } = planExerciseLearning(
      [{ lessonId: "L", exerciseId: "v", type: "typing", correct: false }],
      new Map(),
      now,
      { replayable: () => false },
    );
    expect(reviews).toHaveLength(0);
  });

  it("caps review XP per session and per day", () => {
    expect(reviewSessionXp(3, 0)).toBe(6);
    expect(reviewSessionXp(50, 0)).toBe(20);
    expect(reviewSessionXp(10, 50)).toBe(10);
    expect(reviewSessionXp(10, 60)).toBe(0);
    expect(clampWrongAttempts("x")).toBe(0);
    expect(clampWrongAttempts(99)).toBe(20);
  });

  it("computes FSRS shadow fields while keeping SM-2 dueAt when scheduler is sm2", () => {
    const existing = new Map([
      [
        "L:a",
        {
          ease: 250,
          intervalDays: 1,
          repetitions: 1,
          lapses: 0,
          fsrsStability: 2.4,
          fsrsDifficulty: 4.93,
          lastReviewedAt: new Date("2026-10-26T10:00:00Z"),
        },
      ],
    ]);
    const sm2Only = planExerciseLearning(
      [{ lessonId: "L", exerciseId: "a", type: "mcq", correct: true, confidence: 3 }],
      existing,
      now,
      { replayable },
    );
    const shadow = planExerciseLearning(
      [{ lessonId: "L", exerciseId: "a", type: "mcq", correct: true, confidence: 3 }],
      existing,
      now,
      {
        replayable,
        fsrs: { scheduler: "sm2", computeFsrs: true, targetRetention: 0.9 },
      },
    );
    expect(shadow.reviews[0]!.dueAt.getTime()).toBe(sm2Only.reviews[0]!.dueAt.getTime());
    expect(shadow.reviews[0]!.scheduler).toBe("sm2");
    expect(shadow.reviews[0]!.fsrsStability).toBeGreaterThan(2.4);
    expect(shadow.reviews[0]!.fsrsDifficulty).toBeGreaterThan(0);
    expect(shadow.reviews[0]!.fsrsDueAt).toBeInstanceOf(Date);
  });

  it("schedules dueAt using FSRS when user is in the fsrs cohort", () => {
    const existing = new Map([
      [
        "L:a",
        {
          ease: 250,
          intervalDays: 1,
          repetitions: 1,
          lapses: 0,
          fsrsStability: 2.4,
          fsrsDifficulty: 4.93,
          lastReviewedAt: new Date("2026-10-25T10:00:00Z"),
        },
      ],
    ]);
    const active = planExerciseLearning(
      [{ lessonId: "L", exerciseId: "a", type: "mcq", correct: true, confidence: 3 }],
      existing,
      now,
      {
        replayable,
        fsrs: { scheduler: "fsrs", computeFsrs: true, targetRetention: 0.9 },
      },
    );
    expect(active.reviews[0]!.scheduler).toBe("fsrs");
    expect(active.reviews[0]!.dueAt.getTime()).toBe(active.reviews[0]!.fsrsDueAt!.getTime());
    expect(active.reviews[0]!.intervalDays).toBeGreaterThanOrEqual(1);
  });
});
