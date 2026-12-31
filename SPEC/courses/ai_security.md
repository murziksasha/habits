# AI Security

Slug: `ai_security`
Group: deep
Hub: `/ai-security`
Access: Free for every account (no Pro, trial, or paywall).
Prerequisites: `agentic_systems`, `web_security`
Recommended next: `ai_product`

## What this course is

Defensive agent security: tool trust boundaries, indirect prompt injection separation, allowlists and human confirmation, output policy guardrails (NeMo Guardrails, Llama Guard), keeping secrets out of prompts, and local model boundaries (Ollama, vLLM).

## Local Practice Pack

- **Milestone 21 (`forgeboard-m21-ai-security` v1.0.0)** on lesson `as-forgeboard-capstone-lab` — `/labs/forgeboard-m21-ai-security-v1.0.0.zip` (`assessmentMode: "local_practice"`, runtime: Node >= 20, pnpm >= 9)

## Program

### `as_threat` — Threat Model and Trust Boundaries for Agent Tools

- `as-th-boundary` — Tools Can Delete Files, Send Mail, or Move Money: Draw the Trust Boundary (4 exercises, including a concept card)
- `as-th-blast` — Fail-Closed Defaults and Scoping Tool Permissions (4 exercises, including a concept card)
- `as-th-exam` — Checkpoint: Threat Model and Boundaries [exam] (3 exercises)

### `as_injection` — Prompt Injection Defense: Separating Data from Instructions

- `as-in-indirect` — Indirect Prompt Injection Through External Content (4 exercises, including a concept card)
- `as-in-controls` — Defense-in-Depth When Processing Untrusted Sources (4 exercises, including a concept card)
- `as-in-exam` — Checkpoint: Prompt Injection Controls [exam] (3 exercises)

### `as_tools` — Allowlists, Least Privilege, and Human Confirmation

- `as-tl-allowlist` — Allowlists Over Denylists and Least Privilege (4 exercises, including a concept card)
- `as-tl-hitl` — Irreversible Actions Require Human Confirmation (4 exercises, including a concept card)
- `as-tl-exam` — Checkpoint: Allowlists and HITL [exam] (3 exercises)

### `as_guardrails` — Output Policy: NeMo Guardrails and Llama Guard

- `as-gr-policy` — The Role of Output Policy Rails and Safety Classifiers (4 exercises, including a concept card)
- `as-gr-enforce` — Fail-Closed Output Enforcement and Policy Auditing (4 exercises, including a concept card)
- `as-gr-exam` — Checkpoint: Output Policy Guardrails [exam] (3 exercises)

### `as_secrets` — Secrets Out of Prompts and Data Minimization

- `as-sc-prompt` — Secrets Never Belong Inside Any Prompt (4 exercises, including a concept card)
- `as-sc-hosted` — Data Minimization Before Outbound Hosted Model Calls (4 exercises, including a concept card)
- `as-mid-project-pii-redactor` — Mini-project: PII Redactor & Untrusted Data Delimiter (4 exercises)
- `as-sc-exam` — Checkpoint: Secrets and Data Minimization [exam] (3 exercises)

### `as_local` — Local Models: Ollama and vLLM Boundaries

- `as-lc-runtime` — When Ollama or vLLM Fits—and What It Does Not Solve (4 exercises, including a concept card)
- `as-lc-limits` — Securing Local Serving Endpoints and Keeping Guardrails (4 exercises, including a concept card)
- `as-lc-exam` — Checkpoint: Local Models and Limits [exam] (3 exercises)

## Depth now

- Units: 10
- Lessons: 30
- Exams: 10
- Free non-exam lessons: 5
- Exercise types in seed: code_fill, code_order, code_read, concept, match, mcq

## Expansion (Nov 2026)

Additional bilingual (uk+en) lessons shipped in `packages/content/src/expansion/`.

New units:

- `as_data_residency` — Data residency and what goes to the provider (3 lessons including exam)
- `as_jailbreak_evals` — Refusal evaluation: jailbreaks as a regression set (3 lessons including exam)
- `as_log_redaction` — Logs, traces, and the right to be forgotten in AI systems (3 lessons including exam)
- `as_applied_document_attack` — Defend a support agent from document-borne instructions and unsafe sends (3 lessons including exam)

Reference: [OWASP prompt injection prevention](https://cheatsheetseries.owasp.org/cheatsheets/LLM_Prompt_Injection_Prevention_Cheat_Sheet.html).
