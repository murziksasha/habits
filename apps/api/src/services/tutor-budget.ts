/**
 * Daily AI tutor request budget (per-user and global UTC day caps).
 * Enforcement is opt-in via TUTOR_BUDGET_ENFORCE=1 (defaults OFF so limits can be tuned first).
 */

import { utcDateKey } from "@eduforge/shared";
import { getRedis } from "../redis.js";

const memCounters = new Map<string, number>();

export function isTutorBudgetEnforced(): boolean {
  return process.env.TUTOR_BUDGET_ENFORCE === "1";
}

export function tutorDailyUserLimit(): number {
  const raw = Number(process.env.TUTOR_DAILY_USER_LIMIT ?? 30);
  if (!Number.isFinite(raw)) return 30;
  return Math.max(1, Math.floor(raw));
}

export function tutorDailyGlobalLimit(): number {
  const raw = Number(process.env.TUTOR_DAILY_GLOBAL_LIMIT ?? 1000);
  if (!Number.isFinite(raw)) return 1000;
  return Math.max(1, Math.floor(raw));
}

export type TutorBudgetCheck = {
  allowed: boolean;
  enforced: boolean;
  reason?: "user_daily_limit" | "global_daily_limit";
  userCount: number;
  userLimit: number;
  globalCount: number;
  globalLimit: number;
};

async function incrementCounter(key: string): Promise<number> {
  const redis = getRedis();
  if (redis) {
    try {
      const val = await redis.incr(key);
      if (val === 1) await redis.expire(key, 90_000);
      return val;
    } catch {
      /* fall through to in-memory counter */
    }
  }
  // Prune old UTC day keys if map grows
  if (memCounters.size > 5000) memCounters.clear();
  const next = (memCounters.get(key) ?? 0) + 1;
  memCounters.set(key, next);
  return next;
}

export function resetTutorBudgetMemoryForTests() {
  memCounters.clear();
}

export async function consumeTutorBudget(
  userId: string,
  now = new Date(),
): Promise<TutorBudgetCheck> {
  const day = utcDateKey(now);
  const enforced = isTutorBudgetEnforced();
  const userLimit = tutorDailyUserLimit();
  const globalLimit = tutorDailyGlobalLimit();

  const [userCount, globalCount] = await Promise.all([
    incrementCounter(`tutor:budget:u:${day}:${userId}`),
    incrementCounter(`tutor:budget:g:${day}`),
  ]);

  if (!enforced) {
    return { allowed: true, enforced: false, userCount, userLimit, globalCount, globalLimit };
  }
  if (userCount > userLimit) {
    return {
      allowed: false,
      enforced: true,
      reason: "user_daily_limit",
      userCount,
      userLimit,
      globalCount,
      globalLimit,
    };
  }
  if (globalCount > globalLimit) {
    return {
      allowed: false,
      enforced: true,
      reason: "global_daily_limit",
      userCount,
      userLimit,
      globalCount,
      globalLimit,
    };
  }
  return { allowed: true, enforced: true, userCount, userLimit, globalCount, globalLimit };
}
