import { describe, expect, it } from "vitest";
import {
  adaptiveScore,
  DEFAULT_ADAPTIVE_WEIGHTS,
  loadAdaptiveWeights,
  pickAdaptiveCandidates,
  placementHrefForCourse,
  rankByAdaptive,
  shouldShowPlacementCta,
  suggestAdaptiveNextStep,
} from "./adaptive-next.js";

describe("loadAdaptiveWeights", () => {
  it("returns defaults when unset", () => {
    expect(loadAdaptiveWeights({})).toEqual(DEFAULT_ADAPTIVE_WEIGHTS);
  });

  it("merges numeric overrides only", () => {
    const w = loadAdaptiveWeights({
      ADAPTIVE_WEIGHTS_JSON: JSON.stringify({ isWeak: 2.5, junk: 1, basePriority: "nope" }),
    });
    expect(w.isWeak).toBe(2.5);
    expect(w.basePriority).toBe(DEFAULT_ADAPTIVE_WEIGHTS.basePriority);
  });

  it("falls back on invalid JSON", () => {
    expect(loadAdaptiveWeights({ ADAPTIVE_WEIGHTS_JSON: "{not json" })).toEqual(
      DEFAULT_ADAPTIVE_WEIGHTS,
    );
  });
});

describe("adaptiveScore", () => {
  it("boosts weak items", () => {
    const weak = adaptiveScore({
      lastMastery: 0.2,
      attempts: 5,
      streakDays: 3,
      daysInactive: 1,
      isWeak: true,
      isExam: false,
      basePriority: 10,
    });
    const strong = adaptiveScore({
      lastMastery: 0.95,
      attempts: 1,
      streakDays: 3,
      daysInactive: 0,
      isWeak: false,
      isExam: false,
      basePriority: 10,
    });
    expect(weak).toBeGreaterThan(strong);
  });

  it("scores exams above an otherwise equal item", () => {
    const exam = adaptiveScore({
      lastMastery: 0.5,
      attempts: 1,
      streakDays: 0,
      daysInactive: 0,
      isWeak: false,
      isExam: true,
      basePriority: 12,
    });
    const plain = adaptiveScore({
      lastMastery: 0.5,
      attempts: 1,
      streakDays: 0,
      daysInactive: 0,
      isWeak: false,
      isExam: false,
      basePriority: 12,
    });
    expect(exam).toBeGreaterThan(plain);
  });
});

describe("rankByAdaptive", () => {
  it("orders by score", () => {
    const ranked = rankByAdaptive(
      [
        { id: "a", priority: 5 },
        { id: "b", priority: 15 },
      ],
      (item) => ({
        lastMastery: 0.5,
        attempts: 1,
        streakDays: 0,
        daysInactive: 0,
        isWeak: item.id === "a",
        isExam: false,
        basePriority: item.priority,
      }),
      DEFAULT_ADAPTIVE_WEIGHTS,
    );
    expect(ranked[0]!.id).toBeDefined();
    expect(ranked[0]!.adaptiveScore).toBeGreaterThanOrEqual(ranked[1]!.adaptiveScore);
  });
});

describe("placement CTA helpers", () => {
  it("shows placement CTA on large featured courses and courses with >= 12 lessons", () => {
    expect(shouldShowPlacementCta("sql_fundamentals", 5)).toBe(true);
    expect(shouldShowPlacementCta("js_fundamentals", 5)).toBe(true);
    expect(shouldShowPlacementCta("chess", 5)).toBe(true);
    expect(shouldShowPlacementCta("english", 5)).toBe(true);
    expect(shouldShowPlacementCta("programming", 5)).toBe(true);
    expect(shouldShowPlacementCta("git_workflows", 12)).toBe(true);
    expect(shouldShowPlacementCta("git_workflows", 6)).toBe(false);
  });

  it("maps course slugs to their placement quiz routes", () => {
    expect(placementHrefForCourse("english")).toBe("/placement");
    expect(placementHrefForCourse("programming")).toBe("/placement/programming");
    expect(placementHrefForCourse("sql_fundamentals")).toBe("/placement/sql_fundamentals");
    expect(placementHrefForCourse("chess")).toBe("/placement/chess");
  });
});

describe("suggestAdaptiveNextStep & pickAdaptiveCandidates", () => {
  const units = [
    {
      lessons: [
        { id: "l1", titleUk: "Урок 1", titleEn: "Lesson 1", status: "completed", bestScore: 0.55, completedAt: "2026-12-01T10:00:00Z" },
        { id: "l2", titleUk: "Урок 2", titleEn: "Lesson 2", status: "completed", bestScore: 0.6, completedAt: "2026-12-02T10:00:00Z" },
        { id: "l3", titleUk: "Урок 3", titleEn: "Lesson 3", status: "available", bestScore: 0 },
      ],
    },
    {
      lessons: [
        { id: "l4", titleUk: "Урок 4", titleEn: "Lesson 4", status: "available", bestScore: 0 },
      ],
    },
  ];

  it("suggests reviewing a weak lesson when recent accuracy is below 70%", () => {
    const candidates = pickAdaptiveCandidates(units);
    const suggestion = suggestAdaptiveNextStep(candidates);
    expect(suggestion.mode).toBe("review");
    expect(suggestion.difficultyDelta).toBe(-1);
    expect(suggestion.recommendedLesson?.id).toBe("l1");
    expect(suggestion.recentAccuracy).toBeCloseTo(0.575, 3);
  });

  it("suggests skipping ahead when recent accuracy across >= 3 lessons is >= 92%", () => {
    const strongUnits = [
      {
        lessons: [
          { id: "l1", titleUk: "Урок 1", titleEn: "Lesson 1", status: "completed", bestScore: 0.95, completedAt: "2026-12-01T10:00:00Z" },
          { id: "l2", titleUk: "Урок 2", titleEn: "Lesson 2", status: "completed", bestScore: 1.0, completedAt: "2026-12-02T10:00:00Z" },
          { id: "l3", titleUk: "Урок 3", titleEn: "Lesson 3", status: "completed", bestScore: 0.92, completedAt: "2026-12-03T10:00:00Z" },
          { id: "l4", titleUk: "Урок 4", titleEn: "Lesson 4", status: "available", bestScore: 0 },
        ],
      },
      {
        lessons: [
          { id: "l5", titleUk: "Урок 5", titleEn: "Lesson 5", status: "available", bestScore: 0 },
        ],
      },
    ];
    const suggestion = suggestAdaptiveNextStep(pickAdaptiveCandidates(strongUnits));
    expect(suggestion.mode).toBe("skip_ahead");
    expect(suggestion.difficultyDelta).toBe(1);
    expect(suggestion.recommendedLesson?.id).toBe("l5");
  });

  it("keeps steady pace for mid-range accuracy", () => {
    const suggestion = suggestAdaptiveNextStep({
      recentScores: [0.82, 0.85, 0.8],
      nextLesson: { id: "l4", titleUk: "Урок 4", titleEn: "Lesson 4" },
      skipAheadLesson: { id: "l5", titleUk: "Урок 5", titleEn: "Lesson 5" },
      reviewLesson: null,
    });
    expect(suggestion.mode).toBe("steady");
    expect(suggestion.difficultyDelta).toBe(0);
    expect(suggestion.recommendedLesson?.id).toBe("l4");
  });
});
