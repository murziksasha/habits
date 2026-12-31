import { describe, expect, it } from "vitest";
import {
  applyStreakWithSchedule,
  isValidIanaTimeZone,
  isWithinQuietHours,
  localDateKey,
  localHhMm,
} from "./study-schedule.js";

describe("study schedule helpers", () => {
  it("validates IANA timezones", () => {
    expect(isValidIanaTimeZone("Europe/Kyiv")).toBe(true);
    expect(isValidIanaTimeZone("UTC")).toBe(true);
    expect(isValidIanaTimeZone("Mars/Olympus")).toBe(false);
    expect(isValidIanaTimeZone("")).toBe(false);
  });

  it("computes local date and time according to user timezone", () => {
    // 2027-01-10 23:30 UTC is already 2027-01-11 01:30 in Europe/Kyiv (UTC+2)
    const d = new Date("2027-01-10T23:30:00.000Z");
    expect(localDateKey(d, "UTC")).toBe("2027-01-10");
    expect(localDateKey(d, "Europe/Kyiv")).toBe("2027-01-11");
    expect(localHhMm(d, "Europe/Kyiv")).toBe("01:30");
  });

  it("handles overnight and daytime quiet hours", () => {
    expect(isWithinQuietHours("23:15", "22:00", "07:00")).toBe(true);
    expect(isWithinQuietHours("06:59", "22:00", "07:00")).toBe(true);
    expect(isWithinQuietHours("07:00", "22:00", "07:00")).toBe(false);
    expect(isWithinQuietHours("14:00", "13:00", "15:00")).toBe(true);
    expect(isWithinQuietHours("16:00", "13:00", "15:00")).toBe(false);
  });

  it("preserves and increments streak across planned rest days (Sat/Sun)", () => {
    // Friday 2027-01-08 -> Monday 2027-01-11 with Mon-Fri schedule [1,2,3,4,5]
    const res = applyStreakWithSchedule({
      lastActiveDate: "2027-01-08",
      today: "2027-01-11",
      streakDays: 5,
      streakFreezes: 2,
      studyDays: [1, 2, 3, 4, 5],
    });
    expect(res.streakDays).toBe(6);
    expect(res.streakFreezes).toBe(2);
    expect(res.protected).toBe(false);
    expect(res.reset).toBe(false);
  });

  it("still consumes freeze or resets when a planned study day is missed", () => {
    // Friday 2027-01-08 -> Tuesday 2027-01-12 (missed Monday!)
    const res = applyStreakWithSchedule({
      lastActiveDate: "2027-01-08",
      today: "2027-01-12",
      streakDays: 5,
      streakFreezes: 1,
      studyDays: [1, 2, 3, 4, 5],
    });
    expect(res.streakDays).toBe(5);
    expect(res.streakFreezes).toBe(0);
    expect(res.protected).toBe(true);
  });
});
