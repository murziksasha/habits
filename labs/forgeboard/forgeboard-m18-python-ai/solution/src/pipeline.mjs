const ALLOWED_PRIORITIES = new Set(["low", "medium", "high"]);

export function cleanJsonl(lines) {
  const rows = [];
  const seen = new Set();
  let skipped = 0;
  for (const line of lines) {
    try {
      const obj = JSON.parse(line);
      if (!obj || typeof obj.ticket_id !== "string" || seen.has(obj.ticket_id)) {
        skipped += 1;
        continue;
      }
      seen.add(obj.ticket_id);
      rows.push(obj);
    } catch {
      skipped += 1;
    }
  }
  return { rows, skipped };
}

export function validateTicket(row) {
  return Boolean(
    row &&
      typeof row.ticket_id === "string" &&
      row.ticket_id.trim().length > 0 &&
      typeof row.category === "string" &&
      row.category.trim().length > 0 &&
      ALLOWED_PRIORITIES.has(row.priority),
  );
}

export function evalAccuracy(expected, predicted) {
  if (!expected.length) return 0;
  let hits = 0;
  for (let i = 0; i < expected.length; i += 1) {
    if (expected[i] === predicted[i]) hits += 1;
  }
  return hits / expected.length;
}
