# ForgeBoard M21 — Prompt Injection Defense, PII Redaction & Tool Policy

Implement `src/security-gate.mjs` so `pnpm test` passes:
1. `redactSensitive(text)`: replaces emails with `[EMAIL]` and `sk-[A-Za-z0-9_-]+` secrets with `[SECRET]`.
2. `authorizeTool(tool, source, userApproved)`: blocks write/egress tools (`send_email`, `delete_record`, `http_post`) from `untrusted_doc` or without `userApproved === true`.
3. `stripExternalImages(md)`: strips external Markdown image exfiltration `![...](https://...)`.
