/** Max streak freezes (shields) a character can hold. */
export const MAX_STREAK_FREEZES = 5;

/** XP cost for a 3-pack of shields (cheaper than 3×80). */
export const STREAK_SHIELD_PACK_COST = 200;
export const STREAK_SHIELD_PACK_COUNT = 3;

/**
 * auto — spend a shield on a gap (shop and legacy callers).
 * ask — leave streak and shields unchanged and set decisionRequired.
 * use / decline — the learner's answer on POST /me/streak-shield/use.
 */
export type StreakShieldMode = "auto" | "ask" | "use" | "decline";

export type StreakApplyInput = {
  lastActiveDate: string | null | undefined;
  /** ISO date YYYY-MM-DD */
  today: string;
  streakDays: number;
  streakFreezes: number;
  shieldChoice?: StreakShieldMode;
};

export type StreakApplyResult = {
  streakDays: number;
  streakFreezes: number;
  /** Shield consumed to protect streak after a gap */
  protected: boolean;
  /** Streak was reset to 1 (missed without shield, or the learner declined) */
  reset: boolean;
  /** Same calendar day — no streak change */
  sameDay: boolean;
  /** Gap can be covered by a shield, and the learner has not chosen yet. */
  decisionRequired: boolean;
};

/**
 * Duolingo-style streak update when user becomes active on `today`.
 * - Same day: unchanged
 * - Yesterday: streak + 1
 * - Older + freezes > 0 + auto/use: keep streak (min 1), consume 1 freeze
 * - Older + freezes > 0 + ask: no write; decisionRequired
 * - Older + freezes > 0 + decline: reset to 1, keep remaining shields
 * - Older + no freezes: reset to 1
 */
export function applyStreakOnActivity(input: StreakApplyInput): StreakApplyResult {
  const streakDays = Math.max(0, input.streakDays ?? 0);
  const freezes = Math.max(0, input.streakFreezes ?? 0);
  const last = input.lastActiveDate ?? null;
  const today = input.today;
  const choice = input.shieldChoice ?? "auto";

  if (last === today) {
    return {
      streakDays,
      streakFreezes: freezes,
      protected: false,
      reset: false,
      sameDay: true,
      decisionRequired: false,
    };
  }

  const yesterday = dateMinusDays(today, 1);

  if (last === yesterday) {
    return {
      streakDays: streakDays + 1,
      streakFreezes: freezes,
      protected: false,
      reset: false,
      sameDay: false,
      decisionRequired: false,
    };
  }

  // First activity ever
  if (!last) {
    return {
      streakDays: Math.max(1, streakDays || 1),
      streakFreezes: freezes,
      protected: false,
      reset: false,
      sameDay: false,
      decisionRequired: false,
    };
  }

  // Missed one or more days
  if (freezes > 0) {
    if (choice === "ask") {
      return {
        streakDays,
        streakFreezes: freezes,
        protected: false,
        reset: false,
        sameDay: false,
        decisionRequired: true,
      };
    }
    if (choice === "decline") {
      return {
        streakDays: 1,
        streakFreezes: freezes,
        protected: false,
        reset: true,
        sameDay: false,
        decisionRequired: false,
      };
    }
    return {
      streakDays: Math.max(1, streakDays),
      streakFreezes: freezes - 1,
      protected: true,
      reset: false,
      sameDay: false,
      decisionRequired: false,
    };
  }

  return {
    streakDays: 1,
    streakFreezes: 0,
    protected: false,
    reset: true,
    sameDay: false,
    decisionRequired: false,
  };
}

/** Add freezes with hard cap. */
export function addStreakFreezes(current: number, add: number): number {
  return Math.min(MAX_STREAK_FREEZES, Math.max(0, current) + Math.max(0, add));
}

function dateMinusDays(isoDate: string, days: number): string {
  const d = new Date(`${isoDate}T12:00:00.000Z`);
  d.setUTCDate(d.getUTCDate() - days);
  return d.toISOString().slice(0, 10);
}
