#!/usr/bin/env node
// Course content QA gate. See instructions/content-qa.md.
//   node scripts/content-qa.mjs            check hard rules and ratchets (exit 1 on violation)
//   node scripts/content-qa.mjs --json     print the full per-course report as JSON
//   node scripts/content-qa.mjs --update-baseline
//                                          lower baseline counts to current values (never raises)
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { ALL_COURSE_CONTENTS } from "../packages/content/dist/index.js";
import {
  HARD_RULES,
  INFO_RULES,
  RATCHET_RULES,
  baselineFromReports,
  evaluateContentQa,
  formatViolations,
} from "../packages/content/dist/content-qa.js";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const baselinePath = resolve(root, "packages/content/src/content-qa-baseline.json");
const baseline = JSON.parse(readFileSync(baselinePath, "utf8"));
const { reports, violations, improvements } = evaluateContentQa(ALL_COURSE_CONTENTS, baseline);

if (process.argv.includes("--update-baseline")) {
  const fresh = baselineFromReports(reports);
  for (const [course, counts] of Object.entries(fresh.courses)) {
    const old = baseline.courses[course];
    if (!old) continue;
    for (const rule of RATCHET_RULES) {
      if (typeof old[rule] === "number" && counts[rule] > old[rule]) counts[rule] = old[rule];
    }
  }
  writeFileSync(baselinePath, `${JSON.stringify({ ...baseline, courses: fresh.courses }, null, 2)}\n`);
  console.log(`baseline updated: ${baselinePath}`);
  process.exit(0);
}

if (process.argv.includes("--json")) {
  console.log(JSON.stringify({ reports, violations, improvements }, null, 2));
} else {
  const rules = [...HARD_RULES, ...RATCHET_RULES, ...INFO_RULES];
  console.log(["course", ...rules].join(" | "));
  for (const report of reports) console.log([report.course, ...rules.map((rule) => report.metrics[rule])].join(" | "));
  if (improvements.length) {
    console.log(`\nImproved since baseline (lower the baseline with --update-baseline):`);
    for (const item of improvements) console.log(`  ${item.course}: ${item.rule} ${item.baseline} -> ${item.actual}`);
  }
}

if (violations.length) {
  console.error(`\nContent QA failed:\n${formatViolations(violations)}`);
  process.exit(1);
}
console.log("\nContent QA ok");
