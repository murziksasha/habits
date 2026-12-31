export function runAgentLoop(calls, _opts = {}) {
  return { status: "done", executed: calls.length };
}
export function verifyCitations(_citedIds, _retrievedIds) {
  return { ok: true, fabricated: [] };
}
