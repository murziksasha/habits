# ForgeBoard M15 — REST API Contract, Idempotency & Cursor Pagination

Implement `src/orders-api.mjs` so `pnpm test` passes:
1. `createOrder(req)`: requires `Idempotency-Key`, replays original 201 on same payload, returns 409 `application/problem+json` on payload mismatch.
2. `listOrders(cursor, limit)`: stable cursor pagination returning `{ items, nextCursor }`.
3. `problemDetails(status, title, detail, instance)`: RFC 9457 error response.
