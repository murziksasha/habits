# ForgeBoard M25 — Systemd Hardening, Disk/Inode Alerts & Backup Checksum

Fix `src/forgeboard.service` and `src/ops.mjs` so `pnpm test` passes:
1. Harden `src/forgeboard.service`: non-root `User=forgeboard`, `Restart=on-failure`, `NoNewPrivileges=true`, `ProtectSystem=strict`.
2. Implement `classifyHost({ diskPct, inodePct })` and `verifyBackup(payload, expectedSha256)` in `src/ops.mjs`.
