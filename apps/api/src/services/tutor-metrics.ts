/**
 * Outcome-oriented AI Tutor helpfulness metrics:
 * measures repeat-error rate on the same topic/lesson within 24h after a tutor hint
 * instead of raw message volume.
 */

export type TutorOutcomeEvent = {
  userId: string;
  topicKey: string;
  kind: "tutor_hint" | "exercise_error" | "exercise_success";
  atMs: number;
};

export type RepeatErrorAfterHintStats = {
  hintsEvaluated: number;
  hintsFollowedByRepeatError: number;
  hintsFollowedBySuccess: number;
  repeatErrorRate: number;
};

export function computeRepeatErrorRateAfterHint(
  events: TutorOutcomeEvent[],
  windowMs = 24 * 60 * 60 * 1000,
): RepeatErrorAfterHintStats {
  const sorted = [...events].sort((a, b) => a.atMs - b.atMs);
  let hintsEvaluated = 0;
  let hintsFollowedByRepeatError = 0;
  let hintsFollowedBySuccess = 0;

  for (let i = 0; i < sorted.length; i++) {
    const ev = sorted[i]!;
    if (ev.kind !== "tutor_hint") continue;

    // Look for the next attempt outcome for the same user + topic within windowMs
    for (let j = i + 1; j < sorted.length; j++) {
      const next = sorted[j]!;
      if (next.atMs - ev.atMs > windowMs) break;
      if (next.userId !== ev.userId || next.topicKey !== ev.topicKey) continue;
      if (next.kind === "exercise_error") {
        hintsEvaluated += 1;
        hintsFollowedByRepeatError += 1;
        break;
      }
      if (next.kind === "exercise_success") {
        hintsEvaluated += 1;
        hintsFollowedBySuccess += 1;
        break;
      }
    }
  }

  return {
    hintsEvaluated,
    hintsFollowedByRepeatError,
    hintsFollowedBySuccess,
    repeatErrorRate:
      hintsEvaluated > 0
        ? Math.round((hintsFollowedByRepeatError / hintsEvaluated) * 1000) / 1000
        : 0,
  };
}
