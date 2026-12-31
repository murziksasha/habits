import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import test from "node:test";
import { classifyHost, verifyBackup } from "../src/ops.mjs";

const unit = fs.readFileSync(new URL("../src/forgeboard.service", import.meta.url), "utf8");

test("systemd unit runs non-root with kernel hardening directives", () => {
  assert.doesNotMatch(unit, /User=root/);
  assert.match(unit, /User=forgeboard/);
  assert.match(unit, /Restart=on-failure/);
  assert.match(unit, /NoNewPrivileges=true/);
  assert.match(unit, /ProtectSystem=strict/);
});

test("classifyHost alerts on both disk blocks and inode exhaustion", () => {
  assert.equal(classifyHost({ diskPct: 40, inodePct: 96 }), "critical");
  assert.equal(classifyHost({ diskPct: 87, inodePct: 20 }), "warn");
  assert.equal(classifyHost({ diskPct: 50, inodePct: 50 }), "ok");
});

test("verifyBackup checks sha256 digest before restore", () => {
  const payload = "pg_dump_snapshot_v1";
  const digest = crypto.createHash("sha256").update(payload).digest("hex");
  assert.equal(verifyBackup(payload, digest), true);
  assert.equal(verifyBackup(payload + "corrupt", digest), false);
});
