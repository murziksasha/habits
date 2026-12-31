# ForgeBoard M23 — BVA Generator, Risk Ranking & Release Quality Gate

Implement `src/qa-gate.mjs` so `pnpm test` passes:
1. `generateBva(min, max)`: returns sorted unique `[min-1, min, min+1, max-1, max, max+1]`.
2. `rankRisks(items)`: returns feature `id`s sorted by descending `impact * likelihood`.
3. `evaluateReleaseGate({ openBlockers, passRate })`: blocks if `openBlockers > 0` or `passRate < 0.95`.
