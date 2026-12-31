import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { checkBudget, p75 } from "../src/cwv.mjs";

const html = fs.readFileSync(new URL("../src/product.html", import.meta.url), "utf8");

test("LCP hero image is eager with fetchpriority=high and explicit dimensions", () => {
  assert.doesNotMatch(html, /loading="lazy"/);
  assert.match(html, /fetchpriority="high"/);
  assert.match(html, /width="\d+"/);
  assert.match(html, /height="\d+"/);
});

test("p75 computes 75th percentile numerically", () => {
  assert.equal(p75([3200, 1400, 2100, 1900, 2400, 1800, 2800, 2200]), 2400);
  assert.equal(p75([900, 10000, 200]), 10000);
});

test("checkBudget flags metrics whose p75 exceeds threshold", () => {
  const res = checkBudget(
    { lcpMs: [1800, 2100, 2900, 3100], inpMs: [90, 120, 150, 180], cls: [0.02, 0.05, 0.14, 0.2] },
    { lcpMs: 2500, inpMs: 200, cls: 0.1 },
  );
  assert.equal(res.ok, false);
  assert.deepEqual(res.failures, ["lcpMs", "cls"]);
});
