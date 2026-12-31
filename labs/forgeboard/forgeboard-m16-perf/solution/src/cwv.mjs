export function p75(values) {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.ceil(sorted.length * 0.75) - 1];
}
export function checkBudget(samples, budget) {
  const failures = [];
  for (const [metric, limit] of Object.entries(budget)) {
    if (p75(samples[metric] ?? []) > limit) failures.push(metric);
  }
  return { ok: failures.length === 0, failures };
}
