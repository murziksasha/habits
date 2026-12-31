import {
  pgTable,
  uuid,
  text,
  integer,
  boolean,
  real,
  timestamp,
  jsonb,
  uniqueIndex,
  index,
  varchar,
} from "drizzle-orm/pg-core";
import { users } from "./identity.js";
import { lessons } from "./learning.js";

export const lessonBookmarks = pgTable(
  "lesson_bookmarks",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    lessonId: uuid("lesson_id")
      .notNull()
      .references(() => lessons.id, { onDelete: "cascade" }),
    note: text("note").notNull().default(""),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex("lb_user_lesson").on(t.userId, t.lessonId),
    index("lesson_bookmarks_lesson_id_idx").on(t.lessonId),
  ],
);

export const shopPurchases = pgTable("shop_purchases", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  itemId: varchar("item_id", { length: 64 }).notNull(),
  costXp: integer("cost_xp").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (t) => [
  index("shop_purchases_user_id_idx").on(t.userId),
]);

export const userDailyQuests = pgTable(
  "user_daily_quests",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    questDate: varchar("quest_date", { length: 10 }).notNull(),
    questKey: varchar("quest_key", { length: 64 }).notNull(),
    progress: integer("progress").notNull().default(0),
    target: integer("target").notNull(),
    rewardXp: integer("reward_xp").notNull().default(0),
    completed: boolean("completed").notNull().default(false),
    claimed: boolean("claimed").notNull().default(false),
  },
  (t) => [uniqueIndex("udq_user_date_key").on(t.userId, t.questDate, t.questKey)],
);

export const studyNotes = pgTable(
  "study_notes",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    lessonId: uuid("lesson_id")
      .notNull()
      .references(() => lessons.id, { onDelete: "cascade" }),
    body: text("body").notNull().default(""),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex("sn_user_lesson").on(t.userId, t.lessonId),
    index("study_notes_lesson_id_idx").on(t.lessonId),
  ],
);

export const studySessions = pgTable("study_sessions", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  courseSlug: varchar("course_slug", { length: 32 }),
  durationSec: integer("duration_sec").notNull().default(0),
  note: varchar("note", { length: 255 }).notNull().default(""),
  startedAt: timestamp("started_at", { withTimezone: true }).defaultNow().notNull(),
  endedAt: timestamp("ended_at", { withTimezone: true }),
}, (t) => [
  index("study_sessions_user_id_idx").on(t.userId),
]);

/* ——— Flashcards / SRS ——— */

export const flashcardDecks = pgTable("flashcard_decks", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: varchar("slug", { length: 64 }).notNull().unique(),
  titleUk: varchar("title_uk", { length: 128 }).notNull(),
  titleEn: varchar("title_en", { length: 128 }).notNull().default(""),
  descriptionUk: text("description_uk").notNull().default(""),
  descriptionEn: text("description_en").notNull().default(""),
  courseSlug: varchar("course_slug", { length: 32 }),
  /** null = system deck */
  ownerUserId: uuid("owner_user_id").references(() => users.id, { onDelete: "cascade" }),
  isSystem: boolean("is_system").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (t) => [
  index("flashcard_decks_owner_user_id_idx").on(t.ownerUserId),
]);

export const flashcards = pgTable("flashcards", {
  id: uuid("id").defaultRandom().primaryKey(),
  deckId: uuid("deck_id")
    .notNull()
    .references(() => flashcardDecks.id, { onDelete: "cascade" }),
  front: text("front").notNull(),
  back: text("back").notNull(),
  hint: text("hint").notNull().default(""),
  tags: jsonb("tags").$type<string[]>().notNull().default([]),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (t) => [
  index("flashcards_deck_id_idx").on(t.deckId),
]);

export const flashcardStates = pgTable(
  "flashcard_states",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    cardId: uuid("card_id")
      .notNull()
      .references(() => flashcards.id, { onDelete: "cascade" }),
    /** SM-2 ease factor * 100 (default 250 = 2.5) */
    ease: integer("ease").notNull().default(250),
    intervalDays: integer("interval_days").notNull().default(0),
    repetitions: integer("repetitions").notNull().default(0),
    lapses: integer("lapses").notNull().default(0),
    nextReviewAt: timestamp("next_review_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    lastReviewedAt: timestamp("last_reviewed_at", { withTimezone: true }),
    lastRating: integer("last_rating"),
    fsrsStability: real("fsrs_stability"),
    fsrsDifficulty: real("fsrs_difficulty"),
    fsrsDueAt: timestamp("fsrs_due_at", { withTimezone: true }),
    scheduler: varchar("scheduler", { length: 16 }).notNull().default("sm2"),
  },
  (t) => [uniqueIndex("fcs_user_card").on(t.userId, t.cardId),
    index("flashcard_states_card_id_idx").on(t.cardId),
  ],
);

export const flashcardReviews = pgTable("flashcard_reviews", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  cardId: uuid("card_id")
    .notNull()
    .references(() => flashcards.id, { onDelete: "cascade" }),
  rating: integer("rating").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (t) => [
  index("flashcard_reviews_card_id_idx").on(t.cardId),
  index("flashcard_reviews_user_id_idx").on(t.userId),
]);

/* ——— AI tutor chat log ——— */

export const tutorMessages = pgTable("tutor_messages", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  role: varchar("role", { length: 16 }).notNull(),
  content: text("content").notNull(),
  courseSlug: varchar("course_slug", { length: 32 }),
  model: varchar("model", { length: 64 }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (t) => [
  index("tutor_messages_user_id_idx").on(t.userId),
]);

/* ——— Learning OS: placement, comments, milestones ——— */

export const circuitProjects = pgTable(
  "circuit_projects",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: varchar("title", { length: 255 }).notNull(),
    document: jsonb("document").notNull(),
    revision: integer("revision").notNull().default(1),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index("circuit_projects_user_idx").on(t.userId),
    index("circuit_projects_updated_idx").on(t.updatedAt),
  ],
);

/** Learner puzzle rating (Glicko-2), separate from game Elo in chess_ratings. */
