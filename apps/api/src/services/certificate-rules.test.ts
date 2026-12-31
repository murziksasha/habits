import { describe, expect, it } from "vitest";
import {
  evaluateCertificateEligibility,
  findCourseCapstoneLessons,
  isCapstoneLesson,
  isCertRequireCapstoneEnabled,
  isFullCourseComplete,
  lessonCountsAsCurrentMastery,
} from "./certificate-rules.js";

describe("isFullCourseComplete", () => {
  it("rejects empty course", () => {
    expect(isFullCourseComplete([], [])).toBe(false);
  });

  it("requires every lesson including exams", () => {
    const lessons = ["l1", "l2", "exam"];
    expect(isFullCourseComplete(lessons, ["l1", "l2"])).toBe(false);
    expect(isFullCourseComplete(lessons, ["l1", "l2", "exam"])).toBe(true);
  });

  it("is not satisfied by 70% progress", () => {
    const lessons = Array.from({ length: 10 }, (_, i) => `l${i}`);
    const seven = lessons.slice(0, 7);
    expect(isFullCourseComplete(lessons, seven)).toBe(false);
    expect(isFullCourseComplete(lessons, lessons)).toBe(true);
  });

  it("ignores extra completed ids not in course", () => {
    expect(isFullCourseComplete(["a", "b"], ["a", "b", "other"])).toBe(true);
  });

  it("requires the current content version for rewritten lessons", () => {
    expect(lessonCountsAsCurrentMastery({ status: "completed", lessonContentVersion: 1, completedContentVersion: null })).toBe(true);
    expect(lessonCountsAsCurrentMastery({ status: "completed", lessonContentVersion: 2, completedContentVersion: null })).toBe(false);
    expect(lessonCountsAsCurrentMastery({ status: "completed", lessonContentVersion: 2, completedContentVersion: 2 })).toBe(true);
    expect(lessonCountsAsCurrentMastery({ status: "available", lessonContentVersion: 2, completedContentVersion: 2 })).toBe(false);
  });
});

describe("capstone detection & certificate eligibility", () => {
  const lessons = [
    { id: "l1", slug: "intro", titleUk: "Вступ", titleEn: "Intro", exercises: [{ type: "mcq" }] },
    { id: "l2", slug: "tsc-capstone-util", titleUk: "Підсумковий проєкт: утиліта", titleEn: "Capstone: typed utility", exercises: [{ type: "code_project" }] },
  ];

  it("detects capstone lessons generically by slug, title, or code_project exercise", () => {
    expect(isCapstoneLesson(lessons[0]!)).toBe(false);
    expect(isCapstoneLesson(lessons[1]!)).toBe(true);
    expect(
      isCapstoneLesson({ id: "x", slug: "final-project", titleUk: "Урок", titleEn: "Lesson", exercises: [] }),
    ).toBe(true);
    expect(
      isCapstoneLesson({ id: "y", slug: "unit-5-lab", titleUk: "Проєкт", titleEn: "Project", exercises: [{ type: "code_project" }] }),
    ).toBe(true);
    expect(findCourseCapstoneLessons(lessons).map((l) => l.id)).toEqual(["l2"]);
  });

  it("defaults CERT_REQUIRE_CAPSTONE to off", () => {
    expect(isCertRequireCapstoneEnabled({})).toBe(false);
    expect(isCertRequireCapstoneEnabled({ CERT_REQUIRE_CAPSTONE: "0" })).toBe(false);
    expect(isCertRequireCapstoneEnabled({ CERT_REQUIRE_CAPSTONE: "1" })).toBe(true);
  });

  it("allows certificate when requireCapstone=false even if capstone score is below threshold", () => {
    const progress = new Map([
      ["l1", { status: "completed", bestScore: 1 }],
      ["l2", { status: "completed", bestScore: 0.5 }],
    ]);
    const res = evaluateCertificateEligibility({
      lessons,
      progressByLessonId: progress,
      requireCapstone: false,
    });
    expect(res.complete).toBe(true);
    expect(res.capstoneRequired).toBe(false);
    expect(res.capstoneLesson?.titleEn).toBe("Capstone: typed utility");
  });

  it("blocks certificate when requireCapstone=true and capstone score is below pass threshold", () => {
    const progress = new Map([
      ["l1", { status: "completed", bestScore: 1 }],
      ["l2", { status: "completed", bestScore: 0.5 }],
    ]);
    const res = evaluateCertificateEligibility({
      lessons,
      progressByLessonId: progress,
      requireCapstone: true,
    });
    expect(res.complete).toBe(false);
    expect(res.capstoneRequired).toBe(true);
    expect(res.capstonePassed).toBe(false);
  });

  it("issues certificate when requireCapstone=true and capstone passes threshold", () => {
    const progress = new Map([
      ["l1", { status: "completed", bestScore: 0.9 }],
      ["l2", { status: "completed", bestScore: 0.85 }],
    ]);
    const res = evaluateCertificateEligibility({
      lessons,
      progressByLessonId: progress,
      requireCapstone: true,
    });
    expect(res.complete).toBe(true);
    expect(res.capstoneRequired).toBe(true);
    expect(res.capstonePassed).toBe(true);
    expect(res.capstoneLesson).toEqual({
      id: "l2",
      titleUk: "Підсумковий проєкт: утиліта",
      titleEn: "Capstone: typed utility",
    });
  });

  it("does not block courses without any capstone lesson even when requireCapstone=true", () => {
    const plainLessons = [lessons[0]!];
    const progress = new Map([["l1", { status: "completed", bestScore: 0.8 }]]);
    const res = evaluateCertificateEligibility({
      lessons: plainLessons,
      progressByLessonId: progress,
      requireCapstone: true,
    });
    expect(res.complete).toBe(true);
    expect(res.capstoneRequired).toBe(false);
    expect(res.capstoneLesson).toBeNull();
  });
});
