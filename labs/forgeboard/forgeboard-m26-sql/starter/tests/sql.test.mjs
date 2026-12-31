import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { findRiskySeqScans } from "../src/plan-audit.mjs";

const schema = fs.readFileSync(new URL("../src/schema.sql", import.meta.url), "utf8");
const transfer = fs.readFileSync(new URL("../src/transfer.sql", import.meta.url), "utf8");

test("schema.sql enforces PK, FK, non-negative balance CHECK, and composite index", () => {
  assert.match(schema, /PRIMARY KEY/i);
  assert.match(schema, /REFERENCES\s+users\s*\(id\)/i);
  assert.match(schema, /CHECK\s*\(\s*balance\s*>=\s*0\s*\)/i);
  assert.match(schema, /CREATE\s+INDEX\s+\w+\s+ON\s+orders\s*\(\s*status\s*,\s*created_at\s+DESC\s*\)/i);
});

test("transfer.sql uses BEGIN/COMMIT and ordered FOR UPDATE locks", () => {
  assert.match(transfer, /\bBEGIN\b/i);
  assert.match(transfer, /ORDER\s+BY\s+id/i);
  assert.match(transfer, /FOR\s+UPDATE/i);
  assert.match(transfer, /\bCOMMIT\b/i);
});

test("findRiskySeqScans flags large Seq Scans while ignoring tiny lookup tables and Index Scans", () => {
  const flagged = findRiskySeqScans([
    { type: "Seq Scan", table: "orders", actualRows: 50000 },
    { type: "Seq Scan", table: "countries", actualRows: 200 },
    { type: "Index Scan", table: "users", actualRows: 40000 },
  ]);
  assert.deepEqual(flagged, ["orders"]);
});
