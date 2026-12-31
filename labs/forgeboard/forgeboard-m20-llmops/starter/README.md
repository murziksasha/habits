# ForgeBoard M20 — Prompt Registry, SLO Release Gate & Canary Rollback

Implement `src/release-gate.mjs` so `pnpm test` passes:
1. `estimateCostUsd(inTokens, outTokens, pricing)`: computes input + output USD cost.
2. `decideCanary(state, metrics, slo)`: promotes canary or rolls back to `state.stableVersion` when accuracy/latency/errorRate/cost breaches SLO.
