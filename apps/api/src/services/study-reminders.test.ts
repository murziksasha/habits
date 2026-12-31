import { describe, expect, it } from "vitest";
import {
  buildStudyScheduleIcs,
  isReminderDueNow,
  isStudyRemindersEnabled,
  type StudyReminderCandidate,
} from "./study-reminders.js";

const base: StudyReminderCandidate = {
  userId: "u1",
  timezone: "Europe/Kyiv",
  studyDays: [1, 2, 3, 4, 5],
  reminderTime: "19:00",
  quietHoursStart: "22:00",
  quietHoursEnd: "07:00",
  remindersEnabled: true,
  lastRemindedDate: null,
  lastActiveDate: null,
};

describe("study reminders scheduler", () => {
  it("defaults STUDY_REMINDERS_ENABLED to OFF", () => {
    delete process.env.STUDY_REMINDERS_ENABLED;
    expect(isStudyRemindersEnabled()).toBe(false);
  });

  it("fires when local time is inside the 15-min window on a study day", () => {
    // Monday 2027-01-04 17:05 UTC = 19:05 Europe/Kyiv (UTC+2)
    const now = new Date("2027-01-04T17:05:00.000Z");
    const res = isReminderDueNow(base, now);
    expect(res.due).toBe(true);
    expect(res.localDate).toBe("2027-01-04");
  });

  it("suppresses when already studied today, already reminded today, rest day, or quiet hours", () => {
    const mon1905 = new Date("2027-01-04T17:05:00.000Z");
    expect(isReminderDueNow({ ...base, lastActiveDate: "2027-01-04" }, mon1905).reason).toBe("already_studied");
    expect(isReminderDueNow({ ...base, lastRemindedDate: "2027-01-04" }, mon1905).reason).toBe("already_reminded");

    // Saturday 2027-01-09 17:05 UTC = 19:05 Kyiv (rest day)
    const sat1905 = new Date("2027-01-09T17:05:00.000Z");
    expect(isReminderDueNow(base, sat1905).reason).toBe("rest_day");

    // Quiet hours: reminder set at 23:00 inside 22:00-07:00
    const mon2305 = new Date("2027-01-04T21:05:00.000Z");
    expect(isReminderDueNow({ ...base, reminderTime: "23:00" }, mon2305).reason).toBe("quiet_hours");
  });

  it("generates a valid RFC 5545 .ics weekly schedule", () => {
    const ics = buildStudyScheduleIcs({
      timezone: "Europe/Kyiv",
      studyDays: [1, 3, 5],
      reminderTime: "18:30",
    });
    expect(ics).toContain("BEGIN:VCALENDAR");
    expect(ics).toContain("DTSTART;TZID=Europe/Kyiv:20270104T183000");
    expect(ics).toContain("RRULE:FREQ=WEEKLY;BYDAY=MO,WE,FR");
    expect(ics).toContain("END:VCALENDAR");
  });
});
