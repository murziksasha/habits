# ForgeBoard M19 — Bounded Agent Loop, Allowlist & Citation Guard

Implement `src/agent-runner.mjs` so `pnpm test` passes:
1. Enforce `ALLOWED_TOOLS` allowlist; reject unknown/write tools with `status: "handoff"`.
2. Stop on duplicate `(tool, args)` with `status: "loop_detected"` and on exceeding `maxSteps` with `status: "budget_exceeded"`.
3. `verifyCitations(citedIds, retrievedIds)` returns `{ ok, fabricated }`.
