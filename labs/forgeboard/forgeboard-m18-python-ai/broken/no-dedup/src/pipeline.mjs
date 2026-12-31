const ALLOWED_PRIORITIES = new Set(["low", "medium", "high"]);
export function cleanJsonl(lines) {
  const rows = [];
  let skipped = 0;
  for (const line of lines) {
    try { rows.push(JSON.parse(line)); } catch { skipped += 1; }
  }
  return { rows, skipped };
}
export function validateTicket(row) {
  return Boolean(row && row.ticket_id && row.category && ALLOWED_PRIORITIES.has(row.priority));
}
export function evalAccuracy(expected, predicted) {
  return expected.filter((v, i) => v === predicted[i]).length / expected.length;
}
