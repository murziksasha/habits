# ForgeBoard M18 — Support Ticket Parser & Deterministic Eval Pipeline

Implement `src/pipeline.mjs` so `pnpm test` passes:
1. `cleanJsonl(lines)`: skips malformed JSON and duplicate `ticket_id`s, returning `{ rows, skipped }`.
2. `validateTicket(row)`: requires non-empty `ticket_id`, `category`, and `priority` in `["low","medium","high"]`.
3. `evalAccuracy(expected, predicted)`: returns exact-match accuracy in `[0, 1]`.
