/**
 * Personalized study reminder scheduler (15-min cron batch) + RFC 5545 .ics calendar export.
 * Batch sending is gated behind STUDY_REMINDERS_ENABLED=1 (defaults OFF).
 */

import { eq } from "drizzle-orm";
import { characters, userStudyPrefs } from "@eduforge/db";
import {
  HHMM_REGEX,
  isoWeekdayFromDateKey,
  isWithinQuietHours,
  localDateKey,
  localHhMm,
  type StudyPrefs,
} from "@eduforge/shared";
import { db } from "../db.js";
import { notifyUser } from "../engagement.js";

export type StudyReminderCandidate = {
  userId: string;
  timezone: string;
  studyDays: number[];
  reminderTime: string | null;
  quietHoursStart: string | null;
  quietHoursEnd: string | null;
  remindersEnabled: boolean;
  lastRemindedDate: string | null;
  lastActiveDate: string | null;
};

export function isStudyRemindersEnabled(): boolean {
  return process.env.STUDY_REMINDERS_ENABLED === "1";
}

function hhmmToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return (h ?? 0) * 60 + (m ?? 0);
}

/**
 * Determines whether a user should receive their daily study reminder at `now`.
 * Rules:
 * - remindersEnabled = true & valid reminderTime (HH:MM)
 * - local weekday is in studyDays
 * - local time is within [reminderTime, reminderTime + windowMinutes)
 * - local time is NOT inside quiet hours
 * - not already reminded today (local date) and not already studied today (local date)
 */
export function isReminderDueNow(
  c: StudyReminderCandidate,
  now: Date = new Date(),
  windowMinutes = 15,
): { due: boolean; localDate: string; reason?: string } {
  const localDate = localDateKey(now, c.timezone);
  if (!c.remindersEnabled) return { due: false, localDate, reason: "disabled" };
  if (!c.reminderTime || !HHMM_REGEX.test(c.reminderTime)) {
    return { due: false, localDate, reason: "no_time" };
  }
  if (c.lastRemindedDate === localDate) {
    return { due: false, localDate, reason: "already_reminded" };
  }
  if (c.lastActiveDate === localDate) {
    return { due: false, localDate, reason: "already_studied" };
  }

  const weekday = isoWeekdayFromDateKey(localDate);
  if (!c.studyDays.includes(weekday)) {
    return { due: false, localDate, reason: "rest_day" };
  }

  const curHhMm = localHhMm(now, c.timezone);
  if (isWithinQuietHours(curHhMm, c.quietHoursStart, c.quietHoursEnd)) {
    return { due: false, localDate, reason: "quiet_hours" };
  }

  const curMin = hhmmToMinutes(curHhMm);
  const targetMin = hhmmToMinutes(c.reminderTime);
  const diff = curMin - targetMin;
  if (diff < 0 || diff >= windowMinutes) {
    return { due: false, localDate, reason: "outside_window" };
  }

  return { due: true, localDate };
}

export async function runStudyRemindersBatch(
  now: Date = new Date(),
  limit = 500,
): Promise<{ enabled: boolean; checked: number; sent: number }> {
  if (!isStudyRemindersEnabled()) {
    return { enabled: false, checked: 0, sent: 0 };
  }

  const rows = await db
    .select({
      userId: userStudyPrefs.userId,
      timezone: userStudyPrefs.timezone,
      studyDays: userStudyPrefs.studyDays,
      reminderTime: userStudyPrefs.reminderTime,
      quietHoursStart: userStudyPrefs.quietHoursStart,
      quietHoursEnd: userStudyPrefs.quietHoursEnd,
      remindersEnabled: userStudyPrefs.remindersEnabled,
      lastRemindedDate: userStudyPrefs.lastRemindedDate,
      lastActiveDate: characters.lastActiveDate,
    })
    .from(userStudyPrefs)
    .leftJoin(characters, eq(characters.userId, userStudyPrefs.userId))
    .where(eq(userStudyPrefs.remindersEnabled, true))
    .limit(Math.min(2000, Math.max(1, limit)));

  let sent = 0;
  for (const row of rows) {
    const check = isReminderDueNow(row, now);
    if (!check.due) continue;

    await notifyUser(db, row.userId, {
      type: "study_reminder",
      titleUk: "Час на короткий урок EduForge",
      titleEn: "Time for a quick EduForge lesson",
      bodyUk: "5–10 хвилин сьогодні збережуть твою серію та прогрес.",
      bodyEn: "5–10 minutes today will keep your streak and momentum going.",
      href: "/dashboard",
    });

    await db
      .update(userStudyPrefs)
      .set({ lastRemindedDate: check.localDate, updatedAt: new Date() })
      .where(eq(userStudyPrefs.userId, row.userId));
    sent += 1;
  }

  return { enabled: true, checked: rows.length, sent };
}

const ICS_DAYS = ["", "MO", "TU", "WE", "TH", "FR", "SA", "SU"] as const;

/** Generate an RFC 5545 .ics calendar feed for the user's weekly study schedule. */
export function buildStudyScheduleIcs(
  prefs: Pick<StudyPrefs, "timezone" | "studyDays" | "reminderTime">,
  opts?: { durationMinutes?: number; productName?: string },
  now: Date = new Date(),
): string {
  const tz = prefs.timezone || "UTC";
  const time = prefs.reminderTime && HHMM_REGEX.test(prefs.reminderTime) ? prefs.reminderTime : "19:00";
  const [hh, mm] = time.split(":");
  const days = (prefs.studyDays.length ? prefs.studyDays : [1, 2, 3, 4, 5])
    .filter((d) => d >= 1 && d <= 7);
  const byDay = days
    .map((d) => ICS_DAYS[d])
    .join(",");
  // RFC 5545: DTSTART is the first occurrence and must match the recurrence rule.
  const today = localDateKey(now, tz);
  const currentTime = hhmmToMinutes(localHhMm(now, tz));
  const reminderMinutes = hhmmToMinutes(time);
  let firstDay = today;
  for (let offset = 0; offset <= 7; offset++) {
    const day = new Date(`${today}T12:00:00.000Z`);
    day.setUTCDate(day.getUTCDate() + offset);
    const key = day.toISOString().slice(0, 10);
    if (days.includes(isoWeekdayFromDateKey(key)) && (offset > 0 || reminderMinutes > currentTime)) {
      firstDay = key;
      break;
    }
  }
  const dur = Math.min(120, Math.max(5, opts?.durationMinutes ?? 15));
  const summary = opts?.productName ?? "EduForge — щоденне заняття";
  const stamp = now.toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//EduForge//Study Schedule//EN",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    "UID:eduforge-study-schedule@eduforge.local",
    `DTSTAMP:${stamp}`,
    `DTSTART;TZID=${tz}:${firstDay.replace(/-/g, "")}T${hh}${mm}00`,
    `DURATION:PT${dur}M`,
    `RRULE:FREQ=WEEKLY;BYDAY=${byDay}`,
    `SUMMARY:${summary}`,
    "DESCRIPTION:Scheduled study session on EduForge.",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}
