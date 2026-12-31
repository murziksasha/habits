# QA Theory

Slug: `qa_theory`
Group: deep
Hub: `/qa-theory`
Access: Free for every account (no Pro, trial, or paywall).
Prerequisites: `programming`
Recommended next: `software_testing`

## What this course is

Deep testing theory: principles, levels, types, black/white-box, STLC, defects, automation, metrics.

## Local Practice Pack

- **Milestone 23 (`forgeboard-m23-qa-theory` v1.0.0)** on lesson `qa-forgeboard-capstone-lab` — `/labs/forgeboard-m23-qa-theory-v1.0.0.zip` (`assessmentMode: "local_practice"`, runtime: Node >= 20, pnpm >= 9)

## Program

### `foundations` — Quality foundations

- `qt-what-quality` — What is software quality (4 exercises)
- `qt-vv` — Verification vs Validation (4 exercises)
- `qt-cost-bug` — Cost of a bug over time (4 exercises)
- `qt-f-exam` — Exam: foundations [exam] (5 exercises)

### `principles` — Testing principles

- `qt-p-exhaustive` — Exhaustive testing is impossible (4 exercises)
- `qt-p-early-cluster` — Early & pesticide & clusters (4 exercises)
- `qt-p-context` — Context & absence of errors (4 exercises)
- `qt-p-exam` — Exam: principles [exam] (5 exercises)

### `levels` — Test levels

- `qt-l-unit` — Unit testing (4 exercises)
- `qt-l-integration` — Integration (4 exercises)
- `qt-l-system-acc` — System & acceptance (4 exercises)
- `qt-l-pyramid` — Test pyramid (4 exercises)
- `qt-l-exam` — Exam: levels [exam] (5 exercises)

### `types-func` — Functional types

- `qt-tf-smoke-sanity` — Smoke & sanity (4 exercises)
- `qt-tf-regression` — Regression & retest (4 exercises)
- `qt-tf-exploratory` — Exploratory & UAT (4 exercises)
- `qt-tf-exam` — Exam: functional types [exam] (5 exercises)

### `types-nonfunc` — Non-functional

- `qt-tn-perf` — Performance (4 exercises)
- `qt-tn-security` — Security & usability (4 exercises)
- `qt-tn-compat-rel` — Compatibility & reliability (4 exercises)
- `qt-tn-exam` — Exam: non-functional [exam] (5 exercises)

### `black-box` — Black-box techniques

- `qt-bb-ep` — Equivalence partitioning (4 exercises)
- `qt-bb-bva` — Boundary value analysis (4 exercises)
- `qt-bb-decision-state` — Decision tables & states (4 exercises)
- `qt-bb-usecase` — Use case testing (4 exercises)
- `qt-bb-exam` — Exam: black-box [exam] (5 exercises)

### `white-box` — White-box

- `qt-wb-coverage` — Coverage basics (4 exercises)
- `qt-wb-limits` — Coverage limits (4 exercises)
- `qt-wb-exam` — Exam: white-box [exam] (4 exercises)

### `stlc-process` — STLC / process

- `qt-st-phases` — STLC phases (4 exercises)
- `qt-st-entry-exit` — Entry / exit criteria (4 exercises)
- `qt-st-shiftleft` — Shift-left in process (4 exercises)
- `qt-st-exam` — Exam: STLC [exam] (5 exercises)

### `artifacts` — Artifacts

- `qt-ar-plan` — Test plan & strategy (4 exercises)
- `qt-ar-cases` — Test cases & RTM (4 exercises)
- `qt-ar-checklist` — Checklists (4 exercises)
- `qa-mid-project-bva-matrix` — Mini-project: Equivalence Partitioning & Boundary Value Matrix (4 exercises)
- `qt-ar-exam` — Exam: artifacts [exam] (4 exercises)

### `defects` — Defects

- `qt-df-sev-pri` — Severity vs priority (4 exercises)
- `qt-df-lifecycle` — Defect lifecycle (4 exercises)
- `qt-df-report-practice` — Bug report practice (5 exercises)
- `qt-df-report` — Good bug report (4 exercises)
- `qt-df-exam` — Exam: defects [exam] (5 exercises)

### `advanced-design` — Advanced design

- `qt-ad-pairwise` — Pairwise intro (4 exercises)
- `qt-ad-risk` — Risk-based testing (4 exercises)
- `qt-ad-exam` — Exam: advanced [exam] (4 exercises)

### `automation-context` — Automation context

- `qt-au-what` — What to automate (4 exercises)
- `qt-au-roi` — ROI & pyramid (4 exercises)
- `qt-au-exam` — Exam: automation [exam] (4 exercises)

### `metrics-risk` — Metrics

- `qt-m-passrate` — Pass rate traps (4 exercises)
- `qt-m-escaped` — Escaped defects (4 exercises)
- `qt-m-exam` — Exam: metrics [exam] (4 exercises)

### `applied-qa-scenarios` — Applied QA Scenarios & Artifacts

- `qa-scen-bug-report-audit` — Bug report audit & quality triage (4 exercises)
- `qa-scen-boundary-matrix-design` — Boundary matrix & decision table design (4 exercises)
- `qa-scen-api-test-matrix` — REST API status & contract test matrix (4 exercises)
- `qa-scen-exam` — Exam: applied QA scenario analysis [exam] (4 exercises)

### `risk_plans_requirements` — Requirements, Risk Assessment, Test Plans & Reproducible Bug Reports

- `qt-req-risk-plan` — From written requirements & risk matrix to a test plan (4 exercises)
- `qt-rpr-exam` — Exam: test strategy & bug reports [exam] (4 exercises)

### `capstone` — Capstone case

- `qt-cap-feature` — Case: new checkout (6 exercises)
- `qt-cap-exam` — Final QA exam [exam] (8 exercises)

## Depth now

- Units: 19
- Lessons: 72
- Exams: 19
- Free non-exam lessons: 6
- Exercise types in seed: code_order, match, mcq

## Expansion (Nov 2026)

Applied transfer: `qa-transfer-risk-triage` in `exploratory_charters` defines the oracle and high-risk tests for concurrent booking and a reproducible defect report.

Additional bilingual (uk+en) lessons shipped in `packages/content/src/expansion/`.

New units:

- `test_data_mgmt` — Test data: synthetics, PII, and refresh (4 lessons including exam)
- `contract_testing` — API contracts, schemas, and compatibility (4 lessons including exam)
- `exploratory_charters` — Exploratory testing: charters, oracles, and tours (4 lessons including exam)
