# ForgeBoard M22 — Support Copilot Routing & AI Unit Economics

Implement `src/product-gate.mjs` so `pnpm test` passes:
1. `routeTicket(category, confidence)`: routes `billing`/`security` or `confidence < 0.6` to `handoff`, `[0.6, 0.85)` to `draft`, `>= 0.85` to `auto`.
2. `evaluateEconomics({ arpuUsd, aiCostPerUserUsd, minMargin })`: returns `{ grossMargin, launchReady }`.
