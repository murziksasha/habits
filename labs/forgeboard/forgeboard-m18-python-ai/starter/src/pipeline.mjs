export function cleanJsonl(lines) {
  return { rows: lines.map((l) => JSON.parse(l)), skipped: 0 };
}
export function validateTicket(_row) {
  return true;
}
export function evalAccuracy(_expected, _predicted) {
  return 0;
}
