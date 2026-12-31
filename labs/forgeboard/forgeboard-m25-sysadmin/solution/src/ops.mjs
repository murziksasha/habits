import crypto from "node:crypto";

export function classifyHost({ diskPct, inodePct }) {
  const worst = Math.max(diskPct, inodePct);
  if (worst >= 95) return "critical";
  if (worst >= 85) return "warn";
  return "ok";
}

export function verifyBackup(payload, expectedSha256) {
  const actual = crypto.createHash("sha256").update(payload).digest("hex");
  return actual === expectedSha256;
}
