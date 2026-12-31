import { applyStreakOnActivity, type StreakApplyInput, type StreakApplyResult } from "./streak.js";

export type StudyPrefs = {
  timezone: string;
  /** ISO weekdays 1 (Mon) .. 7 (Sun). */
  studyDays: number[];
  reminderTime: string | null;
  quietHoursStart: string | null;
  quietHoursEnd: string | null;
  remindersEnabled: boolean;
};

export const DEFAULT_STUDY_PREFS: StudyPrefs = {
  timezone: "UTC",
  studyDays: [1, 2, 3, 4, 5, 6, 7],
  reminderTime: null,
  quietHoursStart: "22:00",
  quietHoursEnd: "07:00",
  remindersEnabled: false,
};

export const HHMM_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;

export function isValidIanaTimeZone(tz: string): boolean {
  if (!tz || tz.length > 64) return false;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

/** Returns YYYY-MM-DD in the given IANA timezone (defaults to UTC if unset/invalid). */
export function localDateKey(now: Date = new Date(), timeZone?: string | null): string {
  const tz = timeZone && isValidIanaTimeZone(timeZone) ? timeZone : "UTC";
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const y = parts.find((p) => p.type === "year")?.value ?? "1970";
  const m = parts.find((p) => p.type === "month")?.value ?? "01";
  const d = parts.find((p) => p.type === "day")?.value ?? "01";
  return `${y}-${m}-${d}`;
}

/** Returns HH:MM (24h) in the given IANA timezone. */
export function localHhMm(now: Date = new Date(), timeZone?: string | null): string {
  const tz = timeZone && isValidIanaTimeZone(timeZone) ? timeZone : "UTC";
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: tz,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(now);
  const h = parts.find((p) => p.type === "hour")?.value ?? "00";
  const m = parts.find((p) => p.type === "minute")?.value ?? "00";
  return `${h === "24" ? "00" : h}:${m}`;
}

/** ISO weekday 1 (Mon) .. 7 (Sun) for a YYYY-MM-DD date string. */
export function isoWeekdayFromDateKey(isoDate: string): number {
  const d = new Date(`${isoDate}T12:00:00.000Z`);
  const day = d.getUTCDay(); // 0=Sun..6=Sat
  return day === 0 ? 7 : day;
}

function hhmmToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return (h ?? 0) * 60 + (m ?? 0);
}

/** Checks whether `hhmm` falls inside [start, end) quiet hours (supports overnight windows like 22:00–07:00). */
export function isWithinQuietHours(
  hhmm: string,
  start?: string | null,
  end?: string | null,
): boolean {
  if (!start || !end || !HHMM_REGEX.test(hhmm) || !HHMM_REGEX.test(start) || !HHMM_REGEX.test(end)) {
    return false;
  }
  const cur = hhmmToMinutes(hhmm);
  const s = hhmmToMinutes(start);
  const e = hhmmToMinutes(end);
  if (s === e) return false;
  if (s < e) return cur >= s && cur < e;
  // Overnight (e.g. 22:00 -> 07:00)
  return cur >= s || cur < e;
}

function addDays(isoDate: string, delta: number): string {
  const d = new Date(`${isoDate}T12:00:00.000Z`);
  d.setUTCDate(d.getUTCDate() + delta);
  return d.toISOString().slice(0, 10);
}

/**
 * Schedule-aware streak update:
 * If every calendar day strictly between `lastActiveDate` and `today` is a planned rest day
 * (not in `studyDays`), the streak continues (+1) without consuming a streak freeze.
 */
export function applyStreakWithSchedule(
  input: StreakApplyInput & { studyDays?: number[] | null },
): StreakApplyResult {
  const studyDays = input.studyDays?.length ? new Set(input.studyDays) : null;
  if (!studyDays || !input.lastActiveDate || input.lastActiveDate === input.today) {
    return applyStreakOnActivity(input);
  }

  // Walk up to 7 gap days between lastActiveDate and today
  let cursor = addDays(input.lastActiveDate, 1);
  let gapDays = 0;
  let allRest = true;
  while (cursor < input.today && gapDays < 8) {
    if (studyDays.has(isoWeekdayFromDateKey(cursor))) {
      allRest = false;
      break;
    }
    cursor = addDays(cursor, 1);
    gapDays += 1;
  }

  if (allRest && cursor === input.today && gapDays >= 1) {
    return {
      streakDays: Math.max(0, input.streakDays ?? 0) + 1,
      streakFreezes: Math.max(0, input.streakFreezes ?? 0),
      protected: false,
      reset: false,
      sameDay: false,
      decisionRequired: false,
    };
  }

  return applyStreakOnActivity(input);
}
