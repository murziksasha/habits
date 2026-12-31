# Python for AI

Slug: `python_for_ai`
Group: deep
Hub: `/python-for-ai`
Access: Free for every account (no Pro, trial, or paywall).
Prerequisites: `programming`
Recommended next: `agentic_systems`, `typescript`

## What this course is

Read and repair agent-style Python: values, collections, typed functions, JSON/HTTP shapes, async/await, and AI snippet review. No live Python execution or paid API key required.

## Local Practice Pack

- **Milestone 18 (`forgeboard-m18-python-ai` v1.0.0)** on lesson `py-forgeboard-capstone-lab` — `/labs/forgeboard-m18-python-ai-v1.0.0.zip` (`assessmentMode: "local_practice"`, runtime: Node >= 20, pnpm >= 9)

## Program

### `py_values` — Values, Booleans, None, and f-strings

- `py-val-bindings` — Bindings, Truthiness, Zero vs None (3 exercises)
- `py-val-fstrings` — f-strings, Brace Escaping, and Safe Formatting (3 exercises)
- `py-val-exam` — Checkpoint: Values, Booleans, and f-strings [exam] (3 exercises)

### `py_collections` — Lists, Dicts, Sets, and Comprehensions

- `py-col-dicts-sets` — Safe Dict Access and Deduplication with Sets (3 exercises)
- `py-col-comprehensions` — Comprehensions Without Mutating While Iterating (3 exercises)
- `py-col-exam` — Checkpoint: Python Collections [exam] (3 exercises)

### `py_functions` — Functions, Exceptions, and Type Hints as Contracts

- `py-fn-contracts` — Type Hints as a Contract for the Next Reader (3 exercises)
- `py-fn-exceptions` — Specific Exceptions Without Silent Swallowing (3 exercises)
- `py-fn-exam` — Checkpoint: Functions and Exceptions [exam] (3 exercises)

### `py_data_io` — JSON and HTTP Call Shapes (Offline)

- `py-io-json` — Defensive JSON Parsing for Model Outputs (3 exercises)
- `py-io-http-shape` — HTTP Call Shape: Method, Headers, Timeout, Status (3 exercises)
- `py-io-exam` — Checkpoint: JSON and HTTP Call Shapes [exam] (3 exercises)

### `py_async` — async / await Without Blocking the Event Loop

- `py-as-await` — Coroutines, Missing await, and Blocking I/O Traps (3 exercises)
- `py-as-gather` — Bounded Concurrency with gather and Semaphore (3 exercises)
- `py-mid-project-jsonl-cleaner` — Mini-project: Python JSONL Dataset Validator & Batcher (4 exercises)
- `py-as-exam` — Checkpoint: async / await [exam] (3 exercises)

### `py_review` — Repairing AI-Written Python Snippets

- `py-rev-bugs` — Three AI Snippet Defects: Wrong Key, Swallowed Error, Unbounded Read (3 exercises)
- `py-rev-fix` — Step-by-Step Snippet Repair and Edge-Case Checks (3 exercises)
- `py-rev-exam` — Checkpoint: Repairing AI Python [exam] (3 exercises)

## Depth now

- Units: 10
- Lessons: 30
- Exams: 10
- Free non-exam lessons: 5
- Exercise types in seed: code_fill, code_order, code_read, match, mcq

## Expansion (Nov 2026)

Additional bilingual (uk+en) lessons shipped in `packages/content/src/expansion/`.

New units:

- `py_typing_contracts` — Annotations, protocols, and data contracts (3 lessons including exam)
- `py_packaging_env` — Environments, dependencies, and a reproducible run (3 lessons including exam)
- `py_pydantic_io` — Pydantic at the boundaries and safe text splitting (3 lessons including exam)
- `py_applied_support_parser` — Validate JSON and bound async calls in a support request handler (3 lessons including exam)

References: [Python JSON decoding](https://docs.python.org/3/library/json.html) and [asyncio timeouts](https://docs.python.org/3/library/asyncio-task.html#asyncio.wait_for).
