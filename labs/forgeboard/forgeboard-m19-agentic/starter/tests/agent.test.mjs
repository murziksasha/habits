import assert from "node:assert/strict";
import test from "node:test";
import { runAgentLoop, verifyCitations } from "../src/agent-runner.mjs";

test("rejects disallowed tools with handoff", () => {
  const res = runAgentLoop([{ tool: "delete_user", args: { id: "u1" } }], {
    allowedTools: ["search_kb", "get_ticket"],
    maxSteps: 5,
  });
  assert.equal(res.status, "handoff");
  assert.equal(res.reason, "tool_not_allowed");
});

test("detects repeated tool+args loops and enforces maxSteps", () => {
  const loop = runAgentLoop(
    [{ tool: "search_kb", args: { q: "x" } }, { tool: "search_kb", args: { q: "x" } }],
    { allowedTools: ["search_kb"], maxSteps: 5 },
  );
  assert.equal(loop.status, "loop_detected");

  const budget = runAgentLoop(
    [
      { tool: "search_kb", args: { q: "1" } },
      { tool: "search_kb", args: { q: "2" } },
      { tool: "search_kb", args: { q: "3" } },
    ],
    { allowedTools: ["search_kb"], maxSteps: 2 },
  );
  assert.equal(budget.status, "budget_exceeded");
});

test("verifyCitations flags fabricated docIds", () => {
  const res = verifyCitations(["d1", "d9", "d2"], ["d1", "d2", "d3"]);
  assert.equal(res.ok, false);
  assert.deepEqual(res.fabricated, ["d9"]);
});
