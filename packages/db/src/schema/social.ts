import {
  pgTable,
  pgEnum,
  uuid,
  text,
  integer,
  timestamp,
  jsonb,
  uniqueIndex,
  index,
  varchar,
} from "drizzle-orm/pg-core";
import { users } from "./identity.js";

export const friendshipStatusEnum = pgEnum("friendship_status", [
  "pending",
  "accepted",
  "blocked",
]);

export const friendships = pgTable(
  "friendships",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    requesterId: uuid("requester_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    addresseeId: uuid("addressee_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    status: friendshipStatusEnum("status").notNull().default("pending"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex("friendship_pair").on(t.requesterId, t.addresseeId),
    index("friendships_addressee_id_idx").on(t.addresseeId),
  ],
);

/* ——— Weekly challenges ——— */

export const weeklyChallenges = pgTable("weekly_challenges", {
  id: uuid("id").defaultRandom().primaryKey(),
  weekKey: varchar("week_key", { length: 16 }).notNull().unique(), // e.g. 2026-W29
  titleUk: varchar("title_uk", { length: 200 }).notNull(),
  titleEn: varchar("title_en", { length: 200 }).notNull(),
  descriptionUk: text("description_uk").notNull().default(""),
  descriptionEn: text("description_en").notNull().default(""),
  targetXp: integer("target_xp").notNull().default(200),
  startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
  endsAt: timestamp("ends_at", { withTimezone: true }).notNull(),
});

export const weeklyChallengeProgress = pgTable(
  "weekly_challenge_progress",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    challengeId: uuid("challenge_id")
      .notNull()
      .references(() => weeklyChallenges.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    xp: integer("xp").notNull().default(0),
    completedAt: timestamp("completed_at", { withTimezone: true }),
  },
  (t) => [uniqueIndex("wcp_challenge_user").on(t.challengeId, t.userId),
    index("weekly_challenge_progress_user_id_idx").on(t.userId),
  ],
);

/* ——— Course certificates ——— */

export const referralCodes = pgTable("referral_codes", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" })
    .unique(),
  code: varchar("code", { length: 16 }).notNull().unique(),
  uses: integer("uses").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const referralRedemptions = pgTable(
  "referral_redemptions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    codeId: uuid("code_id")
      .notNull()
      .references(() => referralCodes.id, { onDelete: "cascade" }),
    referredUserId: uuid("referred_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" })
      .unique(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  }, (t) => [
  index("referral_redemptions_code_id_idx").on(t.codeId),
  ],
);

/* ——— Shop, review helpers, daily quests, notes, focus ——— */

export const giftStatusEnum = pgEnum("gift_status", ["pending", "claimed", "expired"]);

/** Friend-to-friend gifts (hearts, XP, cosmetics, mystery). */

export const characterGifts = pgTable(
  "character_gifts",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    fromUserId: uuid("from_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    toUserId: uuid("to_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    giftKey: varchar("gift_key", { length: 64 }).notNull(),
    message: varchar("message", { length: 280 }),
    status: giftStatusEnum("status").notNull().default("pending"),
    /** Resolved mystery / grant payload for claim */
    payload: jsonb("payload").$type<Record<string, unknown>>().notNull().default({}),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    claimedAt: timestamp("claimed_at", { withTimezone: true }),
  },
  (t) => [
    index("character_gifts_to_status_idx").on(t.toUserId, t.status),
    index("character_gifts_from_created_idx").on(t.fromUserId, t.createdAt),
  ],
);
