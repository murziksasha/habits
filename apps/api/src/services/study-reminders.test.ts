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
    }, undefined, new Date("2027-01-04T10:00:00.000Z"));
    expect(ics).toContain("BEGIN:VCALENDAR");
    expect(ics).toContain("DTSTART;TZID=Europe/Kyiv:20270104T183000");
    expect(ics).toContain("RRULE:FREQ=WEEKLY;BYDAY=MO,WE,FR");
    expect(ics).toContain("END:VCALENDAR");
  });

  it("starts the calendar export before the new year when the selected day is available", () => {
    const ics = buildStudyScheduleIcs(
      { timezone: "Europe/Kyiv", studyDays: [4, 5], reminderTime: "19:00" },
      undefined,
      new Date("2026-12-31T12:00:00.000Z"),
    );
    expect(ics).toContain("DTSTART;TZID=Europe/Kyiv:20261231T190000");
  });

  it("starts on a selected weekday instead of adding an unselected Monday event", () => {
    const ics = buildStudyScheduleIcs(
      { timezone: "Europe/Kyiv", studyDays: [6, 7], reminderTime: "10:00" },
      undefined,
      new Date("2027-01-03T08:00:00.000Z"),
    );
    // 10:00 in Kyiv is the current minute, so choose the next selected day.
    expect(ics).toContain("DTSTART;TZID=Europe/Kyiv:20270109T100000");
    expect(ics).toContain("RRULE:FREQ=WEEKLY;BYDAY=SA,SU");
  });

  it("uses the user's local date and the next upcoming day after a past reminder", () => {
    const ics = buildStudyScheduleIcs(
      { timezone: "Europe/Kyiv", studyDays: [4, 5], reminderTime: "19:00" },
      undefined,
      new Date("2026-12-31T22:30:00.000Z"),
    );
    expect(ics).toContain("DTSTART;TZID=Europe/Kyiv:20270101T190000");

    const later = buildStudyScheduleIcs(
      { timezone: "America/Los_Angeles", studyDays: [4], reminderTime: "09:00" },
      undefined,
      new Date("2027-03-05T18:00:00.000Z"),
    );
    expect(later).toContain("DTSTART;TZID=America/Los_Angeles:20270311T090000");
  });

  it("uses weekday defaults for an empty schedule", () => {
    const ics = buildStudyScheduleIcs(
      { timezone: "UTC", studyDays: [], reminderTime: null },
      undefined,
      new Date("2027-02-27T12:00:00.000Z"),
    );
    expect(ics).toContain("DTSTART;TZID=UTC:20270301T190000");
  });
});
