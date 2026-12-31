import assert from "node:assert/strict";
import test from "node:test";
import { evaluateEconomics, routeTicket } from "../src/product-gate.mjs";

test("routeTicket enforces risk categories and confidence thresholds", () => {
  assert.equal(routeTicket("billing", 0.99), "handoff");
  assert.equal(routeTicket("security", 0.95), "handoff");
  assert.equal(routeTicket("faq", 0.9), "auto");
  assert.equal(routeTicket("faq", 0.72), "draft");
  assert.equal(routeTicket("faq", 0.45), "handoff");
});

test("evaluateEconomics computes grossMargin and launchReady gate", () => {
  const pass = evaluateEconomics({ arpuUsd: 20, aiCostPerUserUsd: 4, minMargin: 0.7 });
  assert.ok(Math.abs(pass.grossMargin - 0.8) < 1e-6);
  assert.equal(pass.launchReady, true);

  const fail = evaluateEconomics({ arpuUsd: 20, aiCostPerUserUsd: 9, minMargin: 0.7 });
  assert.equal(fail.launchReady, false);
});
