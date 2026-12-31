import { Hono } from "hono";
import { and, eq } from "drizzle-orm";
import {
  DAILY_LOGIN_BASE_XP,
  DAILY_LOGIN_STREAK_BONUS,
  DAILY_LOGIN_STREAK_CAP,
  HEART_REGEN_MINUTES,
  applyLevelUps,
  applyStreakOnActivity,
  heartRegenMinutesBonus,
  levelFromXp,
  maxHearts,
  normalizeProgression,
  regenerateHearts,
  resolveFeatureFlags,
  DEFAULT_STUDY_PREFS,
  HHMM_REGEX,
  isValidIanaTimeZone,
  streakShieldChoiceSchema,
  todayUtc,
} from "@eduforge/shared";
import { characters, courses, userDailyQuests, userCourseProgress, userStudyPrefs } from "@eduforge/db";
import { z } from "zod";
import { authMiddleware, optionalAuth, type AuthedUser } from "../auth.js";
import { db } from "../db.js";
import { buildHomePayload } from "../services/home.js";
import { logActivity, notifyUser } from "../engagement.js";
import { bumpDailyQuests } from "./quests.js";

type Vars = { user: AuthedUser };

export const meRoutes = new Hono<{ Variables: Vars }>();

/** Dashboard BFF — progress, next steps, exams, race, activity. */
meRoutes.get("/home", authMiddleware, async (c) => {
  const user = c.get("user");
  const payload = await buildHomePayload(user.id);
  return c.json(payload);
});

/**
 * Daily login check-in: XP scaled by streak, bumps login quest.
 * Idempotent per UTC day (activity_events kind login_bonus).
 */
meRoutes.post("/login-bonus", authMiddleware, async (c) => {
  const user = c.get("user");
  const date = todayUtc();

  // Use quests row login_1 claimed/progress as day lock + activity log
  await bumpDailyQuests(user.id, "login", 1);
  const loginQuest = await db.query.userDailyQuests.findFirst({
    where: and(
      eq(userDailyQuests.userId, user.id),
      eq(userDailyQuests.questDate, date),
      eq(userDailyQuests.questKey, "login_1"),
    ),
  });
  // If already claimed the login quest reward path via separate claim — still allow bonus once
  // Store claim flag in onboarding jsonb key dailyLoginDate
  const ch = await db.query.characters.findFirst({
    where: eq(characters.userId, user.id),
  });
  if (!ch) return c.json({ error: "no_character" }, 404);

  const onboarding = {
    ...((ch.onboarding ?? {}) as Record<string, unknown>),
  };
  if (onboarding.dailyLoginDate === date) {
    return c.json({
      ok: true,
      alreadyClaimed: true,
      rewardXp: 0,
      character: ch,
      quest: loginQuest,
    });
  }

  const shieldPending = applyStreakOnActivity({
    lastActiveDate: ch.lastActiveDate,
    today: date,
    streakDays: ch.streakDays ?? 0,
    streakFreezes: ch.streakFreezes ?? 0,
    shieldChoice: "ask",
  }).decisionRequired;
  const streak = shieldPending
    ? 0
    : Math.min(DAILY_LOGIN_STREAK_CAP, Math.max(0, ch.streakDays ?? 0));
  const rewardXp =
    DAILY_LOGIN_BASE_XP + Math.min(DAILY_LOGIN_STREAK_CAP, streak) * DAILY_LOGIN_STREAK_BONUS;

  const globalXp = ch.globalXp + rewardXp;
  const globalLevel = levelFromXp(globalXp);
  const progression = applyLevelUps(normalizeProgression(ch.progression), globalLevel);
  onboarding.dailyLoginDate = date;

  const [updated] = await db
    .update(characters)
    .set({
      globalXp,
      globalLevel,
      progression,
      onboarding: onboarding as typeof ch.onboarding,
    })
    .where(eq(characters.id, ch.id))
    .returning();

  await logActivity(db, user.id, "login_bonus", { rewardXp, date, streak });
  await notifyUser(db, user.id, {
    type: "login_bonus",
    titleUk: "Щоденний бонус 🎁",
    titleEn: "Daily bonus 🎁",
    bodyUk: `+${rewardXp} XP за вхід (серія ${streak})`,
    bodyEn: `+${rewardXp} XP for check-in (streak ${streak})`,
    href: "/dashboard",
  });

  return c.json({
    ok: true,
    alreadyClaimed: false,
    rewardXp,
    streak,
    streakShieldChoice: { required: shieldPending },
    character: updated,
    quest: loginQuest,
  });
});

/**
 * Explicit streak-shield decision after a missed day.
 * Does nothing when the gap does not require a shield.
 */
meRoutes.post("/streak-shield/use", authMiddleware, async (c) => {
  const user = c.get("user");
  const body = await c.req.json().catch(() => null);
  const parsed = streakShieldChoiceSchema.safeParse(body);
  if (!parsed.success) return c.json({ error: "invalid_input" }, 400);

  const ch = await db.query.characters.findFirst({
    where: eq(characters.userId, user.id),
  });
  if (!ch) return c.json({ error: "no_character" }, 404);

  const today = todayUtc();
  const base = {
    lastActiveDate: ch.lastActiveDate,
    today,
    streakDays: ch.streakDays ?? 0,
    streakFreezes: ch.streakFreezes ?? 0,
  };
  const preview = applyStreakOnActivity({ ...base, shieldChoice: "ask" });
  if (!preview.decisionRequired) {
    return c.json({
      ok: true,
      applied: false,
      streakProtected: false,
      reset: false,
      shieldsLeft: ch.streakFreezes ?? 0,
      streakDays: ch.streakDays ?? 0,
      character: ch,
    });
  }

  const result = applyStreakOnActivity({
    ...base,
    shieldChoice: parsed.data.use ? "use" : "decline",
  });
  const [updated] = await db
    .update(characters)
    .set({
      streakDays: result.streakDays,
      streakFreezes: result.streakFreezes,
      lastActiveDate: today,
    })
    .where(eq(characters.id, ch.id))
    .returning();

  if (result.protected) {
    await notifyUser(db, user.id, {
      type: "streak",
      titleUk: "🛡️ Щит серії спрацював!",
      titleEn: "🛡️ Streak shield used!",
      bodyUk: `Серію ${result.streakDays} днів збережено. Залишилось щитів: ${result.streakFreezes}`,
      bodyEn: `Your ${result.streakDays}-day streak was saved. Shields left: ${result.streakFreezes}`,
      href: "/shop",
    });
    await logActivity(db, user.id, "streak_shield_used", {
      streakDays: result.streakDays,
      freezesLeft: result.streakFreezes,
    });
  } else if (result.reset) {
    await logActivity(db, user.id, "streak_shield_declined", {
      streakDays: result.streakDays,
      freezesLeft: result.streakFreezes,
    });
  }

  return c.json({
    ok: true,
    applied: true,
    streakProtected: result.protected,
    reset: result.reset,
    shieldsLeft: result.streakFreezes,
    streakDays: result.streakDays,
    character: updated,
  });
});

/**
 * Aggregate hearts for nav chrome: most restrictive (lowest) course after regen.
 * Accounts without progress rows get a full stack.
 */
meRoutes.get("/hearts", authMiddleware, async (c) => {
  const user = c.get("user");
  const ch = await db.query.characters.findFirst({
    where: eq(characters.userId, user.id),
  });
  const prog = normalizeProgression(ch?.progression);
  const max = maxHearts(prog);
  const regenMinutes = Math.max(
    10,
    HEART_REGEN_MINUTES - heartRegenMinutesBonus(prog),
  );

  const rows = await db
    .select({
      hearts: userCourseProgress.hearts,
      heartsUpdatedAt: userCourseProgress.heartsUpdatedAt,
      slug: courses.slug,
      id: userCourseProgress.id,
    })
    .from(userCourseProgress)
    .innerJoin(courses, eq(courses.id, userCourseProgress.courseId))
    .where(eq(userCourseProgress.userId, user.id));

  if (!rows.length) {
    return c.json({
      hearts: max,
      maxHearts: max,
      heartsUpdatedAt: null as string | null,
      regenMinutes,
      courseSlug: null as string | null,
    });
  }

  let best = {
    hearts: max,
    heartsUpdatedAt: null as Date | null,
    slug: null as string | null,
    id: null as string | null,
  };

  for (const row of rows) {
    const regen = regenerateHearts({
      hearts: row.hearts,
      heartsUpdatedAt: row.heartsUpdatedAt,
      regenMinutes,
      progression: prog,
    });
    if (regen.changed) {
      await db
        .update(userCourseProgress)
        .set({ hearts: regen.hearts, heartsUpdatedAt: regen.heartsUpdatedAt })
        .where(eq(userCourseProgress.id, row.id));
    }
    if (regen.hearts < best.hearts) {
      best = {
        hearts: regen.hearts,
        heartsUpdatedAt: regen.heartsUpdatedAt,
        slug: row.slug,
        id: row.id,
      };
    }
  }

  return c.json({
    hearts: best.hearts,
    maxHearts: max,
    heartsUpdatedAt: best.heartsUpdatedAt
      ? best.heartsUpdatedAt.toISOString()
      : null,
    regenMinutes,
    courseSlug: best.slug,
  });
});

/** Public-ish feature flags (no secrets) for web clients. */
meRoutes.get("/flags", optionalAuth, async (c) => {
  const flags = resolveFeatureFlags();
  return c.json({
    flags: {
      labs: flags.labs,
      tutorAi: flags.tutor_ai,
      strictCsrf: flags.strict_csrf,
      parentDigest: flags.parent_digest,
      pushReengage: flags.push_reengage,
      emailVerify: flags.email_verify,
      requireEmailVerify: flags.require_email_verify,

    },
  });
});

const studyPrefsPatchSchema = z.object({
  timezone: z.string().min(1).max(64).refine(isValidIanaTimeZone, "invalid_timezone").optional(),
  studyDays: z
    .array(z.number().int().min(1).max(7))
    .min(1)
    .max(7)
    .transform((arr) => [...new Set(arr)].sort((a, b) => a - b))
    .optional(),
  reminderTime: z.string().regex(HHMM_REGEX).nullable().optional(),
  quietHoursStart: z.string().regex(HHMM_REGEX).nullable().optional(),
  quietHoursEnd: z.string().regex(HHMM_REGEX).nullable().optional(),
  remindersEnabled: z.boolean().optional(),
});

meRoutes.get("/study-prefs", authMiddleware, async (c) => {
  const user = c.get("user");
  const row = await db.query.userStudyPrefs.findFirst({
    where: eq(userStudyPrefs.userId, user.id),
  });
  if (!row) return c.json(DEFAULT_STUDY_PREFS);
  return c.json({
    timezone: row.timezone,
    studyDays: row.studyDays,
    reminderTime: row.reminderTime,
    quietHoursStart: row.quietHoursStart,
    quietHoursEnd: row.quietHoursEnd,
    remindersEnabled: row.remindersEnabled,
  });
});

meRoutes.put("/study-prefs", authMiddleware, async (c) => {
  const user = c.get("user");
  const body = await c.req.json<Record<string, unknown>>().catch(() => null);
  const parsed = studyPrefsPatchSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: "invalid_input", details: parsed.error.flatten() }, 400);
  }

  const existing = await db.query.userStudyPrefs.findFirst({
    where: eq(userStudyPrefs.userId, user.id),
  });
  const next = {
    timezone: parsed.data.timezone ?? existing?.timezone ?? DEFAULT_STUDY_PREFS.timezone,
    studyDays: parsed.data.studyDays ?? existing?.studyDays ?? DEFAULT_STUDY_PREFS.studyDays,
    reminderTime:
      parsed.data.reminderTime !== undefined
        ? parsed.data.reminderTime
        : (existing?.reminderTime ?? DEFAULT_STUDY_PREFS.reminderTime),
    quietHoursStart:
      parsed.data.quietHoursStart !== undefined
        ? parsed.data.quietHoursStart
        : (existing?.quietHoursStart ?? DEFAULT_STUDY_PREFS.quietHoursStart),
    quietHoursEnd:
      parsed.data.quietHoursEnd !== undefined
        ? parsed.data.quietHoursEnd
        : (existing?.quietHoursEnd ?? DEFAULT_STUDY_PREFS.quietHoursEnd),
    remindersEnabled:
      parsed.data.remindersEnabled ??
      existing?.remindersEnabled ??
      DEFAULT_STUDY_PREFS.remindersEnabled,
    updatedAt: new Date(),
  };

  await db
    .insert(userStudyPrefs)
    .values({ userId: user.id, ...next })
    .onConflictDoUpdate({
      target: userStudyPrefs.userId,
      set: next,
    });

  return c.json({
    timezone: next.timezone,
    studyDays: next.studyDays,
    reminderTime: next.reminderTime,
    quietHoursStart: next.quietHoursStart,
    quietHoursEnd: next.quietHoursEnd,
    remindersEnabled: next.remindersEnabled,
  });
});

meRoutes.get("/study-prefs/calendar.ics", authMiddleware, async (c) => {
  const user = c.get("user");
  const row = await db.query.userStudyPrefs.findFirst({
    where: eq(userStudyPrefs.userId, user.id),
  });
  const { buildStudyScheduleIcs } = await import("../services/study-reminders.js");
  const ics = buildStudyScheduleIcs({
    timezone: row?.timezone ?? DEFAULT_STUDY_PREFS.timezone,
    studyDays: row?.studyDays ?? DEFAULT_STUDY_PREFS.studyDays,
    reminderTime: row?.reminderTime ?? "19:00",
  });
  return new Response(ics, {
    status: 200,
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="eduforge-study-schedule.ics"',
    },
  });
});
