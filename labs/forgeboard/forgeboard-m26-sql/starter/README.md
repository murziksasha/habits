# ForgeBoard M26 — Constrained SQL Schema, Atomic Transfer & EXPLAIN Plan Audit

Fix `src/schema.sql`, `src/transfer.sql`, and `src/plan-audit.mjs` so `pnpm test` passes:
1. Add `PRIMARY KEY`, `REFERENCES users(id)`, `CHECK (balance >= 0)`, and composite index `(status, created_at DESC)` in `src/schema.sql`.
2. Wrap the two-wallet transfer in `BEGIN ... SELECT ... ORDER BY id FOR UPDATE ... COMMIT` in `src/transfer.sql`.
3. Implement `findRiskySeqScans(nodes, minRows)` in `src/plan-audit.mjs`.
