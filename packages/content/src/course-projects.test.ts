import { describe, expect, it } from "vitest";
import { gradeCodeProjectChecks } from "@eduforge/shared";
import { ALL_COURSE_CONTENTS } from "./index.js";
import type { Exercise } from "./types.js";

function findEx(id: string): Exercise {
  const ex = ALL_COURSE_CONTENTS.flatMap((c) => c.units)
    .flatMap((u) => u.lessons)
    .flatMap((l) => l.exercises)
    .find((e) => e.id === id);
  if (!ex) throw new Error(`Exercise ${id} not found`);
  return ex;
}

const CODE_PROJECT_CASES: Array<{ id: string; solution: Record<string, string> }> = [
  {
    id: "a11y-mid-proj",
    solution: {
      html: '<dialog id="feedback-modal" aria-labelledby="fb-title"><h2 id="fb-title">Feedback</h2><button type="button" aria-label="Close">×</button><form><label for="fb-email">Email</label><input id="fb-email" aria-describedby="fb-err" /><p id="fb-err">Invalid</p><div id="fb-status" role="status"></div></form></dialog>',
      css: "button:focus-visible { outline: 3px solid #2563eb; }",
    },
  },
  {
    id: "a11y-cap-proj",
    solution: {
      html: '<a href="#main-content">Skip</a><main id="main-content"><div id="error-summary" role="alert"></div><form><label for="card-name">Name</label><input id="card-name" /></form></main>',
      css: "@media (prefers-reduced-motion: reduce) { .promo-banner { transition: none; } }",
      md: "# WCAG 2.2 AA Audit\n- keyboard pass\n- contrast 4.5:1\n- screen reader live alert",
    },
  },
  {
    id: "rest-mid-proj",
    solution: {
      js: "export function handleOrder(store, key, payloadHash, createOrder) { const prev = store.get(key); if (prev) return prev.payloadHash === payloadHash ? prev.res : { status: 409 }; const res = { status: 201, body: createOrder() }; store.set(key, { payloadHash, res }); return res; }",
      yaml: 'paths:\n  /v1/orders:\n    post:\n      parameters:\n        - name: Idempotency-Key\n      responses:\n        "409":\n          content:\n            application/problem+json: {}',
    },
  },
  {
    id: "rest-cap-proj",
    solution: {
      paginate: "export function paginateOrders(items, cursor, limit = 2) { const idx = items.findIndex((i) => i.id === cursor); const start = idx >= 0 ? idx + 1 : 0; const page = items.slice(start, start + limit); const nextCursor = start + limit < items.length ? page[page.length - 1].id : null; return { items: page, nextCursor }; }",
      problem: 'export function problemJson(status, title, detail, instance) { return { status, headers: { "content-type": "application/problem+json" }, body: { title, status, detail, instance } }; }',
      md: "# Orders API Contract\nSupports Idempotency-Key, Retry-After on 429, and Deprecation headers.",
    },
  },
  {
    id: "perf-mid-proj",
    solution: {
      js: 'export async function openAnalytics(container, data) { const { renderChart } = await import("./heavy-chart.js"); renderChart(container, data); }',
      json: '{"maxInitialJsKb":150,"maxLcpMs":2500,"maxCls":0.1}',
    },
  },
  {
    id: "perf-cap-proj",
    solution: {
      html: '<section class="hero"><img src="/hero.jpg" fetchpriority="high" width="1200" height="630" alt="ForgeBoard Pro" /></section>',
      js: "export function p75(values) { const s = [...values].sort((a, b) => a - b); return s[Math.ceil(s.length * 0.75) - 1]; }",
      md: "# CWV Triage Report\nTargets: LCP <= 2.5s, CLS <= 0.1, INP <= 200ms.",
    },
  },
  {
    id: "br-mid-proj",
    solution: {
      js: 'let currentController = null; export async function searchApi(url) { currentController?.abort(); currentController = new AbortController(); const res = await fetch(url, { signal: currentController.signal }); if (!res.ok) throw new Error("HTTP"); return res.json(); } export function safeSave(storage, key, value) { try { storage.setItem(key, value); return true; } catch (e) { if (e.name === "QuotaExceededError") return false; throw e; } }',
    },
  },
  {
    id: "br-cap-proj",
    solution: {
      search: "export function createSearchController(fetcher, render) { let latestId = 0; let ctrl = null; return async (q) => { ctrl?.abort(); ctrl = new AbortController(); const requestId = ++latestId; const data = await fetcher(q, ctrl.signal); if (requestId === latestId) render(data); }; }",
      sync: "export function createTabSync(name, onMessage) { const ch = new BroadcastChannel(name); ch.onmessage = (e) => onMessage(e.data); return { publish: (m) => ch.postMessage(m), close: () => ch.close() }; }",
      md: "# Browser APIs Architecture\nUses AbortController for cancellation, BroadcastChannel for tab sync, and textContent for XSS-safe DOM updates.",
    },
  },
  {
    id: "py-mid-proj",
    solution: {
      py: 'import json\ndef clean_jsonl(lines):\n    seen = set()\n    out = []\n    for line in lines:\n        try:\n            row = json.loads(line)\n            if row["id"] not in seen:\n                seen.add(row["id"])\n                out.append(row)\n        except json.JSONDecodeError:\n            continue\n    return out\ndef chunked(items, size):\n    for i in range(0, len(items), size):\n        yield items[i:i + size]',
    },
  },
  {
    id: "py-cap-proj",
    solution: {
      parser: 'ALLOWED_PRIORITIES = {"low", "medium", "high"}\ndef validate_ticket(row):\n    return bool(row.get("ticket_id") and row.get("category") and row.get("priority") in ALLOWED_PRIORITIES)',
      eval: "def accuracy(expected, predicted):\n    return sum(1 for e, p in zip(expected, predicted) if e == p) / len(expected)",
      md: "# Eval Rubric\nValidate output schema, run golden set evals, enforce worker timeout.",
    },
  },
  {
    id: "ag-mid-proj",
    solution: {
      js: 'const ALLOWED_TOOLS = new Set(["search_kb", "get_ticket"]); export function routeToolCall(call) { return ALLOWED_TOOLS.has(call.name) ? { allowed: true } : { allowed: false }; } export function verifyCitations(cited, retrieved) { const known = new Set(retrieved); return cited.every((id) => known.has(id)); }',
    },
  },
  {
    id: "ag-cap-proj",
    solution: {
      js: 'export function runAgent(steps, maxSteps = 5) { const seen = new Set(); let n = 0; for (const s of steps) { if (n >= maxSteps) return { status: "handoff" }; const k = JSON.stringify(s); if (seen.has(k)) return { status: "handoff" }; seen.add(k); n++; } return { status: "done", executed: n }; }',
      md: "# Agent Runbook\nEnforce maxSteps, tool allowlist, and human handoff on repeated calls.",
    },
  },
  {
    id: "lo-mid-proj",
    solution: {
      js: 'export function evaluateRelease(metrics, slo) { const reasons = []; if (metrics.accuracy < slo.minAccuracy) reasons.push("accuracy"); if (metrics.p95Ms > slo.maxP95Ms) reasons.push("p95Ms"); if (metrics.costPer1k > slo.maxCostPer1kUsd) reasons.push("costPer1k"); return { promote: reasons.length === 0, reasons }; }',
      json: '{"minAccuracy":0.9,"maxP95Ms":1800,"maxCostPer1kUsd":3.0}',
    },
  },
  {
    id: "lo-cap-proj",
    solution: {
      js: 'export function decideCanary(state, canaryMetrics, slo) { if (canaryMetrics.accuracy < slo.minAccuracy || canaryMetrics.errorRate > slo.maxErrorRate) return { action: "rollback", activeVersion: state.stableVersion }; return { action: "promote", activeVersion: state.canaryVersion }; }',
      md: "# LLMOps Release Policy\nRoll out via canary, trigger automatic rollback on SLO breach, and keep provider fallback ready.",
    },
  },
  {
    id: "as-mid-proj",
    solution: {
      js: 'export function redactPii(text) { return text.replace(/[^ ]+@[^ ]+/g, "[EMAIL]").replace(/sk-[a-z0-9]+/gi, "[SECRET]"); } export function fenceUntrusted(doc) { return "<untrusted_data>\n" + doc + "\n</untrusted_data>"; }',
    },
  },
  {
    id: "as-cap-proj",
    solution: {
      js: 'const WRITE_TOOLS = new Set(["send_email", "delete_record"]); export function authorizeTool(tool, source, userApproved) { if (WRITE_TOOLS.has(tool) && (source === "untrusted_doc" || !userApproved)) return { allowed: false }; return { allowed: true }; }',
      md: "# AI Threat Model\nDefend against prompt injection and data exfiltration with least privilege.",
    },
  },
  {
    id: "ap-mid-proj",
    solution: {
      json: '{"autoReplyMin":0.85,"draftMin":0.6,"alwaysHandoffCategories":["billing","security"]}',
      md: "# Support Copilot PRD\nTrack CSAT, reopen rate, and human handoff UX.",
    },
  },
  {
    id: "ap-cap-proj",
    solution: {
      js: "export function evaluateEconomics(arpuUsd, aiCostPerUserUsd, minMargin = 0.7) { const grossMargin = (arpuUsd - aiCostPerUserUsd) / arpuUsd; return { grossMargin, launchReady: grossMargin >= minMargin }; }",
      md: "# Go / No-Go Review\nVerify gross margin, quality guardrail metrics, and rollback plan.",
    },
  },
  {
    id: "qa-mid-proj",
    solution: {
      json: '{"boundaries":[0,1,2,49,50,51]}',
      md: "# Bug Report\n## Steps\n1. Enter 50\n## Actual\nRejected\n## Expected\nAccepted",
    },
  },
  {
    id: "qa-cap-proj",
    solution: {
      js: 'export function evaluateReleaseGate(summary) { const reasons = []; if (summary.openBlockers > 0) reasons.push("blockers"); if (summary.passRate < 0.95) reasons.push("passRate"); return { go: reasons.length === 0, reasons }; }',
      md: "# Exploratory Test Charter\nExplore checkout With boundary inputs To discover validation regressions.",
    },
  },
  {
    id: "go-mid-proj",
    solution: {
      go: 'package tasks\nimport ("errors"; "fmt")\nvar ErrNotFound = errors.New("not found")\ntype TaskReader interface { GetTask(id string) (string, error) }\nfunc LoadTitle(id string, err error) (string, error) { return "", fmt.Errorf("load %s: %w", id, err) }',
      test: 'package tasks\nimport ("errors"; "testing")\nfunc TestLoad(t *testing.T) { t.Run("not found", func(t *testing.T) { _ = errors.Is(ErrNotFound, ErrNotFound) }) }',
    },
  },
  {
    id: "go-cap-proj",
    solution: {
      go: 'package main\nimport ("context"; "net/http"; "time")\nfunc main() { srv := &http.Server{ Addr: ":8080", ReadHeaderTimeout: 5 * time.Second, Handler: http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) { r.Body = http.MaxBytesReader(w, r.Body, 1<<20); _ = r.Context() }) }; _ = srv.Shutdown(context.Background()) }',
      md: "# Go Service Ops\nUses MaxBytesReader, ReadHeaderTimeout, and graceful SIGTERM shutdown.",
    },
  },
  {
    id: "sa-mid-proj",
    solution: {
      unit: "[Service]\nUser=forgeboard\nRestart=on-failure\nNoNewPrivileges=true\nProtectSystem=strict\nExecStart=/usr/bin/node /srv/forgeboard/server.js",
      log: "/var/log/forgeboard/*.log {\n  daily\n  rotate 14\n  compress\n}",
    },
  },
  {
    id: "sa-cap-proj",
    solution: {
      js: 'export function classifyHost({ diskPct, inodePct }) { const m = Math.max(diskPct, inodePct); if (m >= 95) return "critical"; if (m >= 85) return "warn"; return "ok"; }',
      md: "# Host Incident Runbook\nInspect logs with journalctl, check inodes with df -i, verify backups via sha256.",
    },
  },
  {
    id: "sql-mid-proj",
    solution: {
      query: "WITH ranked AS (SELECT region, customer_id, revenue, DENSE_RANK() OVER (PARTITION BY region ORDER BY revenue DESC) AS rnk FROM orders) SELECT region, customer_id, revenue, rnk FROM ranked WHERE rnk <= 3;",
      idx: "CREATE INDEX idx_orders_status_created ON orders (status, created_at DESC);",
    },
  },
  {
    id: "sql-cap-proj",
    solution: {
      schema: "CREATE TABLE wallets (id BIGINT PRIMARY KEY, user_id BIGINT REFERENCES users(id), balance BIGINT CHECK (balance >= 0));",
      tx: "BEGIN; SELECT id FROM wallets WHERE id IN (1,2) ORDER BY id FOR UPDATE; UPDATE wallets SET balance = balance - 100 WHERE id = 1; COMMIT;",
      md: "# Query Profiling Audit\nUse EXPLAIN (ANALYZE, BUFFERS) to replace large Seq Scan with Index Scan.",
    },
  },
];

describe("course hands-on projects: starter fails and reference solution passes", () => {
  for (const { id, solution } of CODE_PROJECT_CASES) {
    it(`${id}: starter fails checks and reference solution passes`, () => {
      const ex = findEx(id);
      expect(ex.type).toBe("code_project");
      if (ex.type !== "code_project") return;
      const starter = Object.fromEntries(ex.files.map((f) => [f.id, f.starter]));
      expect(gradeCodeProjectChecks(starter, ex.checks).ok).toBe(false);
      expect(gradeCodeProjectChecks(solution, ex.checks).ok).toBe(true);
    });
  }
});
