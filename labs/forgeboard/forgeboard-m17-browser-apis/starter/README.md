# ForgeBoard M17 — Resilient Search, AbortController & Storage Guard

Implement `src/search-client.mjs` so `pnpm test` passes:
1. `createSearchClient(fetcher, onRender)`: aborts previous in-flight request via `AbortController` and ignores stale responses via monotonic `requestId`.
2. `safeStorageWrite(storage, key, value)`: catches `QuotaExceededError`, evicts `cache:stale`, and retries once.
