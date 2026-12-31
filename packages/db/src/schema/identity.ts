import {
  pgTable,
  uuid,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
  uniqueIndex,
  index,
  varchar,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  /** Null for OAuth-only accounts (no local password) */
  passwordHash: text("password_hash"),
  role: varchar("role", { length: 32 }).notNull().default("user"),
  /** Preferred UI/content locale */
  preferredLocale: varchar("preferred_locale", { length: 8 }).notNull().default("uk"),
  weeklyEmailEnabled: boolean("weekly_email_enabled").notNull().default(true),
  lastWeeklyEmailAt: timestamp("last_weekly_email_at", { withTimezone: true }),
  /** When the email was verified (null = unverified) */
  emailVerifiedAt: timestamp("email_verified_at", { withTimezone: true }),
  /** active | inactive — unverified accounts go inactive after 7 days */
  accountStatus: varchar("account_status", { length: 16 }).notNull().default("active"),
  /** Encrypted TOTP secret (AES-GCM); null until enroll */
  totpSecretEnc: text("totp_secret_enc"),
  totpEnabled: boolean("totp_enabled").notNull().default(false),
  totpVerifiedAt: timestamp("totp_verified_at", { withTimezone: true }),
  /** SHA-256 hashes of one-time backup codes (plaintext shown once at generation) */
  mfaBackupCodeHashes: jsonb("mfa_backup_code_hashes").$type<string[]>().notNull().default([]),
  mfaExempt: boolean("mfa_exempt").notNull().default(false),
  /** Max child seats when this user owns a family group */
  familyMaxSeats: integer("family_max_seats").notNull().default(0),
  /** Chess board preferences synced across devices (null = never saved) */
  chessPrefs: jsonb("chess_prefs").$type<{ theme?: string; coordinates?: boolean; sound?: boolean }>(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
}, (t) => [
  index("users_unverified_created_idx").on(t.emailVerifiedAt, t.createdAt),
  index("users_account_status_idx").on(t.accountStatus),
]);

/** Linked OAuth identities (Google, …) */

export const oauthAccounts = pgTable(
  "oauth_accounts",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    provider: varchar("provider", { length: 32 }).notNull(),
    providerUserId: varchar("provider_user_id", { length: 255 }).notNull(),
    email: varchar("email", { length: 255 }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex("oauth_provider_uid").on(t.provider, t.providerUserId),
    index("oauth_accounts_user_id_idx").on(t.userId),
  ],
);

/** Family group membership (owner row plus child seats). */

export const familyMembers = pgTable(
  "family_members",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    ownerUserId: uuid("owner_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    memberUserId: uuid("member_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    role: varchar("role", { length: 16 }).notNull().default("child"),
    status: varchar("status", { length: 16 }).notNull().default("active"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex("family_owner_member").on(t.ownerUserId, t.memberUserId),
    uniqueIndex("family_member_once").on(t.memberUserId),
  ],
);

/** Pending family seat invites (code claimed by child account) */

export const familyInvites = pgTable("family_invites", {
  id: uuid("id").defaultRandom().primaryKey(),
  ownerUserId: uuid("owner_user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  inviteCode: varchar("invite_code", { length: 32 }).notNull().unique(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (t) => [
  index("family_invites_owner_user_id_idx").on(t.ownerUserId),
]);

export const characters = pgTable("characters", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" })
    .unique(),
  displayName: varchar("display_name", { length: 64 }).notNull(),
  avatarKey: varchar("avatar_key", { length: 64 }).notNull().default("default"),
  globalXp: integer("global_xp").notNull().default(0),
  globalLevel: integer("global_level").notNull().default(1),
  streakDays: integer("streak_days").notNull().default(0),
  lastActiveDate: varchar("last_active_date", { length: 10 }),
  /** XP earned on dailyXpDate toward daily goal */
  dailyXp: integer("daily_xp").notNull().default(0),
  dailyXpDate: varchar("daily_xp_date", { length: 10 }),
  dailyGoalXp: integer("daily_goal_xp").notNull().default(50),
  /** Optional recurring weekly target of successful lesson/exam attempts (1..1000, null = automatic) */
  weeklyTarget: integer("weekly_target"),
  onboarding: jsonb("onboarding")
    .$type<{
      dismissed?: boolean;
      completedFirstLesson?: boolean;
      triedChess?: boolean;
      triedTyping?: boolean;
      viewedLeaderboard?: boolean;
      viewedLearnMap?: boolean;
      triedProgramming?: boolean;
      wizardCompleted?: boolean;
      personaStudent?: boolean;
      personaParent?: boolean;
      personaTeacher?: boolean;
      /** UTC date YYYY-MM-DD of last daily login bonus */
      dailyLoginDate?: string;
      [key: string]: unknown;
    }>()
    .notNull()
    .default({}),
  /** Freezes that keep streak when a day is missed */
  streakFreezes: integer("streak_freezes").notNull().default(0),
  /** Avatar keys unlocked via shop (always includes default set) */
  unlockedAvatars: jsonb("unlocked_avatars")
    .$type<string[]>()
    .notNull()
    .default(["default", "wizard", "knight", "scholar", "fox", "robot"]),
  /**
   * Talent tree + cosmetics progression (skill points from levels).
   * Shape: CharacterProgression from @eduforge/shared
   */
  progression: jsonb("progression")
    .$type<{
      lastLevelAwarded?: number;
      skillPoints?: number;
      talents?: Record<string, number>;
      unlockedTitles?: string[];
      equippedTitle?: string | null;
      unlockedFrames?: string[];
      equippedFrame?: string | null;
    }>()
    .notNull()
    .default({
      lastLevelAwarded: 1,
      skillPoints: 0,
      talents: {},
      unlockedTitles: ["rookie"],
      equippedTitle: "rookie",
      unlockedFrames: ["none"],
      equippedFrame: "none",
    }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const passwordResetTokens = pgTable("password_reset_tokens", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  tokenHash: text("token_hash").notNull().unique(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  usedAt: timestamp("used_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (t) => [
  index("password_reset_tokens_user_id_idx").on(t.userId),
]);

export const emailVerificationTokens = pgTable("email_verification_tokens", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  tokenHash: text("token_hash").notNull().unique(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  usedAt: timestamp("used_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (t) => [
  index("email_verification_tokens_user_id_idx").on(t.userId),
]);

export const sessions = pgTable(
  "sessions",
  {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  tokenHash: text("token_hash").notNull().unique(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  /** Set after successful admin TOTP (or when MFA not required) */
  mfaVerifiedAt: timestamp("mfa_verified_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index("sessions_expires_at_idx").on(t.expiresAt),
    index("sessions_user_id_idx").on(t.userId),
  ],
);

/** Short-lived challenge after password login when admin has TOTP enabled */

export const mfaPending = pgTable("mfa_pending", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  tokenHash: text("token_hash").notNull().unique(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (t) => [
  index("mfa_pending_user_id_idx").on(t.userId),
]);

/** Step-up re-auth tokens for dangerous admin actions */

export const adminStepUpTokens = pgTable("admin_step_up_tokens", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  tokenHash: text("token_hash").notNull().unique(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (t) => [
  index("admin_step_up_tokens_user_id_idx").on(t.userId),
]);

/** Platform-wide settings (theme draft/published, etc.) */

export const platformSettings = pgTable("platform_settings", {
  id: uuid("id").defaultRandom().primaryKey(),
  key: varchar("key", { length: 64 }).notNull().unique(),
  value: jsonb("value").$type<Record<string, unknown>>().notNull().default({}),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  updatedByUserId: uuid("updated_by_user_id").references(() => users.id, {
    onDelete: "set null",
  }),
}, (t) => [
  index("platform_settings_updated_by_user_id_idx").on(t.updatedByUserId),
]);

/* ——— Tournaments ——— */

export const userStudyPrefs = pgTable(
  "user_study_prefs",
  {
    userId: uuid("user_id")
      .primaryKey()
      .references(() => users.id, { onDelete: "cascade" }),
    timezone: varchar("timezone", { length: 64 }).notNull().default("UTC"),
    studyDays: jsonb("study_days").$type<number[]>().notNull().default([1, 2, 3, 4, 5, 6, 7]),
    reminderTime: varchar("reminder_time", { length: 5 }),
    quietHoursStart: varchar("quiet_hours_start", { length: 5 }).default("22:00"),
    quietHoursEnd: varchar("quiet_hours_end", { length: 5 }).default("07:00"),
    remindersEnabled: boolean("reminders_enabled").notNull().default(false),
    lastRemindedDate: varchar("last_reminded_date", { length: 10 }),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("user_study_prefs_reminders_idx").on(t.remindersEnabled)],
);

export const webauthnCredentials = pgTable(
  "webauthn_credentials",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    credentialId: text("credential_id").notNull(),
    publicKey: text("public_key").notNull(),
    counter: integer("counter").notNull().default(0),
    transports: jsonb("transports").$type<string[]>().notNull().default([]),
    deviceName: varchar("device_name", { length: 120 }).notNull().default("Passkey"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    lastUsedAt: timestamp("last_used_at", { withTimezone: true }),
  },
  (t) => [
    uniqueIndex("webauthn_credentials_cred_id_uniq").on(t.credentialId),
    index("webauthn_credentials_user_idx").on(t.userId),
  ],
);
