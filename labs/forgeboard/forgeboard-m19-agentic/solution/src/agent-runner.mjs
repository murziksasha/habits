export function runAgentLoop(calls, opts = {}) {
  const allowed = new Set(opts.allowedTools ?? ["search_kb", "get_ticket"]);
  const maxSteps = opts.maxSteps ?? 5;
  const seen = new Set();
  let executed = 0;

  for (const call of calls) {
    if (!allowed.has(call.tool)) {
      return { status: "handoff", reason: "tool_not_allowed", executed };
    }
    if (executed >= maxSteps) {
      return { status: "budget_exceeded", executed };
    }
    const sig = JSON.stringify([call.tool, call.args]);
    if (seen.has(sig)) {
      return { status: "loop_detected", executed };
    }
    seen.add(sig);
    executed += 1;
  }
  return { status: "done", executed };
}

export function verifyCitations(citedIds, retrievedIds) {
  const known = new Set(retrievedIds);
  const fabricated = citedIds.filter((id) => !known.has(id));
  return { ok: fabricated.length === 0, fabricated };
}
