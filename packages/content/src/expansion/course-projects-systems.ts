import type { CourseContent, LessonContent } from "../types.js";
import { codeFill, explain, lesson } from "../builders.js";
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

const GO_PROJECTS: Record<string, LessonContent[]> = {
  go_interfaces_errors: [
    lesson(
      "go-mid-project-error-chain",
      "Міні-проєкт: Вузький інтерфейс сховища та обгортання помилок %w у Go",
      "Mini-project: Small Store Interface & %w Error Wrapping in Go",
      3,
      false,
      [
        projectConcept(
          "go-mid-c1",
          "Специфікація міні-проєкту: ідіоматичний Go-сервіс із вузьким інтерфейсом",
          "Mini-project spec: idiomatic Go service with a small interface",
          "Спроєктуйте міні-сервіс завдань на Go: оголосіть вузький інтерфейс `TaskReader` на стороні споживача (лише 1 метод `GetTask`), обгорніть сентинел-помилку `ErrNotFound` через `fmt.Errorf(\"...: %w\", err)` та напишіть table-driven тест із `errors.Is`.",
          {
            bodyEn:
              "Design a Go task mini-service: declare a consumer-side small interface `TaskReader` (only 1 method `GetTask`), wrap sentinel `ErrNotFound` with `fmt.Errorf(\"...: %w\", err)`, and write a table-driven test using `errors.Is`.",
            keyPointsUk: [
              "Інтерфейси в Go визначає споживач (caller), і вони мають бути мінімальними",
              "%w зберігає ланцюжок помилок для errors.Is/errors.As; %v розриває ланцюжок",
              "Table-driven тести з t.Run(tc.name, ...) роблять діагностику прозорою",
            ],
            keyPointsEn: [
              "Go interfaces belong on the consumer side and stay minimal",
              "%w preserves the error chain for errors.Is/errors.As; %v breaks it",
              "Table-driven tests with t.Run(tc.name, ...) keep failures easy to diagnose",
            ],
          },
        ),
        {
          id: "go-mid-proj",
          type: "code_project",
          promptUk:
            "Доповніть `service.go` (інтерфейс `TaskReader`, обгортання помилки через `%w`) та `service_test.go` (table-driven тест із `t.Run` і `errors.Is`).",
          promptEn:
            "Complete `service.go` (`TaskReader` interface, `%w` error wrapping) and `service_test.go` (table-driven test with `t.Run` and `errors.Is`).",
          files: [
            {
              id: "go",
              name: "service.go",
              language: "go",
              starter: [
                "package tasks",
                "",
                'import ("errors"; "fmt")',
                "",
                'var ErrNotFound = errors.New("task not found")',
                "",
                "// TODO: define TaskReader interface and wrap errors with %w",
                "func LoadTitle(id string, err error) (string, error) {",
                '    return "", fmt.Errorf("load %s: %v", id, err)',
                "}",
              ].join("\n"),
            },
            {
              id: "test",
              name: "service_test.go",
              language: "go",
              starter: "package tasks\n// TODO: add table test with t.Run and errors.Is",
            },
          ],
          checks: [
            { fileId: "go", contains: ["type TaskReader interface", "fmt.Errorf", "%w"], forbidden: ["TODO", "%v"] },
            { fileId: "test", contains: ["t.Run(", "errors.Is("], forbidden: ["TODO"] },
          ],
          hintUk: "Оголосіть type TaskReader interface { GetTask(id string) (string, error) }, замініть %v на %w у fmt.Errorf, а в service_test.go перевірте errors.Is(err, ErrNotFound) усередині t.Run.",
          hintEn: "Declare type TaskReader interface { GetTask(id string) (string, error) }, replace %v with %w in fmt.Errorf, and assert errors.Is(err, ErrNotFound) inside t.Run in service_test.go.",
          explanationUk: "Збереження ланцюжка помилок через %w і вузький інтерфейс споживача — золотий стандарт чистого Go-коду.",
          explanationEn: "Preserving error chains with %w and keeping consumer interfaces small is idiomatic Go design.",
        },
        codeFill(
          "go-mid-f1",
          "Яка функція зі стандартної бібліотеки Go перевіряє, чи містить обгорнутий ланцюжок помилок сентинел ErrNotFound?",
          "Which Go standard library function checks whether a wrapped error chain matches sentinel ErrNotFound?",
          "go",
          "if ___(err, ErrNotFound) { return http.StatusNotFound }",
          ["errors.Is"],
          true,
          {
            explanationUk: "errors.Is розгортає весь ланцюжок %w і порівнює кожну помилку з цільовою.",
            explanationEn: "errors.Is unwraps the entire %w chain and checks each error against the target.",
          },
        ),
        explain(
          "go-mid-e1",
          "Чому в Go не можна порівнювати обгорнуту помилку через `err == ErrNotFound` і навіщо використовувати `errors.Is`?",
          "Why does `err == ErrNotFound` fail on wrapped errors in Go, and why should you use `errors.Is` instead?",
          [
            { labelUk: "обгортка змінює значення", labelEn: "wrapping creates a new value", anyOf: ["обгорн", "ланцюж", "нов", "%w", "wrap", "chain", "new error", "unwrap"] },
            { labelUk: "errors.Is розгортає ланцюг", labelEn: "errors.Is unwraps the chain", anyOf: ["errors.is", "розгорт", "перевіряє", "match", "sentinel", "сентинел"] },
          ],
          {
            minWords: 10,
            passRatio: 0.6,
            sampleAnswerUk:
              "fmt.Errorf із %w створює новий тип помилки-обгортки, тому пряме порівняння == повертає false. errors.Is послідовно розгортає ланцюжок Unwrap() і знаходить сентинел ErrNotFound на будь-якому рівні.",
            sampleAnswerEn:
              "fmt.Errorf with %w creates a new wrapper error value, so direct == returns false. errors.Is walks Unwrap() across the chain and matches ErrNotFound at any depth.",
          },
        ),
      ],
    ),
  ],
  go_applied_service: [
    lesson(
      "go-forgeboard-capstone-lab",
      "Капстоун-проєкт: ForgeBoard M24 — Надійний Go HTTP-сервіс із лімітом тіла, context і graceful shutdown",
      "Capstone Project: ForgeBoard M24 — Reliable Go HTTP Service with Body Limit, Context & Graceful Shutdown",
      4,
      false,
      [
        projectConcept(
          "go-cap-c1",
          "Капстоун ForgeBoard M24: продакшн HTTP-сервер на Go",
          "ForgeBoard M24 Capstone: Production Go HTTP Server",
          "У фінальному проєкті ви будуєте надійний HTTP-сервіс на Go: `http.MaxBytesReader` для обмеження тіла запиту, явні `ReadHeaderTimeout`/`WriteTimeout` на `http.Server`, передача `r.Context()` у роботу та `srv.Shutdown(ctx)` по сигналу завершення.\n\nЛокальна лабораторія `forgeboard-m24-go` перевіряє всі контракти сервісу командою `pnpm test`.",
          {
            bodyEn:
              "In the capstone you harden a Go HTTP service: `http.MaxBytesReader` to cap request bodies, explicit `ReadHeaderTimeout`/`WriteTimeout` on `http.Server`, propagating `r.Context()`, and `srv.Shutdown(ctx)` on stop signals.\n\nThe local lab `forgeboard-m24-go` verifies every service contract via `pnpm test`.",
            keyPointsUk: [
              "Стандартний http.ListenAndServe не має таймаутів — у проді завжди конфігурують http.Server",
              "http.MaxBytesReader захищає пам'ять від гігантських тіл запитів",
              "srv.Shutdown(ctx) дає активним запитам коректно завершитися перед зупинкою процесу",
            ],
            keyPointsEn: [
              "Default http.ListenAndServe has no timeouts — production always configures http.Server",
              "http.MaxBytesReader protects memory from oversized request bodies",
              "srv.Shutdown(ctx) drains in-flight requests cleanly before process exit",
            ],
          },
        ),
        {
          id: "go-cap-proj",
          type: "code_project",
          promptUk:
            "Захистіть `server.go`: додайте `http.MaxBytesReader`, `ReadHeaderTimeout`, `r.Context()` та `srv.Shutdown(ctx)`, а також заповніть `ops.md`.",
          promptEn:
            "Harden `server.go`: add `http.MaxBytesReader`, `ReadHeaderTimeout`, `r.Context()`, and `srv.Shutdown(ctx)`, and complete `ops.md`.",
          files: [
            {
              id: "go",
              name: "server.go",
              language: "go",
              starter: [
                "package main",
                'import "net/http"',
                "// TODO: configure http.Server timeouts, MaxBytesReader, r.Context(), and srv.Shutdown",
                "func main() {",
                '    _ = http.ListenAndServe(":8080", nil)',
                "}",
              ].join("\n"),
            },
            {
              id: "md",
              name: "ops.md",
              language: "markdown",
              starter: "# Go Service Ops\nTODO",
            },
          ],
          checks: [
            { fileId: "go", contains: ["http.MaxBytesReader", "ReadHeaderTimeout", "r.Context()", "Shutdown("], forbidden: ["TODO", "http.ListenAndServe("] },
            { fileId: "md", contains: ["MaxBytesReader", "ReadHeaderTimeout", "SIGTERM"], forbidden: ["TODO"] },
          ],
          hintUk: "Замініть http.ListenAndServe на &http.Server{ Addr: \":8080\", ReadHeaderTimeout: 5 * time.Second }, обмежте r.Body через http.MaxBytesReader, передайте r.Context() і викличте srv.Shutdown(ctx).",
          hintEn: "Replace http.ListenAndServe with &http.Server{ Addr: \":8080\", ReadHeaderTimeout: 5 * time.Second }, cap r.Body with http.MaxBytesReader, propagate r.Context(), and call srv.Shutdown(ctx).",
          explanationUk: "Явні таймаути, обмеження тіла й graceful shutdown захищають Go-сервіс від Slowloris, OOM і обірваних запитів при деплої.",
          explanationEn: "Explicit timeouts, body limits, and graceful shutdown protect Go services from Slowloris, OOM, and dropped requests during deploys.",
        },
        codeFill(
          "go-cap-f1",
          "Який метод на http.Server коректно завершує активні запити до виходу з програми?",
          "Which method on http.Server drains active requests cleanly before exiting?",
          "go",
          "err := srv.___(shutdownCtx)",
          ["Shutdown"],
          true,
          {
            explanationUk: "srv.Shutdown(ctx) закриває слухач і чекає завершення поточних запитів у межах дедлайну контексту.",
            explanationEn: "srv.Shutdown(ctx) stops accepting new connections and waits for in-flight requests within the context deadline.",
          },
        ),
        explain(
          "go-cap-e1",
          "Що станеться під час деплою, якщо Go-сервіс використовує http.ListenAndServe без обробки SIGTERM і srv.Shutdown?",
          "What happens during a deploy if a Go service uses http.ListenAndServe without handling SIGTERM and calling srv.Shutdown?",
          [
            { labelUk: "обрив активних запитів", labelEn: "dropped in-flight requests", anyOf: ["обірв", "втрат", "502", "reset", "drop", "in-flight", "активн", "abort"] },
            { labelUk: "graceful drain через Shutdown", labelEn: "graceful drain via Shutdown", anyOf: ["shutdown", "sigterm", "дедлайн", "drain", "заверш", "context"] },
          ],
          {
            minWords: 12,
            passRatio: 0.6,
            sampleAnswerUk:
              "Процес миттєво завершується по SIGTERM, обриваючи всі активні HTTP-запити (клієнти отримують 502/connection reset). Перехоплення SIGTERM і виклик srv.Shutdown(ctx) дає поточним запитам завершитися чисто.",
            sampleAnswerEn:
              "The process exits immediately on SIGTERM, dropping in-flight HTTP requests with 502 or connection reset errors. Catching SIGTERM and calling srv.Shutdown(ctx) lets active requests finish cleanly.",
          },
        ),
      ],
    ),
  ],
};

const SYSADMIN_PROJECTS: Record<string, LessonContent[]> = {
  processes: [
    lesson(
      "sa-mid-project-systemd-hardening",
      "Міні-проєкт: Безпечний systemd-юніт та ротація логів",
      "Mini-project: Hardened systemd Service Unit & Log Rotation",
      3,
      false,
      [
        projectConcept(
          "sa-mid-c1",
          "Специфікація міні-проєкту: загартування Linux-сервісу в systemd",
          "Mini-project spec: hardening a Linux systemd service",
          "Налаштуйте systemd-юніт для веб-сервісу ForgeBoard без root-прав: виділений `User=forgeboard`, `Restart=on-failure`, обмеження привілеїв `NoNewPrivileges=true` та `ProtectSystem=strict`, плюс `logrotate` з `copytruncate` або `postrotate`.",
          {
            bodyEn:
              "Configure a non-root systemd unit for ForgeBoard: dedicated `User=forgeboard`, `Restart=on-failure`, `NoNewPrivileges=true`, `ProtectSystem=strict`, plus a `logrotate` policy preventing disk exhaustion.",
            keyPointsUk: [
              "Запуск сервісу від root багаторазово збільшує наслідки RCE",
              "NoNewPrivileges=true і ProtectSystem=strict ізолюють файлову систему на рівні ядра",
              "Без logrotate логи здатні забити 100% диска й зупинити БД",
            ],
            keyPointsEn: [
              "Running app services as root magnifies the blast radius of any RCE",
              "NoNewPrivileges=true and ProtectSystem=strict sandbox filesystem access in the kernel",
              "Without logrotate, unbounded logs can fill 100% of disk and halt PostgreSQL",
            ],
          },
        ),
        {
          id: "sa-mid-proj",
          type: "code_project",
          promptUk:
            "Виправте `forgeboard.service` (приберіть `User=root`, додайте `User=forgeboard`, `Restart=on-failure`, `NoNewPrivileges=true`, `ProtectSystem=strict`) та налаштуйте `logrotate.conf`.",
          promptEn:
            "Harden `forgeboard.service` (remove `User=root`, add `User=forgeboard`, `Restart=on-failure`, `NoNewPrivileges=true`, `ProtectSystem=strict`) and complete `logrotate.conf`.",
          files: [
            {
              id: "unit",
              name: "forgeboard.service",
              language: "ini",
              starter: "[Service]\nUser=root\nExecStart=/usr/bin/node /srv/forgeboard/server.js\n",
            },
            {
              id: "log",
              name: "logrotate.conf",
              language: "bash",
              starter: "/var/log/forgeboard/*.log {\n  # TODO: rotate daily, keep 14, compress\n}\n",
            },
          ],
          checks: [
            { fileId: "unit", contains: ["User=forgeboard", "Restart=on-failure", "NoNewPrivileges=true", "ProtectSystem=strict"], forbidden: ["User=root"] },
            { fileId: "log", contains: ["daily", "rotate 14", "compress"], forbidden: ["TODO"] },
          ],
          hintUk: "Замініть User=root на User=forgeboard, додайте Restart=on-failure, NoNewPrivileges=true, ProtectSystem=strict, а в logrotate.conf пропишіть daily, rotate 14, compress.",
          hintEn: "Replace User=root with User=forgeboard, add Restart=on-failure, NoNewPrivileges=true, ProtectSystem=strict, and set daily, rotate 14, compress in logrotate.conf.",
          explanationUk: "Загартований systemd-юніт і ротація логів — базовий стандарт надійного адміністрування Linux-серверів.",
          explanationEn: "A hardened systemd unit paired with log rotation is the baseline standard for reliable Linux ops.",
        },
        codeFill(
          "sa-mid-f1",
          "Яка команда перечитує змінені файли юнітів systemd перед перезапуском сервісу?",
          "Which command reloads modified systemd unit files before restarting a service?",
          "bash",
          "sudo systemctl ___ && sudo systemctl restart forgeboard",
          ["daemon-reload"],
          true,
          {
            explanationUk: "systemctl daemon-reload змушує systemd перечитати оновлені .service-файли з диска.",
            explanationEn: "systemctl daemon-reload tells systemd to re-read updated .service unit files from disk.",
          },
        ),
        explain(
          "sa-mid-e1",
          "Чому не можна запускати Node/Python веб-сервіс у systemd під User=root, навіть якщо йому потрібен порт 443?",
          "Why should a Node/Python web service not run as User=root in systemd, even when serving port 443?",
          [
            { labelUk: "найменші привілеї та радіус ураження", labelEn: "least privilege & blast radius", anyOf: ["привіле", "компрометац", "rce", "root", "blast", "privilege", "compromise", "security"] },
            { labelUk: "reverse proxy або CAP_NET_BIND_SERVICE", labelEn: "reverse proxy or CAP_NET_BIND_SERVICE", anyOf: ["proxy", "nginx", "caddy", "cap_net_bind", "ambient", "порт", "forward"] },
          ],
          {
            minWords: 12,
            passRatio: 0.6,
            sampleAnswerUk:
              "Будь-яка вразливість у застосунку під root дає атакуючому повний контроль над сервером. Для порту 443 краще ставити reverse proxy (Nginx/Caddy) або видати вузьку можливість AmbientCapabilities=CAP_NET_BIND_SERVICE непривілейованому користувачу.",
            sampleAnswerEn:
              "Any vulnerability in a root process grants full host compromise. Serve port 443 via a reverse proxy (Nginx/Caddy) or grant only AmbientCapabilities=CAP_NET_BIND_SERVICE to a dedicated non-root user.",
          },
        ),
      ],
    ),
  ],
  observability_home: [
    lesson(
      "sa-forgeboard-capstone-lab",
      "Капстоун-проєкт: ForgeBoard M25 — Загартування systemd, алертинг диска та перевірка бекапів",
      "Capstone Project: ForgeBoard M25 — Systemd Hardening, Disk Alerting & Backup Verification",
      4,
      false,
      [
        projectConcept(
          "sa-cap-c1",
          "Капстоун ForgeBoard M25: операційна надійність Linux-хоста",
          "ForgeBoard M25 Capstone: Linux Host Operational Reliability",
          "У фінальному проєкті ви будуєте операційний пакет для сервера ForgeBoard: загартований systemd-юніт, перевірка вільного місця й inode з алертингом (`>= 85%` warning, `>= 95%` critical) та верифікація контрольної суми бекапу перед відновленням.\n\nЛокальна лабораторія `forgeboard-m25-sysadmin` перевіряє всі скрипти й конфіги через `pnpm test`.",
          {
            bodyEn:
              "In the capstone you build an operations kit for a ForgeBoard Linux host: a hardened systemd unit, disk/inode threshold alerting (`>= 85%` warn, `>= 95%` critical), and backup checksum verification before restore.\n\nThe local lab `forgeboard-m25-sysadmin` verifies every config and script via `pnpm test`.",
            keyPointsUk: [
              "Диск може зупинити систему як через 100% блоків (df -h), так і через 100% inodes (df -i)",
              "Неперевірений бекап — це не бекап: перевіряйте sha256 і тестовий restore",
              "Чіткий runbook зменшує MTTR під час нічного інциденту",
            ],
            keyPointsEn: [
              "A host can fail from 100% disk blocks (df -h) OR 100% inode exhaustion (df -i)",
              "An untested backup is not a backup: verify sha256 checksums and test restores",
              "A clear incident runbook cuts MTTR during an outage",
            ],
          },
        ),
        {
          id: "sa-cap-proj",
          type: "code_project",
          promptUk:
            "Реалізуйте `health-check.js` (алерти для `diskPct` та `inodePct` >= 85/95) і заповніть інцидент-ранбук у `runbook.md`.",
          promptEn:
            "Implement `health-check.js` (alerts for `diskPct` and `inodePct` >= 85/95) and complete the incident runbook in `runbook.md`.",
          files: [
            {
              id: "js",
              name: "health-check.js",
              language: "javascript",
              starter: "export function classifyHost({ diskPct, inodePct }) {\n  // TODO: return critical (>=95), warn (>=85), or ok\n  return \"ok\";\n}",
            },
            {
              id: "md",
              name: "runbook.md",
              language: "markdown",
              starter: "# Host Incident Runbook\nTODO",
            },
          ],
          checks: [
            { fileId: "js", contains: ["diskPct", "inodePct", "95", "85", "critical", "warn"], forbidden: ["TODO"] },
            { fileId: "md", contains: ["journalctl", "df -i", "sha256"], forbidden: ["TODO"] },
          ],
          hintUk: "У health-check.js візьміть max = Math.max(diskPct, inodePct): якщо >= 95 поверніть \"critical\", якщо >= 85 — \"warn\", інакше \"ok\"; у runbook.md згадайте journalctl, df -i та sha256.",
          hintEn: "In health-check.js compute max = Math.max(diskPct, inodePct): >= 95 returns \"critical\", >= 85 returns \"warn\", else \"ok\"; in runbook.md include journalctl, df -i, and sha256.",
          explanationUk: "Моніторинг одночасно блоків та inodes разом із перевіркою контрольних сум бекапів захищає від найчастіших збоїв Linux-хостів.",
          explanationEn: "Monitoring both disk blocks and inodes alongside backup checksums guards against the most common Linux host outages.",
        },
        {
          id: "sa-cap-judge",
          type: "code_judge",
          language: "javascript",
          promptUk:
            "Реалізуйте `classifyHost(diskPct, inodePct)` (`critical` при >= 95, `warn` при >= 85, інакше `ok`) і виведіть результати 3 перевірок у JSON.",
          promptEn:
            "Implement `classifyHost(diskPct, inodePct)` (`critical` >= 95, `warn` >= 85, else `ok`) and print 3 checks as JSON.",
          starter: [
            "function classifyHost(diskPct, inodePct) {",
            "  // TODO: classify by max(diskPct, inodePct)",
            "  return \"ok\";",
            "}",
            "console.log(JSON.stringify([classifyHost(40, 96), classifyHost(88, 20), classifyHost(50, 50)]));",
          ].join("\n"),
          tests: [
            { type: "stdout_equals", value: '["critical","warn","ok"]' },
            { type: "exit_code", value: 0 },
          ],
          forbiddenSource: ["TODO"],
          explanationUk: "Врахування обох метрик через Math.max гарантує, що вичерпання inodes не залишиться непоміченим при вільному диску.",
          explanationEn: "Taking Math.max(diskPct, inodePct) ensures inode exhaustion triggers alerts even when free disk blocks remain.",
        },
        explain(
          "sa-cap-e1",
          "Чому команда `df -h` може показувати 40% вільного місця, але застосунок усе одно падає з помилкою `No space left on device`?",
          "Why can `df -h` show 40% free disk space while an application still crashes with `No space left on device`?",
          [
            { labelUk: "вичерпання inodes", labelEn: "inode exhaustion", anyOf: ["inode", "інод", "df -i", "дрібних файл", "small files", "таблиц"] },
            { labelUk: "видалені відкриті файли", labelEn: "deleted open file descriptors", anyOf: ["lsof", "дескриптор", "видален", "deleted", "open file", "файл"] },
          ],
          {
            minWords: 12,
            passRatio: 0.6,
            sampleAnswerUk:
              "Найчастіша причина — вичерпання inodes через мільйони дрібних файлів (перевіряється через `df -i`). Також місце можуть тримати видалені файли, що досі відкриті процесом (`lsof +L1`).",
            sampleAnswerEn:
              "Most commonly the filesystem ran out of inodes due to millions of tiny files (check `df -i`). Deleted files still held open by a running process (`lsof +L1`) can also exhaust space.",
          },
        ),
      ],
    ),
  ],
};

const SQL_PROJECTS: Record<string, LessonContent[]> = {
  vectors: [
    lesson(
      "sql-mid-project-window-analytics",
      "Міні-проєкт: Аналітика виручки з CTE, віконними функціями та композитним індексом",
      "Mini-project: Revenue Analytics with CTEs, Window Functions & Composite Index",
      3,
      false,
      [
        projectConcept(
          "sql-mid-c1",
          "Специфікація міні-проєкту: віконний рейтинг та індекс під фільтр",
          "Mini-project spec: windowed ranking and filter-aligned index",
          "Напишіть SQL-запит із CTE (`WITH`), віконною функцією `DENSE_RANK() OVER (PARTITION BY region ORDER BY revenue DESC)` для топ-3 клієнтів у кожному регіоні та створіть композитний індекс `CREATE INDEX` під фільтрацію `WHERE status = 'paid' ORDER BY created_at DESC`.",
          {
            bodyEn:
              "Write a SQL query using a CTE (`WITH`) and `DENSE_RANK() OVER (PARTITION BY region ORDER BY revenue DESC)` for top-3 customers per region, plus a composite `CREATE INDEX` aligned to `WHERE status = 'paid' ORDER BY created_at DESC`.",
            keyPointsUk: [
              "Віконні функції не схлопують рядки, на відміну від GROUP BY",
              "У композитному індексі колонка рівності (status) йде перед колонкою діапазону/сортування (created_at)",
              "EXPLAIN (ANALYZE, BUFFERS) показує реальні читання сторінок, а не лише оцінку планувальника",
            ],
            keyPointsEn: [
              "Window functions compute rankings without collapsing rows like GROUP BY",
              "In a composite index, equality columns (status) precede range/sort columns (created_at)",
              "EXPLAIN (ANALYZE, BUFFERS) reveals actual page reads, not just planner estimates",
            ],
          },
        ),
        {
          id: "sql-mid-proj",
          type: "code_project",
          promptUk:
            "Доповніть `analytics.sql` (CTE `WITH`, `DENSE_RANK() OVER (PARTITION BY ...)` і фільтр `<= 3`) та `indexes.sql` (`CREATE INDEX ... ON orders (status, created_at DESC)`).",
          promptEn:
            "Complete `analytics.sql` (`WITH` CTE, `DENSE_RANK() OVER (PARTITION BY ...)` and `<= 3` filter) and `indexes.sql` (`CREATE INDEX ... ON orders (status, created_at DESC)`).",
          files: [
            {
              id: "query",
              name: "analytics.sql",
              language: "sql",
              starter: "-- TODO: write CTE with DENSE_RANK() OVER (PARTITION BY region ORDER BY revenue DESC)\nSELECT * FROM orders;\n",
            },
            {
              id: "idx",
              name: "indexes.sql",
              language: "sql",
              starter: "-- TODO: add composite index on orders (status, created_at DESC)\n",
            },
          ],
          checks: [
            { fileId: "query", contains: ["WITH", "DENSE_RANK()", "OVER", "PARTITION BY", "ORDER BY"], forbidden: ["TODO", "SELECT *"] },
            { fileId: "idx", contains: ["CREATE INDEX", "ON orders", "(status, created_at DESC)"], forbidden: ["TODO"] },
          ],
          hintUk: "У analytics.sql оголосіть WITH ranked AS (SELECT region, customer_id, revenue, DENSE_RANK() OVER (PARTITION BY region ORDER BY revenue DESC) AS rnk FROM orders) SELECT region, customer_id, revenue, rnk FROM ranked WHERE rnk <= 3; у indexes.sql додайте CREATE INDEX idx_orders_status_created ON orders (status, created_at DESC);",
          hintEn: "In analytics.sql write WITH ranked AS (SELECT region, customer_id, revenue, DENSE_RANK() OVER (PARTITION BY region ORDER BY revenue DESC) AS rnk FROM orders) SELECT region, customer_id, revenue, rnk FROM ranked WHERE rnk <= 3; in indexes.sql add CREATE INDEX idx_orders_status_created ON orders (status, created_at DESC);",
          explanationUk: "Правильний порядок колонок у композитному індексі й віконний CTE дають швидку та читабельну SQL-аналітику.",
          explanationEn: "Proper composite index column ordering paired with windowed CTEs yields fast, readable SQL analytics.",
        },
        codeFill(
          "sql-mid-f1",
          "Яка віконна функція дає однаковий ранг при нічиїх і НЕ пропускає наступний номер (1, 1, 2)?",
          "Which window function assigns tied rows the same rank without skipping the next rank number (1, 1, 2)?",
          "sql",
          "SELECT customer_id, ___() OVER (ORDER BY revenue DESC) AS rnk FROM sales;",
          ["DENSE_RANK"],
          false,
          {
            explanationUk: "DENSE_RANK() дає 1, 1, 2, тоді як RANK() пропускає номер (1, 1, 3), а ROW_NUMBER() завжди дає унікальні 1, 2, 3.",
            explanationEn: "DENSE_RANK() produces 1, 1, 2, whereas RANK() skips to 3 and ROW_NUMBER() assigns unique 1, 2, 3.",
          },
        ),
        explain(
          "sql-mid-e1",
          "Чому для запиту `WHERE status = 'paid' ORDER BY created_at DESC` індекс `(status, created_at DESC)` працює значно краще, ніж `(created_at DESC, status)`?",
          "Why does `(status, created_at DESC)` outperform `(created_at DESC, status)` for `WHERE status = 'paid' ORDER BY created_at DESC`?",
          [
            { labelUk: "лівий префікс B-tree", labelEn: "B-tree leftmost prefix", anyOf: ["префікс", "b-tree", "рівніст", "equality", "leftmost", "prefix", "перш"] },
            { labelUk: "відсікання рядків без сортування", labelEn: "narrow range without extra sort", anyOf: ["сортув", "скан", "sort", "scan", "діапазон", "range", "відсік"] },
          ],
          {
            minWords: 12,
            passRatio: 0.6,
            sampleAnswerUk:
              "B-tree індекс спочатку звужує пошук за точною рівністю status = 'paid', а всередині цього піддерева записи вже відсортовані за created_at DESC — планувальник читає потрібні рядки без зайвого Sort і сканування інших статусів.",
            sampleAnswerEn:
              "The B-tree first narrows directly to status = 'paid' via equality, and rows inside that slice are already ordered by created_at DESC—avoiding both scanning other statuses and an extra Sort step.",
          },
        ),
      ],
    ),
  ],
  sql_profiling: [
    lesson(
      "sql-forgeboard-capstone-lab",
      "Капстоун-проєкт: ForgeBoard M26 — Схема з обмеженнями, атомарна транзакція та аудит EXPLAIN",
      "Capstone Project: ForgeBoard M26 — Constrained Schema, Atomic Transaction & EXPLAIN Audit",
      4,
      false,
      [
        projectConcept(
          "sql-cap-c1",
          "Капстоун ForgeBoard M26: цілісність даних і продуктивність SQL",
          "ForgeBoard M26 Capstone: Data Integrity & SQL Performance",
          "У фінальному проєкті ви будуєте надійний SQL-шар для гаманців ForgeBoard: таблиця з `CHECK (balance >= 0)` та `FOREIGN KEY`, атомарний переказ у транзакції `BEGIN ... COMMIT` із блокуванням `FOR UPDATE` та автоматичний аудит плану `EXPLAIN` (виявлення `Seq Scan` на великих таблицях).\n\nЛокальна лабораторія `forgeboard-m26-sql` перевіряє всі SQL-артефакти та аудит планів через `pnpm test`.",
          {
            bodyEn:
              "In the capstone you build a reliable SQL ledger for ForgeBoard: `CHECK (balance >= 0)` and `FOREIGN KEY` constraints, an atomic `BEGIN ... COMMIT` transfer with `FOR UPDATE`, and an automated `EXPLAIN` plan auditor that flags `Seq Scan` on large tables.\n\nThe local lab `forgeboard-m26-sql` verifies every SQL artifact and plan audit via `pnpm test`.",
            keyPointsUk: [
              "CHECK (balance >= 0) гарантує бізнес-інваріант на рівні БД навіть при базі в коді",
              "SELECT ... FOR UPDATE у транзакції запобігає race condition при одночасному списанні",
              "Аудит EXPLAIN (ANALYZE, BUFFERS) виявляє Seq Scan і дорогі Sort до виходу в прод",
            ],
            keyPointsEn: [
              "CHECK (balance >= 0) enforces the invariant in the database even if app code has a bug",
              "SELECT ... FOR UPDATE inside a transaction prevents concurrent double-spend races",
              "Auditing EXPLAIN (ANALYZE, BUFFERS) catches Seq Scans and costly Sorts before production",
            ],
          },
        ),
        {
          id: "sql-cap-proj",
          type: "code_project",
          promptUk:
            "Реалізуйте `schema.sql` (`PRIMARY KEY`, `FOREIGN KEY`, `CHECK (balance >= 0)`), `transfer.sql` (`BEGIN`, `FOR UPDATE`, `COMMIT`) та нотатки профілювання в `profiling.md`.",
          promptEn:
            "Complete `schema.sql` (`PRIMARY KEY`, `FOREIGN KEY`, `CHECK (balance >= 0)`), `transfer.sql` (`BEGIN`, `FOR UPDATE`, `COMMIT`), and profiling notes in `profiling.md`.",
          files: [
            {
              id: "schema",
              name: "schema.sql",
              language: "sql",
              starter: "CREATE TABLE wallets (\n  id BIGINT,\n  user_id BIGINT,\n  balance BIGINT\n);\n-- TODO: add PRIMARY KEY, FOREIGN KEY, CHECK (balance >= 0)\n",
            },
            {
              id: "tx",
              name: "transfer.sql",
              language: "sql",
              starter: "-- TODO: wrap transfer in BEGIN / FOR UPDATE / COMMIT\nUPDATE wallets SET balance = balance - 100 WHERE id = 1;\n",
            },
            {
              id: "md",
              name: "profiling.md",
              language: "markdown",
              starter: "# Query Profiling Audit\nTODO",
            },
          ],
          checks: [
            { fileId: "schema", contains: ["PRIMARY KEY", "REFERENCES", "CHECK (balance >= 0)"], forbidden: ["TODO"] },
            { fileId: "tx", contains: ["BEGIN", "FOR UPDATE", "COMMIT"], forbidden: ["TODO"] },
            { fileId: "md", contains: ["EXPLAIN", "Seq Scan", "Index Scan"], forbidden: ["TODO"] },
          ],
          hintUk: "У schema.sql додайте PRIMARY KEY, REFERENCES users(id) та CHECK (balance >= 0); у transfer.sql обгорніть обидва UPDATE у BEGIN ... SELECT ... FOR UPDATE ... COMMIT; у profiling.md порівняйте Seq Scan та Index Scan через EXPLAIN.",
          hintEn: "In schema.sql add PRIMARY KEY, REFERENCES users(id), and CHECK (balance >= 0); in transfer.sql wrap both UPDATEs in BEGIN ... SELECT ... FOR UPDATE ... COMMIT; in profiling.md contrast Seq Scan vs Index Scan using EXPLAIN.",
          explanationUk: "Обмеження схеми, транзакційні блокування та профілювання EXPLAIN — три опори надійних SQL-систем.",
          explanationEn: "Schema constraints, transactional row locking, and EXPLAIN profiling are the three pillars of reliable SQL systems.",
        },
        {
          id: "sql-cap-judge",
          type: "code_judge",
          language: "javascript",
          promptUk:
            "Реалізуйте `auditPlan(nodes)`, яка повертає список таблиць, де є `Seq Scan` із `actualRows > 10000`. Виведіть результат у JSON.",
          promptEn:
            "Implement `auditPlan(nodes)` returning table names that perform a `Seq Scan` with `actualRows > 10000`. Print the result as JSON.",
          starter: [
            "function auditPlan(nodes) {",
            "  // TODO: flag Seq Scan with actualRows > 10000",
            "  return [];",
            "}",
            'console.log(JSON.stringify(auditPlan([{type:"Seq Scan",table:"orders",actualRows:50000},{type:"Seq Scan",table:"countries",actualRows:200},{type:"Index Scan",table:"users",actualRows:40000}])));'
          ].join("\n"),
          tests: [
            { type: "stdout_equals", value: '["orders"]' },
            { type: "exit_code", value: 0 },
          ],
          forbiddenSource: ["TODO"],
          explanationUk: "Seq Scan на маленькій таблиці-довіднику (200 рядків) є нормою, але на таблиці з 50 000+ рядків потребує індексу.",
          explanationEn: "A Seq Scan on a tiny lookup table (200 rows) is normal, whereas on 50,000+ rows it signals a missing index.",
        },
        explain(
          "sql-cap-e1",
          "Чому при переказі між двома гаманцями потрібно блокувати рядки в узгодженому порядку (`ORDER BY id`) перед `FOR UPDATE`?",
          "Why should a two-wallet transfer lock rows in a consistent order (`ORDER BY id`) when using `FOR UPDATE`?",
          [
            { labelUk: "запобігання deadlock", labelEn: "deadlock prevention", anyOf: ["deadlock", "взаємн", "дедлок", "блокув"] },
            { labelUk: "зустрічні транзакції A->B і B->A", labelEn: "concurrent A->B and B->A transfers", anyOf: ["одночас", "зустріч", "порядок", "concurrent", "order", "a->b", "b->a", "різн"] },
          ],
          {
            minWords: 12,
            passRatio: 0.6,
            sampleAnswerUk:
              "Якщо одна транзакція переказує з A в B, а інша одночасно з B в A, без узгодженого порядку блокування вони чекатимуть одна на одну (deadlock). Сортування за id гарантує єдиний порядок захоплення локів.",
            sampleAnswerEn:
              "If one transaction transfers A->B while another concurrently transfers B->A, locking in opposite orders causes a deadlock. Locking rows in ascending id order guarantees a deadlock-free lock hierarchy.",
          },
        ),
      ],
    ),
  ],
};

const SYSTEMS_PROJECTS: Record<string, Record<string, LessonContent[]>> = {
  go_fundamentals: GO_PROJECTS,
  sysadmin: SYSADMIN_PROJECTS,
  sql_fundamentals: SQL_PROJECTS,
};

export function expandCourseProjectsSystems(course: CourseContent): CourseContent {
  const byUnit = SYSTEMS_PROJECTS[course.slug];
  return byUnit ? expandCourse(course, byUnit) : course;
}
