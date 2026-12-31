# Sysadmin

Slug: `sysadmin`
Group: skill
Hub: `/courses/sysadmin`
Access: Free for every account (no Pro, trial, or paywall).
Recommended next: `devops`

## What this course is

From a small office to the console: network, backups, Windows desks, bash, permissions, packages, git for configs, systemd, a VPN instead of port forwards, RAID, and recovery.

## Local Practice Pack

- **Milestone 25 (`forgeboard-m25-sysadmin` v1.0.0)** on lesson `sa-forgeboard-capstone-lab` — `/labs/forgeboard-m25-sysadmin-v1.0.0.zip` (`assessmentMode: "local_practice"`, runtime: Node >= 20, pnpm >= 9)

## Program

### `foundations` — What you are responsible for

- `sa-role` — What a sysadmin owns (6 exercises, including an introductory concept card)
- `sa-hardware` — What fails in an office PC (7 exercises, including an introductory concept card)
- `sa-boot` — The boot path (6 exercises, including an introductory concept card)
- `sa-sizes` — Sizes you will read (6 exercises, including an introductory concept card)
- `sa-exam-foundations` — Exam: foundations [exam] (6 exercises)

### `soho-network` — Small-office network

- `sa-lan` — LAN, gateway, and DNS (6 exercises, including an introductory concept card)
- `sa-dhcp` — DHCP and a static address (6 exercises, including an introductory concept card)
- `sa-wifi` — Office Wi-Fi (6 exercises, including an introductory concept card)
- `sa-nat` — NAT and port forwarding (6 exercises, including an introductory concept card)
- `sa-exam-network` — Exam: office network [exam] (6 exercises)

### `soho-care` — Keep the office running

- `sa-accounts` — Accounts (6 exercises, including an introductory concept card)
- `sa-updates` — Updates and a restart window (6 exercises, including an introductory concept card)
- `sa-backup` — Backup 3-2-1 (6 exercises, including an introductory concept card)
- `sa-runbook` — Printers, shares, UPS, one-page runbook (6 exercises, including an introductory concept card)
- `sa-exam-care` — Exam: office care [exam] (6 exercises)

### `windows-client` — Windows desks

- `sa-win-accounts` — Accounts and UAC (6 exercises, including an introductory concept card)
- `sa-win-updates` — Windows Update and Defender (6 exercises, including an introductory concept card)
- `sa-win-shares` — Shares and mapped drives (6 exercises, including an introductory concept card)
- `sa-powershell` — PowerShell twins (6 exercises, including an introductory concept card)
- `sa-exam-windows` — Exam: Windows desks [exam] (6 exercises)

### `shell` — The shell

- `sa-paths` — pwd, ls, cd (6 exercises, including an introductory concept card)
- `sa-help` — man, --help, history (6 exercises, including an introductory concept card)
- `sa-globs` — Globs and quotes (6 exercises, including an introductory concept card)
- `sa-pipes` — Pipes and redirects (6 exercises, including an introductory concept card)
- `sa-exam-shell` — Exam: the shell [exam] (6 exercises)

### `files-perms` — Files and permissions

- `sa-file-ops` — mkdir, cp, mv, rm (6 exercises, including an introductory concept card)
- `sa-find-du` — find, du, df, links (6 exercises, including an introductory concept card)
- `sa-chmod` — rwx and octal modes (6 exercises, including an introductory concept card)
- `sa-sudo` — Owner, chown, sudo (6 exercises, including an introductory concept card)
- `sa-exam-files` — Exam: files and permissions [exam] (6 exercises)

### `text-packages` — Text, packages, git

- `sa-readers` — less, head, tail, grep (6 exercises, including an introductory concept card)
- `sa-editors` — Editing without panic (6 exercises, including an introductory concept card)
- `sa-apt` — apt update and upgrade (6 exercises, including an introductory concept card)
- `sa-etc` — Git for configs (6 exercises, including an introductory concept card)
- `sa-exam-packages` — Exam: text, packages, git [exam] (6 exercises)

### `processes` — Processes and services

- `sa-ps` — ps and top (6 exercises, including an introductory concept card)
- `sa-signals` — Signals (6 exercises, including an introductory concept card)
- `sa-systemctl` — systemctl (8 exercises, including an introductory concept card)
- `sa-journal` — journalctl (6 exercises, including an introductory concept card)
- `sa-mid-project-systemd-hardening` — Mini-project: Hardened systemd Service Unit & Log Rotation (4 exercises)
- `sa-exam-processes` — Exam: processes [exam] (6 exercises)

### `net-cli` — Network from the shell

- `sa-ip` — ip addr and ip route (6 exercises, including an introductory concept card)
- `sa-reach` — ping, ss, DNS, curl (7 exercises, including an introductory concept card)
- `sa-ufw` — ufw (6 exercises, including an introductory concept card)
- `sa-ssh` — SSH keys (8 exercises, including an introductory concept card)
- `sa-exam-netcli` — Exam: network from the shell [exam] (6 exercises)

### `users-disks-cron` — Users, disks, time

- `sa-users` — adduser, groups, visudo (6 exercises, including an introductory concept card)
- `sa-fstab` — lsblk, fstab, and RAID (9 exercises, including an introductory concept card)
- `sa-cron` — cron and timers (6 exercises, including an introductory concept card)
- `sa-diskfull` — The disk is full (7 exercises, including an introductory concept card)
- `sa-exam-users` — Exam: users and disks [exam] (7 exercises)

### `harden-recover` — Stay up and get back

- `sa-least` — VPN instead of an open port (6 exercises, including an introductory concept card)
- `sa-listen` — Where a service listens (6 exercises, including an introductory concept card)
- `sa-restore` — A restore drill (6 exercises, including an introductory concept card)
- `sa-incident` — Incident card (6 exercises, including an introductory concept card)
- `sa-exam-harden` — Exam: stay up and get back [exam] (6 exercises)

### `local_troubleshooting` — Local Troubleshooting Labs

- `sa-lt-ports-procs` — Ports, Processes & EADDRINUSE (4 exercises, including an introductory concept card)
- `sa-lt-perms-logs` — File Permissions, .env & Systemd Logs (4 exercises, including an introductory concept card)
- `sa-lt-backup-recovery` — Backup & Local Recovery Verification (3 exercises, including an introductory concept card)
- `sa-lt-exam` — Checkpoint: Local Troubleshooting [exam] (6 exercises)

### `capstone` — Runbooks

- `sa-day1` — Day one in the office (6 exercises, including an introductory concept card)
- `sa-sitedown` — The site is down (6 exercises, including an introductory concept card)
- `sa-lockout` — Cannot log in (6 exercises, including an introductory concept card)
- `sa-night-disk` — Disk full at night (6 exercises, including an introductory concept card)
- `sa-exam-capstone` — Final exam [exam] (6 exercises)

## Depth now

- Units: 16
- Lessons: 77
- Exams: 16
- Free non-exam lessons: 5
- Exercise types in seed: code_fill, code_order, code_read, match, mcq

## Expansion (Nov 2026)

Applied transfer: `sa-transfer-restore` in `observability_home` diagnoses a failed file service and verifies an isolated backup restore.

Additional bilingual (uk+en) lessons shipped in `packages/content/src/expansion/`.

Modernized core sysadmin exercises added:
- `sa-hw-smart`: S.M.A.R.T. disk health status verification (`smartctl -H /dev/sda`).
- `sa-sysctl-override`: Systemd drop-in override editing without modifying vendor package units (`systemctl edit <unit>`).
- `sa-reach-resolve`: Modern DNS resolution stack troubleshooting under systemd-resolved (`resolvectl status`).
- `sa-ssh-config`: Client SSH config host alias setup in `~/.ssh/config`.
- `sa-ssh-harden`: Server-side SSH hardening with `PasswordAuthentication no`.
- `sa-disk-inodes`: Disk troubleshooting for inode exhaustion (`df -i`).

Fixed translations and answer resilience:
- Fixed Ukrainian mistranslations ("куля" replaced with "спільний ресурс / мережева папка (share)").
- Expanded accepted command variations for `code_fill` (flags order, aliases, case insensitivity).

New units:

- `backups_verify` — Backups you can actually restore (4 lessons including exam)
- `containers_home` — Containers at home: Podman, rootless, systemd (4 lessons including exam)
- `observability_home` — Home observability: journals, rotation, and metrics (4 lessons including exam)
