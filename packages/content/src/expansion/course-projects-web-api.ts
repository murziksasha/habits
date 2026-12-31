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


const WEB_ACCESSIBILITY_PROJECTS: Record<string, LessonContent[]> = {
  aria_patterns: [
    lesson(
      "a11y-mid-project-form",
      "Міні-проєкт: Доступне модальне вікно зворотного зв'язку",
      "Mini-project: Accessible Feedback Modal & Form",
      3,
      false,
      [
        projectConcept(
          "a11y-mid-c1",
          "Специфікація міні-проєкту: доступний діалог і форма",
          "Mini-project spec: accessible dialog and form",
          "Побудуйте семантичне модальне вікно зворотного зв'язку на базі нативного `<dialog>`, зв'язаних `<label for>`, `aria-describedby` для підказки помилки та live-регіону `role=\"status\"`.\n\nРубрика: (1) нативний `<dialog>` з `aria-labelledby`, (2) видимий `label` для кожного поля, (3) зв'язане повідомлення про помилку через `aria-describedby` і `aria-invalid`, (4) кнопка закриття з доступною назвою, (5) відсутність `outline: none` без заміни `:focus-visible`.",
          {
            bodyEn:
          "Build a semantic feedback modal using native `<dialog>`, paired `<label for>`, `aria-describedby` for error guidance, and a `role=\"status\"` live region.\n\nRubric: (1) native `<dialog>` with `aria-labelledby`, (2) visible `label` for every input, (3) error linked via `aria-describedby` and `aria-invalid`, (4) close button with an accessible name, (5) no bare `outline: none` without `:focus-visible`.",
            keyPointsUk: [
              "Нативний <dialog> дає Esc-закриття і top-layer без ручного z-index",
              "Кнопка з іконкою без тексту потребує aria-label або sr-only текст",
              "Помилка поля зв'язується через aria-describedby, а статус форми — через role=\"status\"",
            ],
            keyPointsEn: [
              "Native <dialog> provides Escape closing and top-layer semantics out of the box",
              "Icon-only buttons need aria-label or sr-only text for an accessible name",
              "Field errors connect via aria-describedby while form status uses role=\"status\"",
            ],
          },
        ),
        {
          id: "a11y-mid-proj",
          type: "code_project",
          promptUk:
            "Виправте розмітку та стилі модальної форми: додайте `aria-labelledby` до `<dialog>`, `aria-label` кнопці закриття, `<label for=\"fb-email\">`, `aria-describedby=\"fb-err\"`, `role=\"status\"` та стиль `:focus-visible` без видалення контуру.",
          promptEn:
            "Fix the modal form markup and styles: add `aria-labelledby` on `<dialog>`, `aria-label` on the close button, `<label for=\"fb-email\">`, `aria-describedby=\"fb-err\"`, `role=\"status\"`, and a `:focus-visible` ring without removing outlines.",
          files: [
            {
              id: "html",
              name: "modal.html",
              language: "html",
              starter: [
                '<dialog id="feedback-modal">',
                '  <h2 id="fb-title">Зворотний зв\'язок</h2>',
                '  <button type="button" class="close-btn">×</button>',
                '  <form>',
                '    <input id="fb-email" type="email" placeholder="Email" />',
                '    <p id="fb-err">Введіть коректну адресу</p>',
                '    <button type="submit">Надіслати</button>',
                '    <div id="fb-status"></div>',
                '  </form>',
                '</dialog>',
              ].join("\n"),
            },
            {
              id: "css",
              name: "modal.css",
              language: "css",
              starter: "button:focus {\n  outline: none;\n}",
            },
          ],
          checks: [
            {
              fileId: "html",
              contains: [
                "<dialog",
                'aria-labelledby="fb-title"',
                "aria-label=",
                '<label for="fb-email"',
                'aria-describedby="fb-err"',
                'role="status"',
              ],
            },
            {
              fileId: "css",
              contains: [":focus-visible", "outline:"],
              forbidden: ["outline: none", "outline: 0"],
            },
          ],
          hintUk:
            "Поєднайте <label for=\"fb-email\"> з полем, додайте aria-describedby=\"fb-err\" до input, aria-label=\"Закрити\" до кнопки ×, role=\"status\" до #fb-status і замініть button:focus { outline: none } на :focus-visible.",
          hintEn:
            "Pair <label for=\"fb-email\"> with the input, add aria-describedby=\"fb-err\" on the input, aria-label=\"Close\" on the × button, role=\"status\" on #fb-status, and replace button:focus { outline: none } with :focus-visible.",
          explanationUk:
            "Семантичний <dialog> з aria-labelledby, пов'язаними підписами та видимим :focus-visible гарантує проходження клавіатурного й скрінрідер-аудиту WCAG 2.2 AA.",
          explanationEn:
            "A semantic <dialog> with aria-labelledby, programmatic labels, and a visible :focus-visible ring passes WCAG 2.2 AA keyboard and screen-reader audits.",
        },
        codeFill(
          "a11y-mid-f1",
          "Який атрибут повідомляє скрінрідеру, що поле форми містить невалідне значення?",
          "Which attribute tells assistive technologies that a form input currently holds an invalid value?",
          "html",
          '<input id="fb-email" type="email" ___="true" aria-describedby="fb-err" />',
          ["aria-invalid"],
          false,
          {
            explanationUk: 'aria-invalid="true" вказує на помилку валідації саме на елементі керування.',
            explanationEn: 'aria-invalid="true" exposes the validation error state directly on the form control.',
          },
        ),
        explain(
          "a11y-mid-e1",
          "Опишіть, куди має переміститися фокус при відкритті та після закриття модального діалогу і чому це критично для користувачів клавіатури.",
          "Describe where focus must move when a modal dialog opens and after it closes, and why this matters for keyboard users.",
          [
            { labelUk: "фокус всередину діалогу", labelEn: "move focus inside dialog", anyOf: ["всередину", "діалог", "inside", "dialog", "first", "перш"] },
            { labelUk: "повернення на тригер", labelEn: "restore focus to trigger", anyOf: ["повернут", "тригер", "кнопк", "restore", "trigger", "opener", "return"] },
            { labelUk: "втрата контексту", labelEn: "avoid losing context", anyOf: ["контекст", "сторінк", "клавіатур", "context", "keyboard", "tab", "scroll"] },
          ],
          {
            minWords: 12,
            passRatio: 0.6,
            sampleAnswerUk:
              "Після відкриття фокус переміщується всередину діалогу (на заголовок або перший інтерактивний елемент), а після закриття обов'язково повертається на кнопку-тригер, щоб користувач клавіатури не втратив контекст сторінки.",
            sampleAnswerEn:
              "When opened, focus moves inside the dialog to the heading or first control; when closed, focus must return to the trigger button so keyboard users do not lose their place on the page.",
          },
        ),
      ],
    ),
  ],
  a11y_applied_checkout: [
    lesson(
      "a11y-forgeboard-capstone-lab",
      "Капстоун-проєкт: ForgeBoard M14 — Аудит і виправлення доступності чекауту",
      "Capstone Project: ForgeBoard M14 — Checkout Accessibility Audit & Remediation",
      4,
      false,
      [
        projectConcept(
          "a11y-cap-c1",
          "Капстоун ForgeBoard M14: доступний чекаут і локальна лабораторія",
          "ForgeBoard M14 Capstone: Accessible Checkout & Local Lab",
          "У фінальному проєкті ви виправляєте чекаут-сторінку ForgeBoard до WCAG 2.2 AA: skip-link, landmarks (`<main>`), підсумковий блок помилок з `role=\"alert\"`, контрастні токени (4.5:1+), підтримку `prefers-reduced-motion` та клавіатурну навігацію.\n\nЛокальна лабораторія `forgeboard-m14-web-a11y` містить автоматичний аудит (`pnpm test`), який падає на стартері й зламаних варіантах та проходить лише після повного виправлення.",
          {
            bodyEn:
          "In the capstone you remediate the ForgeBoard checkout flow to WCAG 2.2 AA: skip-link, landmarks (`<main>`), an error summary with `role=\"alert\"`, 4.5:1+ contrast tokens, `prefers-reduced-motion` support, and keyboard operability.\n\nThe local lab `forgeboard-m14-web-a11y` runs an automated audit suite (`pnpm test`) that fails on the starter and broken variants and passes only after full remediation.",
            keyPointsUk: [
              "Skip-link веде на <main id=\"main-content\"> і стає видимим при фокусі",
              "Зведений блок помилок форми отримує фокус і оголошується через role=\"alert\"",
              "Контраст тексту >= 4.5:1 та вимкнення анімацій при prefers-reduced-motion: reduce",
            ],
            keyPointsEn: [
              "Skip-link targets <main id=\"main-content\"> and becomes visible on focus",
              "Form error summary receives focus and announces via role=\"alert\"",
              "Text contrast stays >= 4.5:1 and animations respect prefers-reduced-motion: reduce",
            ],
          },
        ),
        {
          id: "a11y-cap-proj",
          type: "code_project",
          promptUk:
            "Виправте чекаут-сторінку ForgeBoard у трьох файлах: додайте skip-link до `#main-content`, landmark `<main>`, `role=\"alert\"` для підсумку помилок, медіа-запит `prefers-reduced-motion` і чекліст ручного аудиту в `audit.md`.",
          promptEn:
            "Remediate the ForgeBoard checkout across three files: add a skip-link to `#main-content`, a `<main>` landmark, `role=\"alert\"` on the error summary, a `prefers-reduced-motion` rule, and a manual audit checklist in `audit.md`.",
          files: [
            {
              id: "html",
              name: "checkout.html",
              language: "html",
              starter: [
                '<div class="page">',
                '  <div id="error-summary"></div>',
                '  <h1>Оформлення замовлення</h1>',
                '  <form id="checkout-form">',
                '    <input id="card-name" name="cardName" />',
                '    <button type="submit">Оплатити</button>',
                '  </form>',
                '</div>',
              ].join("\n"),
            },
            {
              id: "css",
              name: "checkout.css",
              language: "css",
              starter: ".promo-banner {\n  transition: transform 600ms ease;\n}",
            },
            {
              id: "md",
              name: "audit.md",
              language: "markdown",
              starter: "# WCAG 2.2 AA Audit\n- TODO: document keyboard and screen-reader checks",
            },
          ],
          checks: [
            {
              fileId: "html",
              contains: [
                'href="#main-content"',
                '<main id="main-content"',
                'role="alert"',
                '<label for="card-name"',
              ],
            },
            {
              fileId: "css",
              contains: ["prefers-reduced-motion: reduce", "transition: none"],
            },
            {
              fileId: "md",
              contains: ["keyboard", "contrast", "screen reader"],
              forbidden: ["TODO"],
            },
          ],
          hintUk:
            "Додайте <a href=\"#main-content\" class=\"skip-link\">, обгорніть форму в <main id=\"main-content\">, додайте role=\"alert\" на #error-summary, <label for=\"card-name\">, блок @media (prefers-reduced-motion: reduce) { .promo-banner { transition: none; } } та заповніть audit.md словами keyboard, contrast, screen reader.",
          hintEn:
            "Add <a href=\"#main-content\" class=\"skip-link\">, wrap the form in <main id=\"main-content\">, add role=\"alert\" on #error-summary, <label for=\"card-name\">, @media (prefers-reduced-motion: reduce) { .promo-banner { transition: none; } }, and document keyboard, contrast, and screen reader checks in audit.md.",
          explanationUk:
            "Поєднання автоматизованих перевірок розмітки/CSS та ручного чекліста клавіатури, контрасту й скрінрідера формує повний релізний гейт доступності.",
          explanationEn:
            "Combining automated markup/CSS checks with a manual keyboard, contrast, and screen-reader checklist forms a complete accessibility release gate.",
        },
        {
          id: "a11y-cap-q1",
          type: "mcq",
          promptUk:
            "Автоматичний axe-аудит у CI показав 0 порушень. Чи можна стверджувати, що чекаут повністю відповідає WCAG 2.2 AA?",
          promptEn:
            "An automated axe CI run reported 0 violations. Does that guarantee the checkout fully meets WCAG 2.2 AA?",
          options: [
            "Ні: axe знаходить лише частину проблем; порядок Tab, фокус у діалозі й зрозумілість підписів треба перевіряти вручну",
            "Так: нуль помилок axe означає 100% відповідність WCAG 2.2 AAA",
            "Так, якщо додатково запустити мініфікатор CSS",
            "Ні, бо axe перевіряє лише серверну базу даних",
          ],
          optionsEn: [
            "No: axe catches only a subset of issues; Tab order, dialog focus restoration, and meaningful labels require manual checks",
            "Yes: zero axe violations guarantees 100% WCAG 2.2 AAA compliance",
            "Yes, as long as CSS minification is also enabled",
            "No, because axe only inspects the server database",
          ],
          correctIndex: 0,
          explanationUk:
            "Автоматичні інструменти виявляють орієнтовно 30–50% дефектів; ручний прохід клавіатурою та скрінрідером обов'язковий.",
          explanationEn:
            "Automated tools catch roughly 30–50% of defects; manual keyboard and screen-reader passes remain mandatory.",
        },
        explain(
          "a11y-cap-e1",
          "Поясніть, як ви перевіряєте доступність чекауту перед релізом: які 3 класи дефектів ви ловите автоматично, а які — вручну.",
          "Explain how you verify checkout accessibility before release: which defect classes are caught automatically versus manually.",
          [
            { labelUk: "автоматичні перевірки", labelEn: "automated checks", anyOf: ["axe", "контраст", "contrast", "label", "alt", "ci", "автомат"] },
            { labelUk: "клавіатурний прохід", labelEn: "keyboard pass", anyOf: ["tab", "клавіатур", "keyboard", "фокус", "focus", "esc"] },
            { labelUk: "скрінрідер і живі оголошення", labelEn: "screen reader & live regions", anyOf: ["скрінрідер", "screen reader", "nvda", "voiceover", "alert", "status", "оголош"] },
          ],
          {
            minWords: 14,
            passRatio: 0.6,
            sampleAnswerUk:
              "Автоматично в CI через axe ловимо відсутні label/alt, дублікати id і порушення контрасту. Вручну проходимо весь чекаут клавіатурою (Tab, Shift+Tab, Enter, Esc, повернення фокусу) та перевіряємо скрінрідером, що помилки в role=\"alert\" озвучуються зрозуміло.",
            sampleAnswerEn:
              "Automated CI axe checks catch missing labels/alt text, duplicate IDs, and contrast failures. Manually we run a full keyboard pass (Tab, Shift+Tab, Enter, Esc, focus restoration) and test with a screen reader that role=\"alert\" errors announce clearly.",
          },
        ),
      ],
    ),
  ],
};

const REST_API_PROJECTS: Record<string, LessonContent[]> = {
  idempotency_safety: [
    lesson(
      "rest-mid-project-idempotency",
      "Міні-проєкт: Ідемпотентний контракт створення замовлення",
      "Mini-project: Idempotent Order Creation Contract",
      3,
      false,
      [
        projectConcept(
          "rest-mid-c1",
          "Специфікація міні-проєкту: Idempotency-Key і Problem Details",
          "Mini-project spec: Idempotency-Key and Problem Details",
          "Спроєктуйте retry-safe ендпоінт `POST /v1/orders`: повторний запит із тим самим `Idempotency-Key` і тим самим тілом повертає збережену відповідь `201`, а той самий ключ із іншим payload повертає `409 Conflict` у форматі RFC 9457 (`application/problem+json`).",
          {
            bodyEn:
          "Design a retry-safe `POST /v1/orders` endpoint: repeating the same `Idempotency-Key` with the same payload replays the stored `201` response, while reusing the key with a different payload returns `409 Conflict` in RFC 9457 (`application/problem+json`) format.",
            keyPointsUk: [
              "Idempotency-Key зберігається разом із хешем тіла запиту (payloadHash)",
              "Повтор із тим самим хешем повертає оригінальний результат без дубліката",
              "Помилка конфлікту повертає status 409 і Content-Type: application/problem+json",
            ],
            keyPointsEn: [
              "Store Idempotency-Key alongside a deterministic payloadHash",
              "Replaying with the same hash returns the original result without creating duplicates",
              "Key mismatch returns 409 with Content-Type: application/problem+json",
            ],
          },
        ),
        {
          id: "rest-mid-proj",
          type: "code_project",
          promptUk:
            "Доповніть обробник `idempotency.js` і специфікацію `openapi.yaml`: збережіть `payloadHash`, поверніть `409` при невідповідності payload та задокументуйте заголовок `Idempotency-Key` і `application/problem+json`.",
          promptEn:
            "Complete `idempotency.js` and `openapi.yaml`: store `payloadHash`, return `409` on payload mismatch, and document the `Idempotency-Key` header and `application/problem+json`.",
          files: [
            {
              id: "js",
              name: "idempotency.js",
              language: "javascript",
              starter: "export function handleOrder(store, key, payloadHash, createOrder) {\n  // TODO: replay existing order or return 409 conflict\n  return { status: 201, body: createOrder() };\n}",
            },
            {
              id: "yaml",
              name: "openapi.yaml",
              language: "yaml",
              starter: "paths:\n  /v1/orders:\n    post:\n      responses:\n        \"201\":\n          description: Created",
            },
          ],
          checks: [
            {
              fileId: "js",
              contains: ["store.get(key)", "payloadHash", "409", "store.set(key"],
              forbidden: ["TODO"],
            },
            {
              fileId: "yaml",
              contains: ["Idempotency-Key", "application/problem+json", '"409"'],
            },
          ],
          hintUk:
            "У idempotency.js перевірте existing = store.get(key): якщо existing.payloadHash !== payloadHash — поверніть { status: 409, ... }; інакше поверніть existing.response, а для нового ключа запишіть store.set(key, ...).",
          hintEn:
            "In idempotency.js check existing = store.get(key): if existing.payloadHash !== payloadHash return { status: 409, ... }; otherwise replay existing.response, and for new keys call store.set(key, ...).",
          explanationUk:
            "Перевірка payloadHash захищає від випадкового повторного використання одного ключа для різних замовлень.",
          explanationEn:
            "Checking payloadHash prevents clients from accidentally reusing one key for two different orders.",
        },
        {
          id: "rest-mid-judge",
          type: "code_judge",
          language: "javascript",
          promptUk:
            "Реалізуйте функцію `createIdempotent(store, key, payload, makeId)`, яка повертає `{ status: 201, id }` при першому виклику, повторює той самий `id` при однаковому `payload` і повертає `{ status: 409, type: 'about:blank' }` при зміненому `payload`. Виведіть результати 3 викликів у JSON.",
          promptEn:
            "Implement `createIdempotent(store, key, payload, makeId)` that returns `{ status: 201, id }` on first call, replays the same `id` for identical `payload`, and returns `{ status: 409, type: 'about:blank' }` when `payload` changes. Print the 3 call results as JSON.",
          starter: [
            "const store = new Map();",
            "let seq = 0;",
            'const makeId = () => "ord_" + (++seq);',
            "function createIdempotent(store, key, payload, makeId) {",
            "  // TODO: implement idempotency check",
            "  return { status: 201, id: makeId() };",
            "}",
            'const r1 = createIdempotent(store, "k1", "{\\"item\\":\\"book\\"}", makeId);',
            'const r2 = createIdempotent(store, "k1", "{\\"item\\":\\"book\\"}", makeId);',
            'const r3 = createIdempotent(store, "k1", "{\\"item\\":\\"pen\\"}", makeId);',
            "console.log(JSON.stringify([r1, r2, r3]));",
          ].join("\n"),
          tests: [
            {
              type: "stdout_equals",
              value: '[{"status":201,"id":"ord_1"},{"status":201,"id":"ord_1"},{"status":409,"type":"about:blank"}]',
            },
            { type: "exit_code", value: 0 },
          ],
          forbiddenSource: ["TODO"],
          explanationUk:
            "Збереження пари { payload, response } у Map за ключем дає детермінований повтор без дублювання ресурсів.",
          explanationEn:
            "Storing { payload, response } keyed by Idempotency-Key yields deterministic replay without duplicate resources.",
        },
        explain(
          "rest-mid-e1",
          "Чому для повторного запиту POST з тим самим Idempotency-Key, але іншою сумою замовлення не можна мовчки повернути старий 201?",
          "Why must a retried POST with the same Idempotency-Key but a different order total not silently return the original 201?",
          [
            { labelUk: "помилка клієнта", labelEn: "client bug", anyOf: ["помилк", "баг", "клієнт", "bug", "client", "reuse", "повтор"] },
            { labelUk: "конфлікт 409", labelEn: "409 conflict", anyOf: ["409", "conflict", "конфлікт", "422"] },
            { labelUk: "запобігання невірній оплаті", labelEn: "prevent wrong charge", anyOf: ["сум", "оплат", "замовлен", "amount", "charge", "order", "mismatch"] },
          ],
          {
            minWords: 12,
            passRatio: 0.6,
            sampleAnswerUk:
              "Тихий 201 приховав би баг клієнта, який перевикористав старий ключ для нового замовлення на іншу суму. Повернення 409 Conflict одразу сигналізує про розбіжність payload і запобігає фінансовій помилці.",
            sampleAnswerEn:
              "Silently returning 201 would hide a client bug that reused an old key for a different order total. Returning 409 Conflict immediately surfaces the payload mismatch and prevents billing errors.",
          },
        ),
      ],
    ),
  ],
  rest_applied_orders: [
    lesson(
      "rest-forgeboard-capstone-lab",
      "Капстоун-проєкт: ForgeBoard M15 — Контракт REST API, курсорна пагінація та Problem Details",
      "Capstone Project: ForgeBoard M15 — REST API Contract, Cursor Pagination & Problem Details",
      4,
      false,
      [
        projectConcept(
          "rest-cap-c1",
          "Капстоун ForgeBoard M15: продакшн-контракт REST API",
          "ForgeBoard M15 Capstone: Production REST API Contract",
          "У фінальному проєкті ви будуєте контракт API замовлень ForgeBoard: курсорну пагінацію (`cursor`, `nextCursor`), ідемпотентний `POST /v1/orders`, стандартизовані помилки RFC 9457 (`application/problem+json`) і rate-limit заголовки (`Retry-After`).\n\nЛокальна лабораторія `forgeboard-m15-rest-api` перевіряє всі контракти тестами `pnpm test` на стартері, еталонному рішенні та зламаних регресіях.",
          {
            bodyEn:
          "In the capstone you build the ForgeBoard Orders API contract: cursor pagination (`cursor`, `nextCursor`), idempotent `POST /v1/orders`, RFC 9457 error responses (`application/problem+json`), and rate-limit headers (`Retry-After`).\n\nThe local lab `forgeboard-m15-rest-api` verifies every contract via `pnpm test` against starter, solution, and broken regressions.",
            keyPointsUk: [
              "Курсорна пагінація не пропускає й не дублює записи при паралельних вставках",
              "Помилки містять type, title, status, detail, instance у application/problem+json",
              "Rate-limit 429 повертає Retry-After, щоб клієнт знав, коли повторити запит",
            ],
            keyPointsEn: [
              "Cursor pagination avoids skipped or duplicated rows under concurrent inserts",
              "Errors carry type, title, status, detail, and instance in application/problem+json",
              "429 responses include Retry-After so clients back off cleanly",
            ],
          },
        ),
        {
          id: "rest-cap-proj",
          type: "code_project",
          promptUk:
            "Реалізуйте `paginate.js` (курсорна пагінація з `nextCursor`), `problem.js` (RFC 9457 `application/problem+json`) та задокументуйте політику версіонування й `Retry-After` у `contract.md`.",
          promptEn:
            "Implement `paginate.js` (cursor pagination with `nextCursor`), `problem.js` (RFC 9457 `application/problem+json`), and document versioning plus `Retry-After` policy in `contract.md`.",
          files: [
            {
              id: "paginate",
              name: "paginate.js",
              language: "javascript",
              starter: "export function paginateOrders(items, cursor, limit = 2) {\n  // TODO: slice after cursor and return { items, nextCursor }\n  return { items: [], nextCursor: null };\n}",
            },
            {
              id: "problem",
              name: "problem.js",
              language: "javascript",
              starter: "export function problemJson(status, title, detail, instance) {\n  // TODO: return RFC 9457 response\n  return { status, body: {} };\n}",
            },
            {
              id: "md",
              name: "contract.md",
              language: "markdown",
              starter: "# Orders API Contract\nTODO",
            },
          ],
          checks: [
            { fileId: "paginate", contains: ["findIndex", "slice", "nextCursor"], forbidden: ["TODO"] },
            { fileId: "problem", contains: ["application/problem+json", "title", "detail", "instance"], forbidden: ["TODO"] },
            { fileId: "md", contains: ["Idempotency-Key", "Retry-After", "Deprecation"], forbidden: ["TODO"] },
          ],
          hintUk:
            "У paginate.js знайдіть індекс курсора через findIndex, візьміть slice(start, start + limit) і вирахуйте nextCursor; у problem.js поверніть заголовок Content-Type: application/problem+json і поля type, title, status, detail, instance.",
          hintEn:
            "In paginate.js locate the cursor via findIndex, take slice(start, start + limit), and compute nextCursor; in problem.js return Content-Type: application/problem+json with type, title, status, detail, and instance.",
          explanationUk:
            "Чіткий контракт пагінації, помилок і лімітів дозволяє клієнтам безпечно інтегруватися й оновлюватися без зламаних запитів.",
          explanationEn:
            "A clear pagination, error, and rate-limit contract lets clients integrate and retry safely without breaking.",
        },
        {
          id: "rest-cap-judge",
          type: "code_judge",
          language: "javascript",
          promptUk:
            "Напишіть функцію `paginate(items, cursor, limit)`, яка повертає наступні `limit` елементів після `cursor` і `nextCursor` (id останнього елемента сторінки, якщо є ще елементи, або `null`). Перевірте на масиві з 4 замовлень при `limit = 2`.",
          promptEn:
            "Write `paginate(items, cursor, limit)` returning the next `limit` items after `cursor` and `nextCursor` (last returned item id when more remain, else `null`). Verify on 4 orders with `limit = 2`.",
          starter: [
            'const orders = [{ id: "o1" }, { id: "o2" }, { id: "o3" }, { id: "o4" }];',
            "function paginate(items, cursor, limit) {",
            "  // TODO: implement cursor pagination",
            "  return { items: [], nextCursor: null };",
            "}",
            "const p1 = paginate(orders, null, 2);",
            "const p2 = paginate(orders, p1.nextCursor, 2);",
            "console.log(JSON.stringify({ p1: p1.items.map(x => x.id), c1: p1.nextCursor, p2: p2.items.map(x => x.id), c2: p2.nextCursor }));",
          ].join("\n"),
          tests: [
            { type: "stdout_equals", value: '{"p1":["o1","o2"],"c1":"o2","p2":["o3","o4"],"c2":null}' },
            { type: "exit_code", value: 0 },
          ],
          forbiddenSource: ["TODO"],
          explanationUk: "Курсорна пагінація спирається на стабільний ідентифікатор останнього елемента сторінки.",
          explanationEn: "Cursor pagination anchors each page on the stable identifier of the previous page's last item.",
        },
        explain(
          "rest-cap-e1",
          "Чому для стрічки замовлень у високонавантаженому API обирають курсорну пагінацію замість OFFSET/LIMIT?",
          "Why does a high-throughput orders feed prefer cursor pagination over OFFSET/LIMIT?",
          [
            { labelUk: "зсув і дублікати", labelEn: "drift and duplicates", anyOf: ["дубл", "пропуск", "зсув", "duplicate", "skip", "drift", "insert", "вставк"] },
            { labelUk: "продуктивність БД", labelEn: "DB performance", anyOf: ["індекс", "скан", "o(n)", "index", "scan", "slow", "повільн", "глибок"] },
            { labelUk: "стабільний курсор", labelEn: "stable cursor", anyOf: ["курсор", "cursor", "id", "стабільн", "stable", "seek"] },
          ],
          {
            minWords: 12,
            passRatio: 0.6,
            sampleAnswerUk:
              "При OFFSET нові вставки зсувають сторінки, тому клієнт бачить дублікати або пропускає замовлення, а великий OFFSET змушує БД сканувати й відкидати тисячі рядків. Курсор використовує індексний seek і тримає позицію стабільною.",
            sampleAnswerEn:
              "With OFFSET, concurrent inserts shift pages causing duplicates or skipped orders, and deep offsets force the DB to scan and discard thousands of rows. A cursor performs an indexed seek with stable positioning.",
          },
        ),
      ],
    ),
  ],
};

const FRONTEND_PERF_PROJECTS: Record<string, LessonContent[]> = {
  perf_bundles: [
    lesson(
      "perf-mid-project-budget",
      "Міні-проєкт: Бюджет бандлу та динамічний імпорт",
      "Mini-project: Bundle Budget & Dynamic Code Splitting",
      3,
      false,
      [
        projectConcept(
          "perf-mid-c1",
          "Специфікація міні-проєкту: Performance Budget у CI",
          "Mini-project spec: CI Performance Budget",
          "Налаштуйте автоматичний бюджет бандлу (початковий JS <= 150 KB gzip, зображення <= 250 KB) і винесіть важкий модуль графіків у лінивий `import()` за кліком користувача.",
          {
            bodyEn:
          "Configure an automated bundle budget (initial JS <= 150 KB gzip, images <= 250 KB) and move a heavy chart module behind a lazy `import()` on user interaction.",
            keyPointsUk: [
              "Початковий JS-бандл впливає на TBT і INP, тому важкі віджети мають підвантажуватися ліниво",
              "Бюджет у CI зупиняє регресію до злиття PR",
              "Іменовані chunk-межі дають прозору діагностику розміру",
            ],
            keyPointsEn: [
              "Initial JS size directly impacts TBT and INP, so heavy widgets should load lazily",
              "A CI budget catches size regressions before PR merge",
              "Clear chunk boundaries make bundle bloat easy to diagnose",
            ],
          },
        ),
        {
          id: "perf-mid-proj",
          type: "code_project",
          promptUk:
            "Замініть синхронний імпорт `heavy-chart` на лінивий `import()` у `dashboard.js` та визначте ліміти `maxInitialJsKb` і `maxLcpMs` у `perf-budget.json`.",
          promptEn:
            "Replace the eager `heavy-chart` import with a lazy `import()` in `dashboard.js` and define `maxInitialJsKb` and `maxLcpMs` limits in `perf-budget.json`.",
          files: [
            {
              id: "js",
              name: "dashboard.js",
              language: "javascript",
              starter: 'import { renderChart } from "./heavy-chart.js";\n\nexport async function openAnalytics(container, data) {\n  renderChart(container, data);\n}',
            },
            {
              id: "json",
              name: "perf-budget.json",
              language: "json",
              starter: "{\n  \"TODO\": true\n}",
            },
          ],
          checks: [
            {
              fileId: "js",
              contains: ['import("./heavy-chart.js")', "await"],
              forbidden: ['import { renderChart } from "./heavy-chart.js"'],
            },
            {
              fileId: "json",
              contains: ['"maxInitialJsKb"', '"maxLcpMs"', '"maxCls"'],
              forbidden: ["TODO"],
            },
          ],
          hintUk:
            "Приберіть статичний import нагорі dashboard.js і використайте const { renderChart } = await import(\"./heavy-chart.js\"); всередині openAnalytics. У perf-budget.json задайте maxInitialJsKb, maxLcpMs, maxCls.",
          hintEn:
            "Remove the top-level static import in dashboard.js and use const { renderChart } = await import(\"./heavy-chart.js\"); inside openAnalytics. In perf-budget.json define maxInitialJsKb, maxLcpMs, and maxCls.",
          explanationUk: "Динамічний імпорт прибирає важкий код із критичного шляху першого рендеру.",
          explanationEn: "Dynamic import keeps heavy code off the critical initial rendering path.",
        },
        {
          id: "perf-mid-judge",
          type: "code_judge",
          language: "javascript",
          promptUk:
            "Реалізуйте `evaluateBudget(metrics, budget)`, яка повертає масив імен метрик, що перевищили ліміт (`lcpMs`, `inpMs`, `cls`, `jsKb`). Виведіть результат у JSON.",
          promptEn:
            "Implement `evaluateBudget(metrics, budget)` returning an array of metric names exceeding their limits (`lcpMs`, `inpMs`, `cls`, `jsKb`). Print the result as JSON.",
          starter: [
            "function evaluateBudget(metrics, budget) {",
            "  // TODO: return failing metric keys",
            "  return [];",
            "}",
            "const budget = { lcpMs: 2500, inpMs: 200, cls: 0.1, jsKb: 150 };",
            "console.log(JSON.stringify(evaluateBudget({ lcpMs: 3100, inpMs: 180, cls: 0.15, jsKb: 120 }, budget)));",
          ].join("\n"),
          tests: [
            { type: "stdout_equals", value: '["lcpMs","cls"]' },
            { type: "exit_code", value: 0 },
          ],
          forbiddenSource: ["TODO"],
          explanationUk: "Формалізована перевірка бюджету дозволяє автоматично блокувати регресії Core Web Vitals у CI.",
          explanationEn: "Formalized budget checks automatically block Core Web Vitals regressions in CI.",
        },
        explain(
          "perf-mid-e1",
          "Чому перенесення бібліотеки графіків у dynamic import зменшує не лише трафік, а й INP/TBT на мобільних пристроях?",
          "Why does moving a charting library behind dynamic import improve not only network transfer but also mobile INP/TBT?",
          [
            { labelUk: "парсинг і компіляція JS", labelEn: "JS parse and compile", anyOf: ["парс", "компіл", "parse", "compile", "eval", "виконан"] },
            { labelUk: "головний потік", labelEn: "main thread", anyOf: ["головн", "потік", "main thread", "блоку", "block", "long task"] },
            { labelUk: "відгук на взаємодію", labelEn: "interaction responsiveness", anyOf: ["інтерактив", "клік", "відгук", "inp", "tbt", "responsiv"] },
          ],
          {
            minWords: 12,
            passRatio: 0.6,
            sampleAnswerUk:
              "Браузер не витрачає час головного потоку на парсинг і виконання коду графіків під час першого завантаження, тому немає довгих задач (long tasks) і сторінка швидше відповідає на кліки (нижчий INP і TBT).",
            sampleAnswerEn:
              "The browser skips parsing and executing the charting code on the main thread during initial load, avoiding long tasks so the page responds faster to user input (lower INP and TBT).",
          },
        ),
      ],
    ),
  ],
  perf_applied_product_page: [
    lesson(
      "perf-forgeboard-capstone-lab",
      "Капстоун-проєкт: ForgeBoard M16 — Оптимізація Core Web Vitals та бюджет продуктивності",
      "Capstone Project: ForgeBoard M16 — Core Web Vitals Optimization & Performance Budget",
      4,
      false,
      [
        projectConcept(
          "perf-cap-c1",
          "Капстоун ForgeBoard M16: LCP, CLS, INP під контролем",
          "ForgeBoard M16 Capstone: Controlling LCP, CLS, and INP",
          "У фінальному проєкті ви оптимізуєте продуктову сторінку ForgeBoard: прибираєте `loading=\"lazy\"` з hero-зображення LCP і ставите `fetchpriority=\"high\"`, фіксуєте `width`/`height` проти CLS, виносите важкі обчислення за межі обробника кліку для INP та перевіряєте p75 RUM-метрики.\n\nЛокальна лабораторія `forgeboard-m16-perf` містить автоматичний аудит (`pnpm test`) для HTML, RUM-телеметрії та бюджету.",
          {
            bodyEn:
          "In the capstone you optimize the ForgeBoard product page: remove `loading=\"lazy\"` from the LCP hero image and add `fetchpriority=\"high\"`, set explicit `width`/`height` to eliminate CLS, yield heavy work off the click handler for INP, and verify p75 RUM metrics.\n\nThe local lab `forgeboard-m16-perf` runs automated tests (`pnpm test`) across HTML, RUM telemetry, and budget gates.",
            keyPointsUk: [
              "LCP-зображення не можна робити lazy; воно має бути відкритим у HTML із fetchpriority=\"high\"",
              "Явні width/height або aspect-ratio резервують місце й тримають CLS <= 0.1",
              "Оцінка Core Web Vitals завжди робиться за 75-м перцентилем (p75) польових даних RUM",
            ],
            keyPointsEn: [
              "Never lazy-load the LCP hero image; keep it discoverable in HTML with fetchpriority=\"high\"",
              "Explicit width/height or aspect-ratio reserves space and keeps CLS <= 0.1",
              "Core Web Vitals pass/fail is evaluated at the 75th percentile (p75) of field RUM data",
            ],
          },
        ),
        {
          id: "perf-cap-proj",
          type: "code_project",
          promptUk:
            "Оптимізуйте hero-блок у `product.html` (приберіть `loading=\"lazy\"`, додайте `fetchpriority=\"high\"`, `width`, `height`), реалізуйте розрахунок `p75` у `rum.js` і заповніть план оптимізації у `report.md`.",
          promptEn:
            "Optimize the hero block in `product.html` (remove `loading=\"lazy\"`, add `fetchpriority=\"high\"`, `width`, `height`), implement `p75` in `rum.js`, and complete the optimization plan in `report.md`.",
          files: [
            {
              id: "html",
              name: "product.html",
              language: "html",
              starter: '<section class="hero">\n  <img src="/hero.jpg" loading="lazy" alt="ForgeBoard Pro" />\n</section>',
            },
            {
              id: "js",
              name: "rum.js",
              language: "javascript",
              starter: "export function p75(values) {\n  // TODO: sort ascending and return 75th percentile\n  return 0;\n}",
            },
            {
              id: "md",
              name: "report.md",
              language: "markdown",
              starter: "# CWV Triage Report\nTODO",
            },
          ],
          checks: [
            { fileId: "html", contains: ['fetchpriority="high"', "width=", "height="], forbidden: ['loading="lazy"'] },
            { fileId: "js", contains: ["sort(", "Math.ceil", "0.75"], forbidden: ["TODO"] },
            { fileId: "md", contains: ["LCP", "CLS", "INP"], forbidden: ["TODO"] },
          ],
          hintUk:
            "У product.html замініть loading=\"lazy\" на fetchpriority=\"high\" width=\"1200\" height=\"630\"; у rum.js відсортуйте копію масиву і візьміть елемент за індексом Math.ceil(sorted.length * 0.75) - 1; у report.md опишіть LCP, CLS, INP.",
          hintEn:
            "In product.html replace loading=\"lazy\" with fetchpriority=\"high\" width=\"1200\" height=\"630\"; in rum.js sort a copy and return sorted[Math.ceil(sorted.length * 0.75) - 1]; in report.md cover LCP, CLS, and INP.",
          explanationUk: "Комбінація правильного пріоритету hero-зображення, стабільної геометрії й p75 RUM-контролю дає стійкий зелений статус Core Web Vitals.",
          explanationEn: "Combining hero image prioritization, stable layout geometry, and p75 RUM monitoring yields durable green Core Web Vitals.",
        },
        {
          id: "perf-cap-judge",
          type: "code_judge",
          language: "javascript",
          promptUk:
            "Реалізуйте `p75(values)` для невідсортованого масиву чисел (індекс `Math.ceil(n * 0.75) - 1`) і перевірте, чи вкладається p75 LCP у поріг `<= 2500` мс.",
          promptEn:
            "Implement `p75(values)` for an unsorted numeric array (index `Math.ceil(n * 0.75) - 1`) and check whether p75 LCP is `<= 2500` ms.",
          starter: [
            "function p75(values) {",
            "  // TODO: sort numerically and pick 75th percentile",
            "  return 0;",
            "}",
            "const samples = [3200, 1400, 2100, 1900, 2400, 1800, 2800, 2200];",
            "const val = p75(samples);",
            "console.log(JSON.stringify({ p75: val, pass: val <= 2500 }));",
          ].join("\n"),
          tests: [
            { type: "stdout_equals", value: '{"p75":2400,"pass":true}' },
            { type: "exit_code", value: 0 },
          ],
          forbiddenSource: ["TODO"],
          explanationUk: "Числовий компаратор (a, b) => a - b обов'язковий, бо стандартний Array.prototype.sort сортує лексикографічно.",
          explanationEn: "A numeric comparator (a, b) => a - b is essential because default Array.prototype.sort sorts lexicographically.",
        },
        explain(
          "perf-cap-e1",
          "Чому середнє арифметичне (mean) LCP не підходить для оцінки продуктивності і чому Google використовує p75 RUM?",
          "Why is mean LCP misleading for evaluating performance, and why does Google evaluate field RUM at p75?",
          [
            { labelUk: "хвіст розподілу", labelEn: "tail distribution", anyOf: ["хвіст", "викид", "перцентил", "p75", "tail", "outlier", "skew", "percentile"] },
            { labelUk: "реальні користувачі", labelEn: "real field users", anyOf: ["польов", "реальн", "rum", "мобільн", "field", "real user", "network", "мереж"] },
            { labelUk: "поріг 75%", labelEn: "75% user experience", anyOf: ["75%", "більшіст", "majority", "three quarters", "три чверт"] },
          ],
          {
            minWords: 12,
            passRatio: 0.6,
            sampleAnswerUk:
              "Середнє спотворюється окремими викидами або приховує повільний хвіст на мобільних мережах. Польовий p75 RUM гарантує, що щонайменше 75% реальних візитів отримують швидке завантаження.",
            sampleAnswerEn:
              "Mean is skewed by outliers and hides slow mobile tails. Field RUM p75 ensures that at least 75% of real user visits experience fast loading.",
          },
        ),
      ],
    ),
  ],
};

const BROWSER_APIS_PROJECTS: Record<string, LessonContent[]> = {
  browser_storage: [
    lesson(
      "browser-mid-project-abort-fetch",
      "Міні-проєкт: Керований Fetch із AbortController та квотою сховища",
      "Mini-project: Abortable Fetch & Storage Quota Guard",
      3,
      false,
      [
        projectConcept(
          "br-mid-c1",
          "Специфікація міні-проєкту: скасування запитів і безпечне сховище",
          "Mini-project spec: request cancellation and safe storage",
          "Створіть клієнтський помічник, який скасовує попередній `fetch` через `AbortController`, перевіряє `res.ok` перед парсингом JSON і безпечно зберігає стан у `localStorage` із перехопленням `QuotaExceededError`.",
          {
            bodyEn:
          "Build a browser helper that cancels any in-flight `fetch` via `AbortController`, verifies `res.ok` before parsing JSON, and writes to `localStorage` safely while catching `QuotaExceededError`.",
            keyPointsUk: [
              "fetch не кидає виняток на HTTP 404/500 — завжди перевіряйте response.ok",
              "AbortController.abort() скасовує застарілий запит і вивільняє з'єднання",
              "Запис у localStorage треба обгортати в try/catch на випадок QuotaExceededError",
            ],
            keyPointsEn: [
              "fetch does not reject on HTTP 404/500 — always check response.ok",
              "AbortController.abort() cancels stale requests and frees connections",
              "Wrap localStorage writes in try/catch to handle QuotaExceededError",
            ],
          },
        ),
        {
          id: "br-mid-proj",
          type: "code_project",
          promptUk:
            "Доповніть `client.js`: скасуйте попередній контролер через `abort()`, передайте `signal` у `fetch`, перевірте `res.ok` та реалізуйте `safeSave` із `try/catch` для `QuotaExceededError`.",
          promptEn:
            "Complete `client.js`: abort any previous controller, pass `signal` to `fetch`, check `res.ok`, and implement `safeSave` with `try/catch` for `QuotaExceededError`.",
          files: [
            {
              id: "js",
              name: "client.js",
              language: "javascript",
              starter: [
                "let currentController = null;",
                "export async function searchApi(url) {",
                "  // TODO: abort previous request, pass signal, check res.ok",
                "  const res = await fetch(url);",
                "  return res.json();",
                "}",
                "export function safeSave(storage, key, value) {",
                "  // TODO: guard QuotaExceededError",
                "  storage.setItem(key, value);",
                "  return true;",
                "}",
              ].join("\n"),
            },
          ],
          checks: [
            {
              fileId: "js",
              contains: ["new AbortController()", "abort()", "signal", "res.ok", "try", "catch", "QuotaExceededError"],
              forbidden: ["TODO"],
            },
          ],
          hintUk:
            "Викличте currentController?.abort(), створіть currentController = new AbortController(), передайте { signal: currentController.signal }, перевірте if (!res.ok) throw new Error(...), а в safeSave перехопіть err.name === 'QuotaExceededError'.",
          hintEn:
            "Call currentController?.abort(), create currentController = new AbortController(), pass { signal: currentController.signal }, guard if (!res.ok) throw new Error(...), and catch err.name === 'QuotaExceededError' in safeSave.",
          explanationUk: "Поєднання AbortController, перевірки res.ok і перехоплення QuotaExceededError робить браузерний клієнт стійким до мережі й обмежень сховища.",
          explanationEn: "Combining AbortController, res.ok checks, and QuotaExceededError handling makes browser clients resilient to network races and storage limits.",
        },
        {
          id: "br-mid-judge",
          type: "code_judge",
          language: "javascript",
          promptUk:
            "Реалізуйте `safeWrite(storage, key, value)`, яка повертає `{ ok: true }` при успішному записі, а при `QuotaExceededError` очищає ключ `cache:old` і повторює спробу (або повертає `{ ok: false, reason: 'quota' }`).",
          promptEn:
            "Implement `safeWrite(storage, key, value)` returning `{ ok: true }` on success, or evicting `cache:old` and retrying on `QuotaExceededError` (returning `{ ok: false, reason: 'quota' }` if still full).",
          starter: [
            "function safeWrite(storage, key, value) {",
            "  // TODO: catch QuotaExceededError, remove cache:old, retry once",
            "  storage.setItem(key, value);",
            "  return { ok: true };",
            "}",
            "let evicted = false;",
            "const fakeStorage = {",
            '  removeItem(k) { if (k === "cache:old") evicted = true; },',
            "  setItem() {",
            '    if (!evicted) { const e = new Error("full"); e.name = "QuotaExceededError"; throw e; }',
            "  },",
            "};",
            'console.log(JSON.stringify(safeWrite(fakeStorage, "draft", "hello")));',
          ].join("\n"),
          tests: [
            { type: "stdout_equals", value: '{"ok":true}' },
            { type: "exit_code", value: 0 },
          ],
          forbiddenSource: ["TODO"],
          explanationUk: "Стратегія витіснення старого кешу при QuotaExceededError зберігає критичні чернетки користувача.",
          explanationEn: "Evicting stale cache entries on QuotaExceededError preserves critical user drafts.",
        },
        explain(
          "br-mid-e1",
          "Чому для відмальовки результатів пошуку з API потрібно використовувати textContent замість innerHTML?",
          "Why should search results returned from an API be rendered with textContent rather than innerHTML?",
          [
            { labelUk: "захист від XSS", labelEn: "XSS prevention", anyOf: ["xss", "скрипт", "script", "ін'єкц", "inject"] },
            { labelUk: "текст без парсингу HTML", labelEn: "text without HTML parsing", anyOf: ["textcontent", "html", "парс", "parse", "тег", "tag"] },
          ],
          {
            minWords: 10,
            passRatio: 0.6,
            sampleAnswerUk:
              "textContent вставляє рядок як чистий текст без парсингу HTML-тегів, тому навіть якщо API поверне <script> або <img onerror=...>, XSS-атака не виконається.",
            sampleAnswerEn:
              "textContent inserts the string as plain text without HTML parsing, so even if an API response contains <script> or <img onerror=...>, no XSS payload executes.",
          },
        ),
      ],
    ),
  ],
  browser_applied_search: [
    lesson(
      "browser-forgeboard-capstone-lab",
      "Капстоун-проєкт: ForgeBoard M17 — Стійкий пошук, BroadcastChannel та офлайн-черга",
      "Capstone Project: ForgeBoard M17 — Resilient Search, BroadcastChannel & Offline Queue",
      4,
      false,
      [
        projectConcept(
          "br-cap-c1",
          "Капстоун ForgeBoard M17: гонки запитів, синхронізація вкладок і безпечний DOM",
          "ForgeBoard M17 Capstone: Request Races, Tab Sync & Safe DOM",
          "У фінальному проєкті ви будуєте модуль пошуку й синхронізації ForgeBoard: монотонний `requestId` + `AbortController` проти race conditions, `BroadcastChannel` для синхронізації обраних задач між вкладками та безпечний рендер через `textContent`.\n\nЛокальна лабораторія `forgeboard-m17-browser-apis` перевіряє всі сценарії тестами `pnpm test`.",
          {
            bodyEn:
          "In the capstone you build ForgeBoard's search and cross-tab sync module: monotonic `requestId` + `AbortController` against race conditions, `BroadcastChannel` to sync pinned tasks across tabs, and XSS-safe `textContent` rendering.\n\nThe local lab `forgeboard-m17-browser-apis` verifies every scenario with `pnpm test`.",
            keyPointsUk: [
              "Навіть з AbortController перевірка requestId === latestId гарантує відсутність застарілих результатів",
              "BroadcastChannel синхронізує стан між вкладками одного origin без опитування сервера",
              "Очищення слухачів (AbortController signal або close()) запобігає витокам пам'яті",
            ],
            keyPointsEn: [
              "Pairing AbortController with requestId === latestId guarantees no stale render",
              "BroadcastChannel syncs same-origin tabs without polling the server",
              "Cleaning up listeners (via signal or channel.close()) prevents memory leaks",
            ],
          },
        ),
        {
          id: "br-cap-proj",
          type: "code_project",
          promptUk:
            "Реалізуйте `search-controller.js` (монотонний `requestId` + `AbortController`), `tab-sync.js` (`BroadcastChannel` із `close()`) та заповніть архітектурні нотатки у `architecture.md`.",
          promptEn:
            "Implement `search-controller.js` (monotonic `requestId` + `AbortController`), `tab-sync.js` (`BroadcastChannel` with `close()`), and complete architectural notes in `architecture.md`.",
          files: [
            {
              id: "search",
              name: "search-controller.js",
              language: "javascript",
              starter: "export function createSearchController(fetcher, render) {\n  // TODO: guard stale responses using requestId and AbortController\n  return async (query) => {\n    const data = await fetcher(query);\n    render(data);\n  };\n}",
            },
            {
              id: "sync",
              name: "tab-sync.js",
              language: "javascript",
              starter: "export function createTabSync(name, onMessage) {\n  // TODO: use BroadcastChannel and return { publish, close }\n  return { publish() {}, close() {} };\n}",
            },
            {
              id: "md",
              name: "architecture.md",
              language: "markdown",
              starter: "# Browser APIs Architecture\nTODO",
            },
          ],
          checks: [
            { fileId: "search", contains: ["AbortController", "abort()", "requestId", "latestId"], forbidden: ["TODO"] },
            { fileId: "sync", contains: ["new BroadcastChannel", "postMessage", "close()"], forbidden: ["TODO"] },
            { fileId: "md", contains: ["AbortController", "BroadcastChannel", "textContent"], forbidden: ["TODO"] },
          ],
          hintUk:
            "У search-controller.js збільшуйте latestId на кожен запит і викликайте render лише коли requestId === latestId; у tab-sync.js створіть const ch = new BroadcastChannel(name), підпишіть onMessage і поверніть publish/close.",
          hintEn:
            "In search-controller.js increment latestId per query and call render only when requestId === latestId; in tab-sync.js create const ch = new BroadcastChannel(name), wire onMessage, and return publish/close.",
          explanationUk: "Поєднання скасування мережі, монотонного ID і коректного закриття BroadcastChannel усуває гонки та витоки пам'яті.",
          explanationEn: "Combining network abort, monotonic IDs, and proper BroadcastChannel teardown eliminates races and memory leaks.",
        },
        {
          id: "br-cap-judge",
          type: "code_judge",
          language: "javascript",
          promptUk:
            "Реалізуйте `latestOnly(fn)`, яка ігнорує результати застарілих промісів, коли вже запущено новіший виклик. Виведіть відрендерені значення у JSON.",
          promptEn:
            "Implement `latestOnly(fn)` that ignores stale promise resolutions once a newer call has started. Print rendered values as JSON.",
          starter: [
            "function latestOnly(render) {",
            "  let latestId = 0;",
            "  return async (promise) => {",
            "    // TODO: render only if this call is still the latest",
            "    const val = await promise;",
            "    render(val);",
            "  };",
            "}",
            "const rendered = [];",
            "const run = latestOnly((v) => rendered.push(v));",
            'const slow = new Promise((r) => setTimeout(() => r("stale"), 30));',
            'const fast = new Promise((r) => setTimeout(() => r("fresh"), 5));',
            "Promise.all([run(slow), run(fast)]).then(() => console.log(JSON.stringify(rendered)));",
          ].join("\n"),
          tests: [
            { type: "stdout_equals", value: '["fresh"]' },
            { type: "exit_code", value: 0 },
          ],
          forbiddenSource: ["TODO"],
          explanationUk: "Захоплення локального id = ++latestId перед await дозволяє відкинути будь-яку відповідь, що прийшла пізніше за новий запит.",
          explanationEn: "Capturing a local id = ++latestId before await lets you discard any response that resolves after a newer request.",
        },
        explain(
          "br-cap-e1",
          "Чому самого AbortController недостатньо для захисту UI від застарілих результатів, якщо відповідь уже встигла розпарситися?",
          "Why is AbortController alone not enough to protect UI state if an earlier response has already finished parsing?",
          [
            { labelUk: "перегони після fetch", labelEn: "race after fetch", anyOf: ["парс", "мікрозадач", "проміс", "parse", "microtask", "promise", "resolve", "гонк", "race"] },
            { labelUk: "перевірка порядкового ID", labelEn: "sequence ID check", anyOf: ["id", "latest", "лічильник", "sequence", "порядков", "токен"] },
          ],
          {
            minWords: 10,
            passRatio: 0.6,
            sampleAnswerUk:
              "Якщо перший fetch уже завершився й перейшов у чергу мікрозадач до виклику abort(), він все одно резолвиться. Перевірка requestId === latestId перед оновленням DOM гарантує, що застарілий результат ніколи не перезапише новий.",
            sampleAnswerEn:
              "If the first fetch already settled and entered the microtask queue before abort() was called, it still resolves. Checking requestId === latestId before updating the DOM guarantees stale data never overwrites newer state.",
          },
        ),
      ],
    ),
  ],
};

const WEB_API_PROJECTS_BY_SLUG: Record<string, Record<string, LessonContent[]>> = {
  web_accessibility: WEB_ACCESSIBILITY_PROJECTS,
  rest_api_design: REST_API_PROJECTS,
  frontend_performance: FRONTEND_PERF_PROJECTS,
  browser_web_apis: BROWSER_APIS_PROJECTS,
};

export function expandCourseProjectsWebApi(course: CourseContent): CourseContent {
  const byUnit = WEB_API_PROJECTS_BY_SLUG[course.slug];
  return byUnit ? expandCourse(course, byUnit) : course;
}
