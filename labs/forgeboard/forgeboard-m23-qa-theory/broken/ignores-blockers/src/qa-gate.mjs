export function generateBva(min, max) {
  return [...new Set([min - 1, min, min + 1, max - 1, max, max + 1])].sort((a, b) => a - b);
}
export function rankRisks(items) {
  return [...items].sort((a, b) => b.impact * b.likelihood - a.impact * a.likelihood).map((x) => x.id);
}
export function evaluateReleaseGate({ passRate }) {
  const reasons = passRate < 0.95 ? ["pass_rate_below_95"] : [];
  return { go: reasons.length === 0, reasons };
}
