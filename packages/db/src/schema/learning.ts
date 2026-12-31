import {
  pgTable,
  pgEnum,
  uuid,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
  uniqueIndex,
  index,
  real,
  varchar,
} from "drizzle-orm/pg-core";
import { users } from "./identity.js";

export const coursePublishStatusEnum = pgEnum("course_publish_status", [
  "draft",
  "published",
  "archived",
]);

export const lessonStatusEnum = pgEnum("lesson_status", [
  "locked",
  "available",
  "completed",
]);

export const courses = pgTable("courses", {
  id: uuid("id").defaultRandom().primaryKey(),
  /** Free-form slug (CMS can create new courses; app registry still lists built-ins) */
  slug: varchar("slug", { length: 64 }).notNull().unique(),
  titleUk: varchar("title_uk", { length: 128 }).notNull(),
  titleEn: varchar("title_en", { length: 128 }).notNull().default(""),
  descriptionUk: text("description_uk").notNull(),
  descriptionEn: text("description_en").notNull().default(""),
  icon: varchar("icon", { length: 16 }).notNull(),
  color: varchar("color", { length: 16 }).notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  status: coursePublishStatusEnum("status").notNull().default("published"),
  /** Catalog group: code | deep | skill | chess */
  category: varchar("category", { length: 32 }).notNull().default("skill"),
  isVisible: boolean("is_visible").notNull().default(true),
  publishedAt: timestamp("published_at", { withTimezone: true }),
  /** seed | cms — seed may overwrite seed-owned courses */
  contentSource: varchar("content_source", { length: 16 }).notNull().default("seed"),
});

export const units = pgTable("units", {
  id: uuid("id").defaultRandom().primaryKey(),
  courseId: uuid("course_id")
    .notNull()
    .references(() => courses.id, { onDelete: "cascade" }),
  slug: varchar("slug", { length: 64 }).notNull(),
  titleUk: varchar("title_uk", { length: 128 }).notNull(),
  titleEn: varchar("title_en", { length: 128 }).notNull().default(""),
  sortOrder: integer("sort_order").notNull().default(0),
}, (t) => [
  index("units_course_id_idx").on(t.courseId),
]);

export const lessons = pgTable("lessons", {
  id: uuid("id").defaultRandom().primaryKey(),
  unitId: uuid("unit_id")
    .notNull()
    .references(() => units.id, { onDelete: "cascade" }),
  courseId: uuid("course_id")
    .notNull()
    .references(() => courses.id, { onDelete: "cascade" }),
  slug: varchar("slug", { length: 64 }).notNull(),
  titleUk: varchar("title_uk", { length: 128 }).notNull(),
  titleEn: varchar("title_en", { length: 128 }).notNull().default(""),
  sortOrder: integer("sort_order").notNull().default(0),
  baseXp: integer("base_xp").notNull().default(15),
  difficulty: integer("difficulty").notNull().default(1),
  isFree: boolean("is_free").notNull().default(false),
  /** Unit control test / exam lesson */
  isExam: boolean("is_exam").notNull().default(false),
  /** Pass bar 0..1 when isExam; null → app default 0.7 */
  passThreshold: real("pass_threshold"),
  /** Content revision. Rewritten electrical engineering lessons are version 2. */
  contentVersion: integer("content_version").notNull().default(1),
  exercises: jsonb("exercises").notNull().$type<unknown[]>().default([]),
}, (t) => [
  index("lessons_course_id_idx").on(t.courseId),
  index("lessons_unit_id_idx").on(t.unitId),
]);

export const userCourseProgress = pgTable(
  "user_course_progress",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    courseId: uuid("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),
    xp: integer("xp").notNull().default(0),
    level: integer("level").notNull().default(1),
    hearts: integer("hearts").notNull().default(5),
    heartsUpdatedAt: timestamp("hearts_updated_at", { withTimezone: true }).defaultNow(),
    completedLessons: integer("completed_lessons").notNull().default(0),
    lastLessonId: uuid("last_lesson_id"),
  },
  (t) => [uniqueIndex("ucp_user_course").on(t.userId, t.courseId),
    index("user_course_progress_course_id_idx").on(t.courseId),
  ],
);

export const userLessonProgress = pgTable(
  "user_lesson_progress",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    lessonId: uuid("lesson_id")
      .notNull()
      .references(() => lessons.id, { onDelete: "cascade" }),
    courseId: uuid("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),
    status: lessonStatusEnum("status").notNull().default("available"),
    bestScore: real("best_score").notNull().default(0),
    attempts: integer("attempts").notNull().default(0),
    evidenceLevel: varchar("evidence_level", { length: 32 }).notNull().default("insufficient_data"),
    lastSelfVerifiedAt: timestamp("last_self_verified_at", { withTimezone: true }),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    /** Latest successful pass. The first completion stays in completedAt. */
    lastPracticedAt: timestamp("last_practiced_at", { withTimezone: true }),
    /** Content version recorded when the learner passed. Null is historical version 1. */
    completedContentVersion: integer("completed_content_version"),
  },
  (t) => [
    uniqueIndex("ulp_user_lesson").on(t.userId, t.lessonId),
    index("ulp_user_course_status_idx").on(t.userId, t.courseId, t.status),
    index("ulp_course_completed_at_idx").on(t.courseId, t.completedAt),
    index("user_lesson_progress_lesson_id_idx").on(t.lessonId),
  ],
);

export const skillAttempts = pgTable(
  "skill_attempts",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    courseSlug: varchar("course_slug", { length: 64 }).notNull(),
    metrics: jsonb("metrics").notNull().$type<Record<string, unknown>>(),
    xpGained: integer("xp_gained").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index("skill_attempts_user_course_idx").on(t.userId, t.courseSlug),
    index("skill_attempts_user_created_idx").on(t.userId, t.createdAt),
    index("skill_attempts_user_created_id_idx").on(t.userId, t.createdAt, t.id),
  ],
);

export const certificates = pgTable(
  "certificates",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    courseId: uuid("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),
    code: varchar("code", { length: 32 }).notNull().unique(),
    titleUk: varchar("title_uk", { length: 200 }).notNull(),
    titleEn: varchar("title_en", { length: 200 }).notNull(),
    issuedAt: timestamp("issued_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex("cert_user_course").on(t.userId, t.courseId),
    index("certificates_course_id_idx").on(t.courseId),
  ],
);

/* ——— Classroom homework / assignments ——— */

export const placementResults = pgTable("placement_results", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  courseSlug: varchar("course_slug", { length: 64 }).notNull(),
  score: real("score").notNull().default(0),
  levelLabel: varchar("level_label", { length: 32 }).notNull().default("A1"),
  answers: jsonb("answers").$type<Record<string, unknown>>().notNull().default({}),
  recommendedUnitSlug: varchar("recommended_unit_slug", { length: 64 }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (t) => [
  index("placement_results_user_id_idx").on(t.userId),
]);

export const userUnitPlacements = pgTable(
  "user_unit_placements",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    courseId: uuid("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),
    unitId: uuid("unit_id")
      .notNull()
      .references(() => units.id, { onDelete: "cascade" }),
    /** "known" = placed out of this unit (0 XP); "start" = recommended entry unit */
    decision: varchar("decision", { length: 16 }).notNull(),
    placementResultId: uuid("placement_result_id").references(() => placementResults.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex("uup_user_unit").on(t.userId, t.unitId),
    index("uup_user_course_idx").on(t.userId, t.courseId),
    index("user_unit_placements_course_id_idx").on(t.courseId),
    index("user_unit_placements_placement_result_id_idx").on(t.placementResultId),
    index("user_unit_placements_unit_id_idx").on(t.unitId),
  ],
);

export const lessonComments = pgTable("lesson_comments", {
  id: uuid("id").defaultRandom().primaryKey(),
  lessonId: uuid("lesson_id")
    .notNull()
    .references(() => lessons.id, { onDelete: "cascade" }),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  body: text("body").notNull(),
  parentId: uuid("parent_id"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (t) => [
  index("lesson_comments_lesson_id_idx").on(t.lessonId),
  index("lesson_comments_user_id_idx").on(t.userId),
]);

export const learningMilestones = pgTable(
  "learning_milestones",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    code: varchar("code", { length: 64 }).notNull(),
    titleUk: varchar("title_uk", { length: 200 }).notNull(),
    titleEn: varchar("title_en", { length: 200 }).notNull().default(""),
    unlockedAt: timestamp("unlocked_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex("lm_user_code").on(t.userId, t.code)],
);

/* ——— Class playground team challenges ——— */

export const exerciseAttempts = pgTable(
  "exercise_attempts",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    lessonId: uuid("lesson_id")
      .notNull()
      .references(() => lessons.id, { onDelete: "cascade" }),
    exerciseId: varchar("exercise_id", { length: 128 }).notNull(),
    exerciseType: varchar("exercise_type", { length: 32 }).notNull().default(""),
    correct: boolean("correct").notNull(),
    firstTry: boolean("first_try").notNull(),
    firstCheckPassed: boolean("first_check_passed").notNull().default(false),
    wrongAttempts: integer("wrong_attempts").notNull().default(0),
    hintsUsed: integer("hints_used").notNull().default(0),
    solutionRevealed: boolean("solution_revealed").notNull().default(false),
    practiceMode: varchar("practice_mode", { length: 32 }).notNull().default("guided"),
    verificationMethod: varchar("verification_method", { length: 32 }).notNull().default("lesson"),
    dataSource: varchar("data_source", { length: 32 }).notNull().default("curated"),
    feedbackCategory: varchar("feedback_category", { length: 32 }),
    exerciseVersion: varchar("exercise_version", { length: 32 }).notNull().default("1"),
    variantId: varchar("variant_id", { length: 64 }),
    confidence: integer("confidence"),
    source: varchar("source", { length: 16 }).notNull().default("lesson"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("exercise_attempts_user_created_idx").on(t.userId, t.createdAt),
    index("exercise_attempts_lesson_id_idx").on(t.lessonId),
  ],
);

/**
 * Server-governed self-verification sessions (SPEC Wave 1).
 * Records learner's first answer before disclosing verification/grading results.
 */

export const selfVerificationSessions = pgTable(
  "self_verification_sessions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    courseSlug: varchar("course_slug", { length: 64 }).notNull(),
    lessonSlug: varchar("lesson_slug", { length: 128 }).notNull(),
    exerciseIndex: integer("exercise_index").notNull().default(0),
    datasetVersion: varchar("dataset_version", { length: 64 }).notNull().default("1"),
    firstAnswerSubmitted: text("first_answer_submitted").notNull().default(""),
    passed: boolean("passed").notNull().default(false),
    evidenceLevel: varchar("evidence_level", { length: 32 }).notNull().default("insufficient_data"),
    feedbackCategory: varchar("feedback_category", { length: 32 }).notNull().default("knowledge_gap"),
    meta: jsonb("meta").$type<Record<string, unknown>>().notNull().default({}),
    submittedAt: timestamp("submitted_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index("svs_user_course_lesson_idx").on(t.userId, t.courseSlug, t.lessonSlug),
    index("svs_user_created_idx").on(t.userId, t.createdAt),
  ],
);

/** Exercise-level spaced repetition ("mistake notebook"), SM-2 state from `@eduforge/shared` srs. */

export const exerciseReviews = pgTable(
  "exercise_reviews",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    lessonId: uuid("lesson_id")
      .notNull()
      .references(() => lessons.id, { onDelete: "cascade" }),
    exerciseId: varchar("exercise_id", { length: 128 }).notNull(),
    ease: integer("ease").notNull().default(250),
    intervalDays: integer("interval_days").notNull().default(0),
    repetitions: integer("repetitions").notNull().default(0),
    lapses: integer("lapses").notNull().default(0),
    dueAt: timestamp("due_at", { withTimezone: true }).defaultNow().notNull(),
    lastReviewedAt: timestamp("last_reviewed_at", { withTimezone: true }),
    fsrsStability: real("fsrs_stability"),
    fsrsDifficulty: real("fsrs_difficulty"),
    fsrsDueAt: timestamp("fsrs_due_at", { withTimezone: true }),
    scheduler: varchar("scheduler", { length: 16 }).notNull().default("sm2"),
    /** Why the row exists when not a direct miss, e.g. "theme_sibling" (chess). */
    reason: varchar("reason", { length: 32 }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex("exercise_reviews_user_ex_uq").on(t.userId, t.lessonId, t.exerciseId),
    index("exercise_reviews_user_due_idx").on(t.userId, t.dueAt),
    index("exercise_reviews_lesson_id_idx").on(t.lessonId),
  ],
);

/** Saved user personal SPICE circuit projects */
