import assert from "node:assert/strict";
import test from "node:test";
import { cleanJsonl, evalAccuracy, validateTicket } from "../src/pipeline.mjs";

test("cleanJsonl skips malformed JSON and duplicate ticket_id", () => {
  const lines = [
    '{"ticket_id":"t1","category":"billing","priority":"high"}',
    "{broken",
    '{"ticket_id":"t1","category":"billing","priority":"low"}',
    '{"ticket_id":"t2","category":"auth","priority":"medium"}',
  ];
  const res = cleanJsonl(lines);
  assert.equal(res.rows.length, 2);
  assert.equal(res.skipped, 2);
});

test("validateTicket enforces required fields and allowed priorities", () => {
  assert.equal(validateTicket({ ticket_id: "t1", category: "auth", priority: "high" }), true);
  assert.equal(validateTicket({ ticket_id: "t2", category: "auth", priority: "urgent" }), false);
  assert.equal(validateTicket({ ticket_id: "", category: "auth", priority: "low" }), false);
});

test("evalAccuracy computes exact-match ratio", () => {
  assert.equal(evalAccuracy(["a", "b", "c", "d"], ["a", "b", "x", "d"]), 0.75);
});
