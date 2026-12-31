import type { CourseContent, LessonContent } from "../types.js";
import { explain, lesson } from "../builders.js";
import { expandCourse } from "./factory.js";

function projectConcept(
  id: string,
  promptUk: string,
  promptEn: string,
  bodyUk: string,
  extra: { bodyEn: string; keyPointsUk: string[]; keyPointsEn: string[] },
) {
  return {
    id,
    type: "concept" as const,
    promptUk,
    promptEn,
    bodyUk,
    bodyEn: extra.bodyEn,
    keyPointsUk: extra.keyPointsUk,
    keyPointsEn: extra.keyPointsEn,
  };
}

const PYTHON_FOR_AI_PROJECTS: Record<string, LessonContent[]> = {
  py_async: [
    lesson(
      "py-mid-project-jsonl-cleaner",
      "Міні-проєкт: Валідатор і батчер JSONL-датасету на Python",
      "Mini-project: Python JSONL Dataset Validator & Batcher",
      3,
      false,
      [
        projectConcept(
          "py-mid-c1",
          "Специфікація міні-проєкту: чистий JSONL-пайплайн для AI",
          "Mini-project spec: clean JSONL pipeline for AI",
          "Побудуйте детермінований Python-модуль для очищення сирого JSONL-датасету: пропуск битих рядків із лічильником, дедуплікація за `id`, розбиття на батчі фіксованого розміру `batch_size` та логування статистики.",
          {
            bodyEn:
              "Build a deterministic Python module to clean raw JSONL datasets: skip malformed lines with a counter, deduplicate by `id`, chunk into fixed `batch_size` batches, and report summary stats.",
            keyPointsUk: [
              "Один битий JSON-рядок не повинен валити весь тренувальний або eval-прогін",
              "Дедуплікація за id через set() запобігає витоку даних між train і eval",
              "Генератор батчів (yield) тримає пам'ять O(batch_size) замість завантаження всього файлу",
            ],
            keyPointsEn: [
              "One malformed JSON line must not crash an entire training or eval run",
              "Deduplicating by id via set() prevents leakage across train and eval splits",
              "Batch generators (yield) keep memory O(batch_size) instead of loading the entire file",
            ],
          },
        ),
        {
          id: "py-mid-proj",
          type: "code_project",
          promptUk:
            "Доповніть `dataset.py`: додайте `try/except json.JSONDecodeError`, дедуплікацію за `seen = set()` та генератор `chunked(items, size)` через `yield`.",
          promptEn:
            "Complete `dataset.py`: add `try/except json.JSONDecodeError`, deduplication with `seen = set()`, and a `chunked(items, size)` generator using `yield`.",
          files: [
            {
              id: "py",
              name: "dataset.py",
              language: "python",
              starter: [
                "import json",
                "",
                "def clean_jsonl(lines):",
                "    # TODO: catch json.JSONDecodeError and deduplicate by row[\"id\"]",
                "    return [json.loads(line) for line in lines]",
                "",
                "def chunked(items, size):",
                "    # TODO: yield slices of length size",
                "    return []",
              ].join("\n"),
            },
          ],
          checks: [
            {
              fileId: "py",
              contains: ["json.JSONDecodeError", "set()", "yield", "range("],
              forbidden: ["TODO"],
            },
          ],
          hintUk: "Обгорніть json.loads(line) у try/except json.JSONDecodeError, перевірте row_id not in seen, а в chunked використайте for i in range(0, len(items), size): yield items[i:i + size].",
          hintEn: "Wrap json.loads(line) in try/except json.JSONDecodeError, track seen = set(), and in chunked use for i in range(0, len(items), size): yield items[i:i + size].",
          explanationUk: "Стійкий парсер JSONL із генератором батчів — базовий будівельний блок будь-якого AI-пайплайна на Python.",
          explanationEn: "A fault-tolerant JSONL parser with a batch generator is a core building block of every Python AI pipeline.",
        },
        {
          id: "py-mid-judge",
          type: "code_judge",
          language: "python",
          promptUk:
            "Реалізуйте `clean_jsonl(lines)`, яка пропускає биті JSON-рядки й дублікати за `id`, повертаючи список валідних `id` та кількість пропущених рядків у JSON.",
          promptEn:
            "Implement `clean_jsonl(lines)` that skips invalid JSON lines and duplicate `id`s, printing valid `id`s and the skipped count as JSON.",
          starter: [
            "import json",
            "lines = ['{\"id\":\"1\",\"text\":\"ok\"}', '{bad', '{\"id\":\"1\",\"text\":\"dup\"}', '{\"id\":\"2\",\"text\":\"hi\"}']",
            "def clean_jsonl(lines):",
            "    # TODO: return (valid_ids, skipped_count)",
            "    return ([], 0)",
            "ids, skipped = clean_jsonl(lines)",
            "print(json.dumps({\"ids\": ids, \"skipped\": skipped}, separators=(\",\", \":\")))",
          ].join("\n"),
          tests: [
            { type: "stdout_equals", value: '{"ids":["1","2"],"skipped":2}' },
            { type: "exit_code", value: 0 },
          ],
          forbiddenSource: ["TODO"],
          explanationUk: "Явний підрахунок пропущених рядків дозволяє відстежувати деградацію якості вхідних даних.",
          explanationEn: "Counting skipped records explicitly lets pipelines alert on input data quality degradation.",
        },
        explain(
          "py-mid-e1",
          "Чому для великих JSONL-файлів у Python-пайплайнах використовують генератор (yield), а не побудову повного списку батчів у пам'яті?",
          "Why do Python AI pipelines stream large JSONL files with a generator (yield) instead of materializing all batches in a list?",
          [
            { labelUk: "обмежена пам'ять", labelEn: "bounded memory", anyOf: ["пам'ят", "ram", "oom", "memory", "o(batch", "постійн"] },
            { labelUk: "ліниве читання потоком", labelEn: "lazy streaming", anyOf: ["поток", "лінив", "yield", "stream", "lazy", "порці"] },
          ],
          {
            minWords: 10,
            passRatio: 0.6,
            sampleAnswerUk:
              "Генератор через yield читає й віддає дані по одному батчу ліниво, тому споживання RAM залишається обмеженим і пайплайн не падає з OOM на гігабайтних датасетах.",
            sampleAnswerEn:
              "A yield generator streams one batch at a time lazily, keeping RAM usage bounded so gigabyte-scale datasets do not trigger out-of-memory crashes.",
          },
        ),
      ],
    ),
  ],
  py_applied_support_parser: [
    lesson(
      "py-forgeboard-capstone-lab",
      "Капстоун-проєкт: ForgeBoard M18 — Парсер звернень підтримки та детермінований eval-пайплайн",
      "Capstone Project: ForgeBoard M18 — Support Ticket Parser & Deterministic Eval Pipeline",
      4,
      false,
      [
        projectConcept(
          "py-cap-c1",
          "Капстоун ForgeBoard M18: структурований парсинг і оцінка точності",
          "ForgeBoard M18 Capstone: Structured Parsing & Accuracy Evaluation",
          "У фінальному проєкті ви будуєте пайплайн обробки звернень підтримки ForgeBoard: валідація обов'язкових полів (`ticket_id`, `priority`, `category`), нормалізація тексту, ретрай із backoff та обчислення macro-accuracy на golden-наборі.\n\nЛокальна лабораторія `forgeboard-m18-python-ai` перевіряє всі кроки командою `pnpm test`.",
          {
            bodyEn:
              "In the capstone you build ForgeBoard's support ticket pipeline: required-field validation (`ticket_id`, `priority`, `category`), text normalization, bounded retries, and accuracy evaluation against a golden set.\n\nThe local lab `forgeboard-m18-python-ai` verifies every step via `pnpm test`.",
            keyPointsUk: [
              "Схема відповіді моделі валідується до запису в БД, а не після інциденту",
              "Детермінований eval-набір фіксує регресії точності при зміні промпту чи моделі",
              "Обмежений timeout і max_retries захищають воркери від зависання",
            ],
            keyPointsEn: [
              "Validate model output schemas before persisting to downstream systems",
              "A deterministic golden eval set catches accuracy regressions across prompt/model changes",
              "Bounded timeouts and max_retries prevent worker pool exhaustion",
            ],
          },
        ),
        {
          id: "py-cap-proj",
          type: "code_project",
          promptUk:
            "Реалізуйте `parser.py` (перевірка дозволених `priority` і обов'язкових полів), `eval.py` (розрахунок accuracy) та заповніть `rubric.md`.",
          promptEn:
            "Implement `parser.py` (allowed `priority` and required fields), `eval.py` (accuracy metric), and complete `rubric.md`.",
          files: [
            {
              id: "parser",
              name: "parser.py",
              language: "python",
              starter: "ALLOWED_PRIORITIES = {\"low\", \"medium\", \"high\"}\n\ndef validate_ticket(row):\n    # TODO: check ticket_id, category, and priority in ALLOWED_PRIORITIES\n    return True",
            },
            {
              id: "eval",
              name: "eval.py",
              language: "python",
              starter: "def accuracy(expected, predicted):\n    # TODO: compute exact match ratio\n    return 0.0",
            },
            {
              id: "md",
              name: "rubric.md",
              language: "markdown",
              starter: "# Eval Rubric\nTODO",
            },
          ],
          checks: [
            { fileId: "parser", contains: ["ALLOWED_PRIORITIES", "ticket_id", "category", "priority"], forbidden: ["TODO"] },
            { fileId: "eval", contains: ["zip(", "sum(", "len("], forbidden: ["TODO"] },
            { fileId: "md", contains: ["schema", "golden", "timeout"], forbidden: ["TODO"] },
          ],
          hintUk: "У parser.py перевірте наявність ticket_id, category та row.get(\"priority\") in ALLOWED_PRIORITIES; у eval.py використайте sum(1 for e, p in zip(expected, predicted) if e == p) / len(expected); у rubric.md опишіть schema, golden set і timeout.",
          hintEn: "In parser.py validate ticket_id, category, and row.get(\"priority\") in ALLOWED_PRIORITIES; in eval.py compute sum(1 for e, p in zip(expected, predicted) if e == p) / len(expected); in rubric.md document schema, golden set, and timeout.",
          explanationUk: "Чітка валідація схеми й автоматичний розрахунок accuracy формують надійний контракт AI-пайплайна.",
          explanationEn: "Strict schema validation and automated accuracy scoring form a reliable AI pipeline contract.",
        },
        {
          id: "py-cap-judge",
          type: "code_judge",
          language: "python",
          promptUk:
            "Реалізуйте `accuracy(expected, predicted)` і виведіть округлене до 2 знаків значення для 4 прикладів (3 збіги з 4 = `0.75`).",
          promptEn:
            "Implement `accuracy(expected, predicted)` and print the value rounded to 2 decimals for 4 examples (3/4 matches = `0.75`).",
          starter: [
            "def accuracy(expected, predicted):",
            "    # TODO: return exact match accuracy",
            "    return 0.0",
            "print(f\"{accuracy([\"billing\",\"bug\",\"bug\",\"auth\"], [\"billing\",\"bug\",\"auth\",\"auth\"]):.2f}\")",
          ].join("\n"),
          tests: [
            { type: "stdout_equals", value: "0.75" },
            { type: "exit_code", value: 0 },
          ],
          forbiddenSource: ["TODO"],
          explanationUk: "Поєднання zip() і sum() дає лаконічну й безпомилкову метрику exact-match accuracy.",
          explanationEn: "Combining zip() and sum() gives a concise, bug-free exact-match accuracy metric.",
        },
        explain(
          "py-cap-e1",
          "Навіщо валідувати JSON-відповідь LLM проти суворої схеми до збереження результату в бізнес-базу даних?",
          "Why should you validate LLM JSON outputs against a strict schema before saving them to a business database?",
          [
            { labelUk: "галюцинації й невалідні значення", labelEn: "hallucinated/invalid values", anyOf: ["галюцин", "невалід", "зайв", "enum", "hallucinat", "invalid", "unexpected"] },
            { labelUk: "захист downstream-систем", labelEn: "protect downstream systems", anyOf: ["бд", "збій", "контракт", "downstream", "crash", "corrupt", "database", "безпек"] },
          ],
          {
            minWords: 10,
            passRatio: 0.6,
            sampleAnswerUk:
              "LLM може повернути вигаданий priority або пропустити обов'язкове поле. Валідація схеми на вході відсікає биті відповіді, дозволяє зробити контрольований retry або fallback і захищає БД від пошкодження даних.",
            sampleAnswerEn:
              "An LLM can invent an unknown priority or omit required fields. Validating the schema at the boundary catches malformed outputs, triggers controlled retry/fallback, and protects the database from corrupt data.",
          },
        ),
      ],
    ),
  ],
};

const AGENTIC_PROJECTS: Record<string, LessonContent[]> = {
  ag_rag: [
    lesson(
      "ag-mid-project-tool-guard",
      "Міні-проєкт: Валідатор викликів інструментів та джерел RAG",
      "Mini-project: Tool-Call Allowlist & RAG Citation Validator",
      3,
      false,
      [
        projectConcept(
          "ag-mid-c1",
          "Специфікація міні-проєкту: безпечний tool router для агента",
          "Mini-project spec: safe tool router for an agent",
          "Реалізуйте маршрутизатор викликів інструментів агента, який пропускає лише дозволені read-only інструменти з allowlist, валідує аргументи і вимагає цитування `docId` із повернутих RAG-фрагментів.",
          {
            bodyEn:
              "Build an agent tool router that permits only allowlisted read-only tools, validates arguments, and verifies that every citation `docId` exists in retrieved RAG chunks.",
            keyPointsUk: [
              "Довільне ім'я інструмента від моделі завжди перевіряється за allowlist",
              "Цитування docId звіряється з реально повернутими чанками, щоб відловити вигадані посилання",
              "Заборонений виклик повертає структуровану помилку, а не кидає неконтрольований виняток",
            ],
            keyPointsEn: [
              "Every model-proposed tool name must be checked against an explicit allowlist",
              "Cited docIds must exist in the retrieved chunks to catch fabricated citations",
              "Rejected tool calls return structured errors rather than crashing the agent loop",
            ],
          },
        ),
        {
          id: "ag-mid-proj",
          type: "code_project",
          promptUk:
            "Завершіть `tool-router.js`: перевірте `ALLOWED_TOOLS.has(call.name)` і реалізуйте `verifyCitations(citedIds, retrievedIds)`.",
          promptEn:
            "Complete `tool-router.js`: enforce `ALLOWED_TOOLS.has(call.name)` and implement `verifyCitations(citedIds, retrievedIds)`.",
          files: [
            {
              id: "js",
              name: "tool-router.js",
              language: "javascript",
              starter: [
                'const ALLOWED_TOOLS = new Set(["search_kb", "get_ticket"]);',
                "export function routeToolCall(call) {",
                "  // TODO: reject unknown tool names",
                "  return { allowed: true, tool: call.name };",
                "}",
                "export function verifyCitations(citedIds, retrievedIds) {",
                "  // TODO: return true only if every citedId is in retrievedIds",
                "  return true;",
                "}",
              ].join("\n"),
            },
          ],
          checks: [
            { fileId: "js", contains: ["ALLOWED_TOOLS.has(", "new Set(", ".every("], forbidden: ["TODO"] },
          ],
          hintUk: "У routeToolCall перевірте if (!ALLOWED_TOOLS.has(call.name)) return { allowed: false, reason: \"tool_not_allowed\" }; у verifyCitations побудуйте const known = new Set(retrievedIds); return citedIds.every((id) => known.has(id));",
          hintEn: "In routeToolCall check if (!ALLOWED_TOOLS.has(call.name)) return { allowed: false, reason: \"tool_not_allowed\" }; in verifyCitations use const known = new Set(retrievedIds); return citedIds.every((id) => known.has(id));",
          explanationUk: "Явний allowlist інструментів і перевірка цитат — основа надійної агентної архітектури.",
          explanationEn: "Explicit tool allowlists and citation grounding are foundational to trustworthy agents.",
        },
        {
          id: "ag-mid-judge",
          type: "code_judge",
          language: "javascript",
          promptUk:
            "Реалізуйте `verifyCitations(cited, retrieved)`, яка повертає список вигаданих (не знайдених у `retrieved`) ідентифікаторів. Виведіть результат у JSON.",
          promptEn:
            "Implement `verifyCitations(cited, retrieved)` returning an array of fabricated IDs missing from `retrieved`. Print the result as JSON.",
          starter: [
            "function findFabricated(cited, retrieved) {",
            "  // TODO: return IDs in cited that are not in retrieved",
            "  return [];",
            "}",
            'console.log(JSON.stringify(findFabricated(["d1","d9","d2"], ["d1","d2","d3"])));',
          ].join("\n"),
          tests: [
            { type: "stdout_equals", value: '["d9"]' },
            { type: "exit_code", value: 0 },
          ],
          forbiddenSource: ["TODO"],
          explanationUk: "Порівняння цитат із множиною retrieved IDs миттєво виявляє вигадані посилання.",
          explanationEn: "Comparing citations against the retrieved ID set immediately catches fabricated references.",
        },
        explain(
          "ag-mid-e1",
          "Чому не можна передавати всі write-інструменти (delete_user, refund_order) агенту без явного підтвердження людини (human-in-the-loop)?",
          "Why must high-impact write tools (delete_user, refund_order) require explicit human-in-the-loop approval instead of automatic execution?",
          [
            { labelUk: "незворотна дія", labelEn: "irreversible impact", anyOf: ["незворот", "втрат", "грош", "irreversible", "destructive", "damage", "money"] },
            { labelUk: "помилка або prompt injection", labelEn: "model error or prompt injection", anyOf: ["ін'єкц", "помилк", "галюцин", "injection", "mistake", "hallucinat", "untrusted"] },
          ],
          {
            minWords: 10,
            passRatio: 0.6,
            sampleAnswerUk:
              "Через галюцинацію моделі або prompt injection у тексті тікета агент може викликати незворотну дію з фінансовими чи даними наслідками. Підтвердження людини ставить контрольовану межу безпеки.",
            sampleAnswerEn:
              "Model hallucinations or prompt injection in untrusted ticket text can trigger irreversible destructive or financial actions. Human-in-the-loop approval creates an explicit safety boundary.",
          },
        ),
      ],
    ),
  ],
  ag_applied_support_flow: [
    lesson(
      "ag-forgeboard-capstone-lab",
      "Капстоун-проєкт: ForgeBoard M19 — Обмежений агентний цикл із бюджетом кроків і захистом від зациклення",
      "Capstone Project: ForgeBoard M19 — Bounded Agent Loop with Step Budget & Loop Guard",
      4,
      false,
      [
        projectConcept(
          "ag-cap-c1",
          "Капстоун ForgeBoard M19: надійний цикл tool-calling агента",
          "ForgeBoard M19 Capstone: Reliable Tool-Calling Agent Loop",
          "У фінальному проєкті ви будуєте виконавець агентного циклу ForgeBoard: жорсткий ліміт кроків (`maxSteps`), детектор повторюваних викликів одного й того самого інструмента (loop guard), allowlist інструментів та ескалація людині (`handoff`) замість нескінченного циклу.\n\nЛокальна лабораторія `forgeboard-m19-agentic` перевіряє всі захисні механізми через `pnpm test`.",
          {
            bodyEn:
              "In the capstone you build ForgeBoard's agent loop runner: a hard `maxSteps` budget, repeated-call loop detection, tool allowlisting, and structured human `handoff` instead of infinite loops.\n\nThe local lab `forgeboard-m19-agentic` verifies every safeguard with `pnpm test`.",
            keyPointsUk: [
              "Кожен цикл має maxSteps і budget на токени/виклики",
              "Повторення однакового (tool, args) сигналізує про зациклення і переводить задачу в handoff",
              "Трасування кожного кроку (trace) потрібне для відтворюваного дебагу інцидентів",
            ],
            keyPointsEn: [
              "Every agent loop enforces a strict maxSteps and tool-call budget",
              "Repeating identical (tool, args) signals a loop and triggers structured handoff",
              "Per-step execution traces make incident debugging reproducible",
            ],
          },
        ),
        {
          id: "ag-cap-proj",
          type: "code_project",
          promptUk:
            "Реалізуйте `agent-loop.js` (бюджет `maxSteps`, детектор повторів `seenCalls`, статус `handoff`) та задокументуйте політику ескалації в `runbook.md`.",
          promptEn:
            "Implement `agent-loop.js` (`maxSteps` budget, `seenCalls` loop guard, `handoff` status) and document the escalation policy in `runbook.md`.",
          files: [
            {
              id: "js",
              name: "agent-loop.js",
              language: "javascript",
              starter: "export function runAgent(steps, maxSteps = 5) {\n  // TODO: stop on maxSteps or duplicate tool+args and return handoff\n  return { status: \"done\", executed: steps.length };\n}",
            },
            {
              id: "md",
              name: "runbook.md",
              language: "markdown",
              starter: "# Agent Runbook\nTODO",
            },
          ],
          checks: [
            { fileId: "js", contains: ["maxSteps", "new Set()", "handoff", "JSON.stringify"], forbidden: ["TODO"] },
            { fileId: "md", contains: ["maxSteps", "allowlist", "handoff"], forbidden: ["TODO"] },
          ],
          hintUk: "Створіть const seenCalls = new Set(), ітеруйте до maxSteps, формуйте ключ через JSON.stringify(step) — при повторі або вичерпанні maxSteps повертайте { status: \"handoff\", ... }.",
          hintEn: "Create const seenCalls = new Set(), iterate up to maxSteps, key each call with JSON.stringify(step), and return { status: \"handoff\", ... } on duplicate call or budget exhaustion.",
          explanationUk: "Обмеження кроків і детекція циклів захищають бюджет і запобігають зависанню агентних воркерів.",
          explanationEn: "Step budgets and loop detection protect API spend and prevent runaway agent workers.",
        },
        {
          id: "ag-cap-judge",
          type: "code_judge",
          language: "javascript",
          promptUk:
            "Реалізуйте `runLoop(calls, maxSteps)`, яка зупиняється зі статусом `loop_detected`, якщо однаковий `(tool, args)` трапляється вдруге, або `budget_exceeded`, якщо кроків більше за `maxSteps`. Виведіть результат у JSON.",
          promptEn:
            "Implement `runLoop(calls, maxSteps)` returning `loop_detected` when an identical `(tool, args)` repeats, or `budget_exceeded` when steps exceed `maxSteps`. Print the result as JSON.",
          starter: [
            "function runLoop(calls, maxSteps) {",
            "  // TODO: detect duplicate call or step budget exhaustion",
            "  return { status: \"ok\", steps: 0 };",
            "}",
            'const r1 = runLoop([{tool:"search",args:"a"},{tool:"search",args:"a"}], 5);',
            'const r2 = runLoop([{tool:"a",args:"1"},{tool:"b",args:"2"},{tool:"c",args:"3"}], 2);',
            "console.log(JSON.stringify([r1, r2]));",
          ].join("\n"),
          tests: [
            { type: "stdout_equals", value: '[{"status":"loop_detected","steps":1},{"status":"budget_exceeded","steps":2}]' },
            { type: "exit_code", value: 0 },
          ],
          forbiddenSource: ["TODO"],
          explanationUk: "Явні термінальні статуси дозволяють оркестратору коректно ескалювати задачу людині.",
          explanationEn: "Explicit terminal statuses let the orchestrator escalate cleanly to a human operator.",
        },
        explain(
          "ag-cap-e1",
          "Що має містити трасування (trace) кожного кроку агента, щоб після інциденту можна було відтворити причину помилки?",
          "What must each agent step trace record so engineers can reproduce the root cause after an incident?",
          [
            { labelUk: "інструмент і аргументи", labelEn: "tool name and arguments", anyOf: ["інструмент", "аргумент", "tool", "args", "input", "вхід"] },
            { labelUk: "результат і затримка", labelEn: "output, error, latency", anyOf: ["результат", "помилк", "затримк", "output", "error", "latency", "ms", "токен"] },
            { labelUk: "версія промпту/моделі", labelEn: "prompt/model version", anyOf: ["версі", "модел", "промпт", "version", "model", "prompt"] },
          ],
          {
            minWords: 12,
            passRatio: 0.6,
            sampleAnswerUk:
              "Трейс кроку має зберігати версію промпту й моделі, ім'я викликаного інструмента, валідовані аргументи, результат або помилку, витрачені токени та затримку в мс.",
            sampleAnswerEn:
              "Each step trace should capture the prompt and model version, tool name, validated arguments, output or error, token usage, and latency in ms.",
          },
        ),
      ],
    ),
  ],
};

const LLMOPS_PROJECTS: Record<string, LessonContent[]> = {
  lo_cloud: [
    lesson(
      "lo-mid-project-eval-gate",
      "Міні-проєкт: Релізний Eval-гейт і бюджет вартості LLM",
      "Mini-project: LLM Release Eval Gate & Cost Budget",
      3,
      false,
      [
        projectConcept(
          "lo-mid-c1",
          "Специфікація міні-проєкту: автоматичний release gate для промптів",
          "Mini-project spec: automated prompt release gate",
          "Створіть CI-гейт, який блокує викатку нової версії промпту, якщо точність на golden-наборі впала нижче `0.90`, p95 латентність перевищила `1800 ms` або вартість 1000 запитів перевищила бюджет.",
          {
            bodyEn:
              "Build a CI release gate that blocks a new prompt version if golden-set accuracy drops below `0.90`, p95 latency exceeds `1800 ms`, or cost per 1,000 requests exceeds budget.",
            keyPointsUk: [
              "Якість, латентність і вартість перевіряються разом як єдиний релізний контракт",
              "Кожен промпт має незмінну версію (semver) у реєстрі для миттєвого rollback",
              "Оцінка вартості рахується окремо для input- і output-токенів",
            ],
            keyPointsEn: [
              "Quality, latency, and cost are gated together as one release contract",
              "Every prompt carries an immutable version in a registry for instant rollback",
              "Cost estimation prices input and output tokens separately",
            ],
          },
        ),
        {
          id: "lo-mid-proj",
          type: "code_project",
          promptUk:
            "Реалізуйте `gate.js` (перевірка `accuracy`, `p95Ms`, `costPer1k`) та опишіть пороги SLO у `slo.json`.",
          promptEn:
            "Implement `gate.js` (check `accuracy`, `p95Ms`, `costPer1k`) and define SLO thresholds in `slo.json`.",
          files: [
            {
              id: "js",
              name: "gate.js",
              language: "javascript",
              starter: "export function evaluateRelease(metrics, slo) {\n  // TODO: return { promote, reasons }\n  return { promote: true, reasons: [] };\n}",
            },
            {
              id: "json",
              name: "slo.json",
              language: "json",
              starter: "{\n  \"TODO\": true\n}",
            },
          ],
          checks: [
            { fileId: "js", contains: ["accuracy", "p95Ms", "costPer1k", "reasons"], forbidden: ["TODO"] },
            { fileId: "json", contains: ['"minAccuracy"', '"maxP95Ms"', '"maxCostPer1kUsd"'], forbidden: ["TODO"] },
          ],
          hintUk: "У gate.js порівняйте metrics.accuracy < slo.minAccuracy, metrics.p95Ms > slo.maxP95Ms та metrics.costPer1k > slo.maxCostPer1kUsd, додаючи причини в масив reasons.",
          hintEn: "In gate.js compare metrics.accuracy < slo.minAccuracy, metrics.p95Ms > slo.maxP95Ms, and metrics.costPer1k > slo.maxCostPer1kUsd, pushing each failure into reasons.",
          explanationUk: "Формалізований eval-гейт робить оновлення промптів і моделей таким же керованим, як реліз коду.",
          explanationEn: "A formalized eval gate makes prompt and model rollouts as disciplined as code releases.",
        },
        {
          id: "lo-mid-judge",
          type: "code_judge",
          language: "javascript",
          promptUk:
            "Реалізуйте `estimateCostUsd(inTokens, outTokens, inPer1M, outPer1M)` і виведіть вартість 1000 запитів (по 500 in / 200 out при $2/1M in і $8/1M out), округлену до 2 знаків.",
          promptEn:
            "Implement `estimateCostUsd(inTokens, outTokens, inPer1M, outPer1M)` and print the cost for 1,000 requests (500 in / 200 out at $2/1M in and $8/1M out) rounded to 2 decimals.",
          starter: [
            "function estimateCostUsd(inTokens, outTokens, inPer1M, outPer1M) {",
            "  // TODO: calculate USD cost",
            "  return 0;",
            "}",
            "console.log(estimateCostUsd(500 * 1000, 200 * 1000, 2, 8).toFixed(2));",
          ].join("\n"),
          tests: [
            { type: "stdout_equals", value: "2.60" },
            { type: "exit_code", value: 0 },
          ],
          forbiddenSource: ["TODO"],
          explanationUk: "Окремий облік input і output токенів критичний, бо генерація зазвичай у 3–5 разів дорожча за вхідний контекст.",
          explanationEn: "Pricing input and output tokens separately is essential because output tokens typically cost 3–5x more.",
        },
        explain(
          "lo-mid-e1",
          "Чому небезпечно змінювати системний промпт напряму в продакшені без версіонування і golden-set eval?",
          "Why is editing a system prompt directly in production without versioning and golden-set evals dangerous?",
          [
            { labelUk: "тихі регресії", labelEn: "silent regressions", anyOf: ["регрес", "якост", "regression", "degrad", "quality", "злам"] },
            { labelUk: "швидкий відкат (rollback)", labelEn: "fast rollback", anyOf: ["відкат", "rollback", "версі", "version", "revert", "повернут"] },
          ],
          {
            minWords: 10,
            passRatio: 0.6,
            sampleAnswerUk:
              "Невелика правка промпту може непомітно зламати формат JSON або знизити точність на крайових кейсах. Без версіонування й eval-набору регресія потрапить до користувачів і не буде швидкого rollback.",
            sampleAnswerEn:
              "A small prompt tweak can silently break JSON formatting or hurt edge-case accuracy. Without versioning and a golden eval set, regressions hit users with no reliable instant rollback.",
          },
        ),
      ],
    ),
  ],
  lo_applied_release_gate: [
    lesson(
      "lo-forgeboard-capstone-lab",
      "Капстоун-проєкт: ForgeBoard M20 — Реєстр промптів, SLO-гейт і canary rollback",
      "Capstone Project: ForgeBoard M20 — Prompt Registry, SLO Gate & Canary Rollback",
      4,
      false,
      [
        projectConcept(
          "lo-cap-c1",
          "Капстоун ForgeBoard M20: безпечний життєвий цикл LLM у продакшені",
          "ForgeBoard M20 Capstone: Safe Production LLM Lifecycle",
          "У фінальному проєкті ви будуєте LLMOps release controller для ForgeBoard: незмінні версії промптів, автоматичний SLO-гейт (точність, латентність, вартість) та миттєвий canary rollback на попередню стабільну версію при порушенні порогів.\n\nЛокальна лабораторія `forgeboard-m20-llmops` перевіряє весь цикл командою `pnpm test`.",
          {
            bodyEn:
              "In the capstone you build ForgeBoard's LLMOps release controller: immutable prompt versions, an automated SLO gate (accuracy, latency, cost), and instant canary rollback to the last known-good version on threshold breach.\n\nThe local lab `forgeboard-m20-llmops` verifies the full lifecycle via `pnpm test`.",
            keyPointsUk: [
              "Canary отримує малу частку трафіку (напр., 10%) і автоматично відкочується при порушенні SLO",
              "Активна версія промпту завжди перемикається атомарно через реєстр, а не редагуванням рядка",
              "Fallback-провайдер і circuit breaker захищають користувачів при збої основного API",
            ],
            keyPointsEn: [
              "Canary traffic starts small (e.g., 10%) and rolls back automatically on SLO breach",
              "Active prompt versions switch atomically via a registry rather than in-place edits",
              "Provider fallback and circuit breakers protect users during upstream outages",
            ],
          },
        ),
        {
          id: "lo-cap-proj",
          type: "code_project",
          promptUk:
            "Реалізуйте `canary.js` (перевірка canary-метрик і `rollback` на `stableVersion`) та заповніть операційний регламент у `release-policy.md`.",
          promptEn:
            "Implement `canary.js` (evaluate canary metrics and `rollback` to `stableVersion`) and complete the rollout policy in `release-policy.md`.",
          files: [
            {
              id: "js",
              name: "canary.js",
              language: "javascript",
              starter: "export function decideCanary(state, canaryMetrics, slo) {\n  // TODO: promote or rollback to state.stableVersion\n  return { action: \"promote\", activeVersion: state.canaryVersion };\n}",
            },
            {
              id: "md",
              name: "release-policy.md",
              language: "markdown",
              starter: "# LLMOps Release Policy\nTODO",
            },
          ],
          checks: [
            { fileId: "js", contains: ["stableVersion", "rollback", "minAccuracy", "maxErrorRate"], forbidden: ["TODO"] },
            { fileId: "md", contains: ["canary", "rollback", "fallback"], forbidden: ["TODO"] },
          ],
          hintUk: "У canary.js перевірте canaryMetrics.accuracy < slo.minAccuracy || canaryMetrics.errorRate > slo.maxErrorRate — тоді повертайте { action: \"rollback\", activeVersion: state.stableVersion }.",
          hintEn: "In canary.js check canaryMetrics.accuracy < slo.minAccuracy || canaryMetrics.errorRate > slo.maxErrorRate and return { action: \"rollback\", activeVersion: state.stableVersion }.",
          explanationUk: "Автоматизований canary rollback обмежує радіус ураження невдалого промпту чи моделі.",
          explanationEn: "Automated canary rollback bounds the blast radius of a bad prompt or model upgrade.",
        },
        {
          id: "lo-cap-judge",
          type: "code_judge",
          language: "javascript",
          promptUk:
            "Реалізуйте `decideCanary(stable, canary, metrics, slo)`, яка повертає `{ action: 'rollback', version: stable }` при `accuracy < minAccuracy` або `errorRate > maxErrorRate`, інакше `{ action: 'promote', version: canary }`. Виведіть результат для двох кейсів у JSON.",
          promptEn:
            "Implement `decideCanary(stable, canary, metrics, slo)` returning `{ action: 'rollback', version: stable }` on `accuracy < minAccuracy` or `errorRate > maxErrorRate`, else `{ action: 'promote', version: canary }`. Print both cases as JSON.",
          starter: [
            "function decideCanary(stable, canary, metrics, slo) {",
            "  // TODO: implement rollback vs promote decision",
            "  return { action: \"promote\", version: canary };",
            "}",
            "const slo = { minAccuracy: 0.9, maxErrorRate: 0.02 };",
            'console.log(JSON.stringify([decideCanary("v1","v2",{accuracy:0.85,errorRate:0.01},slo), decideCanary("v1","v2",{accuracy:0.94,errorRate:0.01},slo)]));'
          ].join("\n"),
          tests: [
            { type: "stdout_equals", value: '[{"action":"rollback","version":"v1"},{"action":"promote","version":"v2"}]' },
            { type: "exit_code", value: 0 },
          ],
          forbiddenSource: ["TODO"],
          explanationUk: "Чітка функція рішення canary усуває суб'єктивність під час релізів LLM.",
          explanationEn: "An explicit canary decision function removes guesswork from LLM rollouts.",
        },
        explain(
          "lo-cap-e1",
          "Чому для оцінки продакшн-якості LLM потрібні і офлайн golden-set evals у CI, і онлайн-метрики (error rate, thumbs-down, fallback rate)?",
          "Why do production LLM systems need both offline golden-set evals in CI and online telemetry (error rate, user feedback, fallback rate)?",
          [
            { labelUk: "офлайн-гейт до релізу", labelEn: "offline pre-release gate", anyOf: ["офлайн", "golden", "ci", "до релізу", "offline", "pre-release", "regression"] },
            { labelUk: "дрейф реального трафіку", labelEn: "live traffic drift", anyOf: ["онлайн", "дрейф", "трафік", "реальн", "online", "drift", "live", "production", "user"] },
          ],
          {
            minWords: 12,
            passRatio: 0.6,
            sampleAnswerUk:
              "Офлайн golden-set у CI ловить відомі регресії ще до деплою, але не бачить нових запитів і дрейфу реального трафіку. Онлайн-телеметрія виявляє падіння якості чи сплеск fallback у проді й запускає rollback.",
            sampleAnswerEn:
              "Offline golden sets in CI catch known regressions before deploy, but cannot predict novel queries or traffic drift. Online telemetry spots live quality drops or fallback spikes and triggers rollback.",
          },
        ),
      ],
    ),
  ],
};

const AI_CORE_PROJECTS: Record<string, Record<string, LessonContent[]>> = {
  python_for_ai: PYTHON_FOR_AI_PROJECTS,
  agentic_systems: AGENTIC_PROJECTS,
  llmops: LLMOPS_PROJECTS,
};

export function expandCourseProjectsAiCore(course: CourseContent): CourseContent {
  const byUnit = AI_CORE_PROJECTS[course.slug];
  return byUnit ? expandCourse(course, byUnit) : course;
}
