# AI Product & Human-in-the-Loop

Slug: `ai_product`
Group: deep
Hub: `/ai-product`
Access: Free for every account (no Pro, trial, or paywall).
Prerequisites: `agentic_systems`, `ai_security`
Recommended next: `devops`

## What this course is

Routing between strong hosted models, local models, and plain Python; turning business requests into boundaries, inputs, and explicit failure criteria; approve/edit/undo HITL patterns; empty/"I don't know" UX and lightweight evals; and a small support-agent design review.

## Local Practice Pack

- **Milestone 22 (`forgeboard-m22-ai-product` v1.0.0)** on lesson `ap-forgeboard-capstone-lab` — `/labs/forgeboard-m22-ai-product-v1.0.0.zip` (`assessmentMode: "local_practice"`, runtime: Node >= 20, pnpm >= 9)

## Program

### `ap_route` — Routing: Strong Hosted Model vs Local Model vs Plain Python

- `ap-rt-matrix` — Choosing Between Frontier Model, Local Model, and Plain Python (4 exercises, including a concept card)
- `ap-rt-code` — Short-Circuiting Deterministic Cases in Code First (4 exercises, including a concept card)
- `ap-rt-exam` — Checkpoint: Model vs Code Routing [exam] (3 exercises)

### `ap_brief` — Product Brief: Boundaries, Inputs, and System Failure Checks

- `ap-br-spec` — Turning a Business Ask into Boundaries, Inputs, and Pass/Fail Checks (4 exercises, including a concept card)
- `ap-br-checks` — Checks a System Can Explicitly Fail On (4 exercises, including a concept card)
- `ap-br-exam` — Checkpoint: AI Product Brief [exam] (3 exercises)

### `ap_hitl` — Approve, Edit, Undo: Humans Own the Irreversible Step

- `ap-hl-patterns` — Three Core HITL Patterns: Approve, Edit, and Undo (4 exercises, including a concept card)
- `ap-hl-state` — Proposal State Machines and Server-Verified Approval (4 exercises, including a concept card)
- `ap-hl-exam` — Checkpoint: Human-in-the-Loop Controls [exam] (3 exercises)

### `ap_failure` — Empty, Wrong, "I Don't Know", and Product-Owner Evals

- `ap-fl-modes` — Designing First-Class Empty, Wrong, and "I Don't Know" States (4 exercises, including a concept card)
- `ap-fl-evals` — Lightweight Evals a Product Owner Can Run Without a Platform (4 exercises, including a concept card)
- `ap-mid-project-handoff-prd` — Mini-project: AI Feature Failure-Mode Map & Escalation Thresholds (4 exercises)
- `ap-fl-exam` — Checkpoint: Failure Modes and Product Evals [exam] (3 exercises)

### `ap_capstone` — Capstone: Design Review of a Small Support Agent

- `ap-cp-review` — What Is a Tool, What Is a Person, and What Is Logged (4 exercises, including a concept card)
- `ap-cp-logging` — Audit Logging for Incident Review Without Leaking Secrets (4 exercises, including a concept card)
- `ap-cp-exam` — Checkpoint: Support Agent Design Review [exam] (3 exercises)

## Depth now

- Units: 9
- Lessons: 27
- Exams: 9
- Free non-exam lessons: 5
- Exercise types in seed: code_fill, code_order, code_read, concept, match, mcq

## Expansion (Nov 2026)

Additional bilingual (uk+en) lessons shipped in `packages/content/src/expansion/`.

New units:

- `ap_pricing_ux` — Token prices in the product: honest expectations (3 lessons including exam)
- `ap_feedback_loop` — Feedback: ratings that actually change the product (3 lessons including exam)
- `ap_launch_checklist` — Launching an AI feature: a checklist, not only a demo (3 lessons including exam)
- `ap_applied_support_handoff` — Route support requests, expose uncertainty, and approve exact outgoing actions (3 lessons including exam)
