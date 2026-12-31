# ForgeBoard M24 — Reliable Go HTTP Service Contract & Error Wrapping

Fix `src/server.go` and `src/service.go` so `pnpm test` passes:
1. In `src/service.go`, declare consumer interface `TaskReader` and wrap errors with `%w` (not `%v`).
2. In `src/server.go`, replace bare `http.ListenAndServe` with configured `http.Server` (`ReadHeaderTimeout`, `WriteTimeout`), cap request bodies via `http.MaxBytesReader`, pass `r.Context()`, and drain cleanly with `srv.Shutdown(ctx)`.
