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
  smallint,
  varchar,
} from "drizzle-orm/pg-core";
import { users } from "./identity.js";
import { lessons } from "./learning.js";

export const chessGameStatusEnum = pgEnum("chess_game_status", [
  "waiting",
  "active",
  "finished",
  "aborted",
]);

export const chessRatings = pgTable("chess_ratings", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" })
    .unique(),
  elo: integer("elo").notNull().default(1000),
  gamesPlayed: integer("games_played").notNull().default(0),
  wins: integer("wins").notNull().default(0),
  losses: integer("losses").notNull().default(0),
  draws: integer("draws").notNull().default(0),
  ratedGamesToday: integer("rated_games_today").notNull().default(0),
  ratedGamesDate: varchar("rated_games_date", { length: 10 }),
});

export const chessGames = pgTable(
  "chess_games",
  {
  id: uuid("id").defaultRandom().primaryKey(),
  whiteId: uuid("white_id").references(() => users.id, { onDelete: "set null" }),
  blackId: uuid("black_id").references(() => users.id, { onDelete: "set null" }),
  fen: text("fen").notNull(),
  pgn: text("pgn").notNull().default(""),
  status: chessGameStatusEnum("status").notNull().default("waiting"),
  timeControl: varchar("time_control", { length: 16 }).notNull(),
  rated: boolean("rated").notNull().default(true),
  result: varchar("result", { length: 16 }),
  whiteTimeMs: integer("white_time_ms").notNull(),
  blackTimeMs: integer("black_time_ms").notNull(),
  lastMoveAt: timestamp("last_move_at", { withTimezone: true }),
  whiteEloBefore: integer("white_elo_before"),
  blackEloBefore: integer("black_elo_before"),
  whiteEloDelta: integer("white_elo_delta"),
  blackEloDelta: integer("black_elo_delta"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  finishedAt: timestamp("finished_at", { withTimezone: true }),
  /** "startpos" or a FEN; with `pgn`/`moves` it rebuilds the full history. */
  startFen: text("start_fen").notNull().default("startpos"),
  /** [{ san, uci, fen, clockMs? }] */
  moves: jsonb("moves").$type<{ san: string; uci: string; fen: string; clockMs?: number }[]>().notNull().default([]),
  /** online | bot | endgame | opening */
  kind: varchar("kind", { length: 16 }).notNull().default("online"),
  botLevel: varchar("bot_level", { length: 16 }),
  termination: varchar("termination", { length: 24 }),
  drawOfferBy: uuid("draw_offer_by"),
  drawOfferPly: integer("draw_offer_ply"),
  lastDrawOfferPlyWhite: integer("last_draw_offer_ply_white"),
  lastDrawOfferPlyBlack: integer("last_draw_offer_ply_black"),
  /** null | pending | done | skipped */
  analysisStatus: varchar("analysis_status", { length: 16 }),
  },
  (t) => [
    index("chess_games_white_idx").on(t.whiteId),
    index("chess_games_black_idx").on(t.blackId),
    index("chess_games_status_idx").on(t.status),
  ],
);

export const tournamentStatusEnum = pgEnum("tournament_status", [
  "draft",
  "registration",
  "active",
  "finished",
  "cancelled",
]);

export const tournaments = pgTable("tournaments", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: varchar("slug", { length: 64 }).notNull().unique(),
  titleUk: varchar("title_uk", { length: 128 }).notNull(),
  titleEn: varchar("title_en", { length: 128 }).notNull().default(""),
  descriptionUk: text("description_uk").notNull().default(""),
  hostUserId: uuid("host_user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  status: tournamentStatusEnum("status").notNull().default("registration"),
  timeControl: varchar("time_control", { length: 16 }).notNull().default("5+0"),
  maxPlayers: integer("max_players").notNull().default(16),
  currentRound: integer("current_round").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  startsAt: timestamp("starts_at", { withTimezone: true }),
}, (t) => [
  index("tournaments_host_user_id_idx").on(t.hostUserId),
]);

export const tournamentPlayers = pgTable(
  "tournament_players",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    tournamentId: uuid("tournament_id")
      .notNull()
      .references(() => tournaments.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    score: real("score").notNull().default(0),
    seed: integer("seed").notNull().default(0),
    joinedAt: timestamp("joined_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex("tp_tournament_user").on(t.tournamentId, t.userId),
    index("tournament_players_user_id_idx").on(t.userId),
  ],
);

export const tournamentPairings = pgTable("tournament_pairings", {
  id: uuid("id").defaultRandom().primaryKey(),
  tournamentId: uuid("tournament_id")
    .notNull()
    .references(() => tournaments.id, { onDelete: "cascade" }),
  round: integer("round").notNull(),
  whiteId: uuid("white_id").references(() => users.id),
  blackId: uuid("black_id").references(() => users.id),
  gameId: uuid("game_id").references(() => chessGames.id),
  result: varchar("result", { length: 16 }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (t) => [
  index("tournament_pairings_black_id_idx").on(t.blackId),
  index("tournament_pairings_game_id_idx").on(t.gameId),
  index("tournament_pairings_tournament_id_idx").on(t.tournamentId),
  index("tournament_pairings_white_id_idx").on(t.whiteId),
]);

/* ——— B2B / Schools ——— */

export const chessPuzzleRatingsUser = pgTable("chess_puzzle_ratings_user", {
  userId: uuid("user_id")
    .primaryKey()
    .references(() => users.id, { onDelete: "cascade" }),
  rating: real("rating").notNull().default(1200),
  rd: real("rd").notNull().default(350),
  volatility: real("volatility").notNull().default(0.06),
  attempts: integer("attempts").notNull().default(0),
  placed: boolean("placed").notNull().default(false),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

/** Per-puzzle rating; seeded by sync-content (insert only), updated by the daily batch. */

export const chessPuzzleStats = pgTable(
  "chess_puzzle_stats",
  {
    exerciseId: varchar("exercise_id", { length: 128 }).primaryKey(),
    lessonId: uuid("lesson_id").references(() => lessons.id, { onDelete: "set null" }),
    rating: real("rating").notNull(),
    rd: real("rd").notNull().default(150),
    volatility: real("volatility").notNull().default(0.06),
    themes: text("themes").array().notNull().default([]),
    attempts: integer("attempts").notNull().default(0),
    firstTrySolves: integer("first_try_solves").notNull().default(0),
    ratedAt: timestamp("rated_at", { withTimezone: true }),
  },
  (t) => [index("chess_puzzle_stats_rating_idx").on(t.rating),
    index("chess_puzzle_stats_lesson_id_idx").on(t.lessonId),
  ],
);

export const chessPuzzleAttempts = pgTable(
  "chess_puzzle_attempts",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    exerciseId: varchar("exercise_id", { length: 128 }).notNull(),
    lessonId: uuid("lesson_id").references(() => lessons.id, { onDelete: "set null" }),
    result: real("result").notNull(),
    firstAttempt: boolean("first_attempt").notNull().default(true),
    hintsUsed: smallint("hints_used").notNull().default(0),
    themes: text("themes").array().notNull().default([]),
    ratingBefore: real("rating_before"),
    ratingAfter: real("rating_after"),
    puzzleRating: real("puzzle_rating"),
    puzzleRd: real("puzzle_rd"),
    msSpent: integer("ms_spent"),
    batchedAt: timestamp("batched_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index("chess_puzzle_attempts_user_idx").on(t.userId, t.createdAt.desc()),
    index("chess_puzzle_attempts_batch_idx").on(t.batchedAt, t.firstAttempt),
    index("chess_puzzle_attempts_lesson_id_idx").on(t.lessonId),
  ],
);

export const chessGameAnnotations = pgTable(
  "chess_game_annotations",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    gameId: uuid("game_id")
      .notNull()
      .references(() => chessGames.id, { onDelete: "cascade" }),
    ply: integer("ply").notNull(),
    evalBeforeCp: integer("eval_before_cp"),
    evalAfterCp: integer("eval_after_cp"),
    bestUci: varchar("best_uci", { length: 8 }),
    bestSan: varchar("best_san", { length: 16 }),
    /** blunder | mistake | inaccuracy */
    label: varchar("label", { length: 16 }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex("chess_game_annotations_game_ply_uq").on(t.gameId, t.ply)],
);

/** Puzzles cut from the learner's own blunders; scheduled on the chess SRS ladder. */

export const chessPersonalPuzzles = pgTable(
  "chess_personal_puzzles",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    gameId: uuid("game_id").references(() => chessGames.id, { onDelete: "set null" }),
    ply: integer("ply").notNull(),
    fen: text("fen").notNull(),
    solutionSans: text("solution_sans").array().notNull(),
    goal: varchar("goal", { length: 16 }).notNull(),
    themes: text("themes").array().notNull().default([]),
    repetitions: integer("repetitions").notNull().default(0),
    lapses: integer("lapses").notNull().default(0),
    dueAt: timestamp("due_at", { withTimezone: true }).defaultNow().notNull(),
    lastReviewedAt: timestamp("last_reviewed_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex("chess_personal_puzzles_game_ply_uq").on(t.userId, t.gameId, t.ply),
    index("chess_personal_puzzles_user_due_idx").on(t.userId, t.dueAt),
    index("chess_personal_puzzles_game_id_idx").on(t.gameId),
  ],
);

export const chessOpeningLines = pgTable(
  "chess_opening_lines",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    repertoireId: varchar("repertoire_id", { length: 48 }).notNull(),
    lineKey: varchar("line_key", { length: 96 }).notNull(),
    repetitions: integer("repetitions").notNull().default(0),
    intervalDays: integer("interval_days").notNull().default(0),
    lapses: integer("lapses").notNull().default(0),
    dueAt: timestamp("due_at", { withTimezone: true }).defaultNow().notNull(),
    lastReviewedAt: timestamp("last_reviewed_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex("chess_opening_lines_user_line_uq").on(t.userId, t.lineKey),
    index("chess_opening_lines_user_due_idx").on(t.userId, t.dueAt),
  ],
);
