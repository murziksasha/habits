import assert from "node:assert/strict";
import test from "node:test";
import { decideCanary, estimateCostUsd } from "../src/release-gate.mjs";

test("estimateCostUsd prices input and output tokens separately", () => {
  const usd = estimateCostUsd(500_000, 200_000, { inPer1M: 2, outPer1M: 8 });
  assert.ok(Math.abs(usd - 2.6) < 1e-6);
});

test("decideCanary rolls back to stableVersion on SLO breach and promotes when healthy", () => {
  const slo = { minAccuracy: 0.9, maxP95Ms: 1800, maxErrorRate: 0.02, maxCostPer1kUsd: 3.0 };
  const bad = decideCanary(
    { stableVersion: "v1.2.0", canaryVersion: "v1.3.0" },
    { accuracy: 0.86, p95Ms: 2100, errorRate: 0.01, costPer1kUsd: 2.4 },
    slo,
  );
  assert.equal(bad.action, "rollback");
  assert.equal(bad.activeVersion, "v1.2.0");
  assert.deepEqual(bad.reasons, ["accuracy", "p95Ms"]);

  const good = decideCanary(
    { stableVersion: "v1.2.0", canaryVersion: "v1.3.0" },
    { accuracy: 0.94, p95Ms: 1200, errorRate: 0.005, costPer1kUsd: 2.1 },
    slo,
  );
  assert.equal(good.action, "promote");
  assert.equal(good.activeVersion, "v1.3.0");
  assert.deepEqual(good.reasons, []);
});
