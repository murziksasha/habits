import assert from "node:assert/strict";
import test from "node:test";
import { evaluateReleaseGate, generateBva, rankRisks } from "../src/qa-gate.mjs";

test("generateBva produces sorted unique boundary points", () => {
  assert.deepEqual(generateBva(1, 50), [0, 1, 2, 49, 50, 51]);
  assert.deepEqual(generateBva(1, 2), [0, 1, 2, 3]);
});

test("rankRisks orders features by descending impact * likelihood", () => {
  assert.deepEqual(
    rankRisks([
      { id: "theme", impact: 1, likelihood: 3 },
      { id: "checkout", impact: 5, likelihood: 4 },
      { id: "profile", impact: 3, likelihood: 2 },
    ]),
    ["checkout", "profile", "theme"],
  );
});

test("evaluateReleaseGate blocks on open blockers or passRate below 0.95", () => {
  const blocked = evaluateReleaseGate({ openBlockers: 1, passRate: 0.92 });
  assert.equal(blocked.go, false);
  assert.deepEqual(blocked.reasons, ["open_blockers", "pass_rate_below_95"]);

  const ok = evaluateReleaseGate({ openBlockers: 0, passRate: 0.98 });
  assert.equal(ok.go, true);
  assert.deepEqual(ok.reasons, []);
});
