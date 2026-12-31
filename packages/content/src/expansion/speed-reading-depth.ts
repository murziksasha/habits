import type { CourseContent, Exercise, LessonContent, UnitContent } from "../types.js";

type SrFocus =
  | "rsvp_basics"
  | "chunking_vision"
  | "skim_scan"
  | "comprehension_meta"
  | "tiers_pace"
  | "tech_docs"
  | "argument"
  | "abstracts"
  | "operational"
  | "flexible"
  | "recall";

function detectSrFocus(unitSlug: string, lesson: LessonContent): SrFocus {
  if (unitSlug === "technical-docs-comprehension") return "tech_docs";
  if (unitSlug === "argument-structure") return "argument";
  if (unitSlug === "research-abstracts") return "abstracts";
  if (unitSlug === "operational-text") return "operational";
  if (unitSlug === "flexible-speed") return "flexible";
  if (unitSlug === "recall-notes") return "recall";
  if (unitSlug === "speed-comprehension-tiers") {
    if (/skim/.test(lesson.slug)) return "skim_scan";
    if (/chunk|peripheral/.test(lesson.slug)) return "chunking_vision";
    return "tiers_pace";
  }
  const s = lesson.slug;
  if (/skim|scan|news/.test(s)) return "skim_scan";
  if (/chunk|peripheral/.test(s)) return "chunking_vision";
  if (/rsvp|subvocal|burst/.test(s)) return "rsvp_basics";
  return "comprehension_meta";
}

type SrConcept = {
  promptUk: string;
  promptEn: string;
  bodyUk: string;
  bodyEn: string;
  keyPointsUk: string[];
  keyPointsEn: string[];
  explanationUk: string;
  explanationEn: string;
};

const SR_CONCEPTS: Record<SrFocus, SrConcept> = {
  rsvp_basics: {
    promptUk: "RSVP і зменшення субвокалізації",
    promptEn: "RSVP and reducing subvocalization",
    bodyUk:
      "RSVP (Rapid Serial Visual Presentation) подає слова в одній точці екрана, зменшуючи рухи очей (сакади). Зниження внутрішнього промовляння дозволяє сприймати знайомі слова зорово, а не зі швидкістю мовлення.",
    bodyEn:
      "RSVP (Rapid Serial Visual Presentation) flashes words at one focal point to cut eye saccades. Lowering internal speech lets you recognize familiar words visually rather than at speaking speed.",
    keyPointsUk: [
      "Фіксуйте погляд на одній точці, не наздоганяйте слова очима",
      "Сприймайте зміст фрази, а не звучання кожного складу",
      "Перевіряйте розуміння після кожного блоку — швидкість без змісту не рахується",
    ],
    keyPointsEn: [
      "Anchor your gaze on one point instead of chasing words",
      "Grasp phrase meaning rather than pronouncing every syllable",
      "Verify comprehension after each block—speed without meaning does not count",
    ],
    explanationUk: "Контроль сакад і субвокалізації знімає головні механічні обмеження швидкості читання.",
    explanationEn: "Controlling saccades and subvocalization removes the main mechanical limits on reading speed.",
  },
  chunking_vision: {
    promptUk: "Смислові блоки (chunking) і периферійний зір",
    promptEn: "Semantic chunking and peripheral vision",
    bodyUk:
      "Замість фіксації на кожному окремому слові читайте групами по 2–4 слова, що утворюють одну думку. Периферійний зір допомагає бачити структуру рядка й уникати зайвих повернень назад.",
    bodyEn:
      "Instead of fixating on every single word, group 2–4 words that form one idea. Peripheral awareness helps track line structure and avoid unnecessary regressions.",
    keyPointsUk: [
      "Менше фіксацій на рядок = швидше і менш втомливе читання",
      "Групуйте слова за змістом (підмет + присудок, стійкі звороти)",
      "Уникайте регресій на простих реченнях — довіряйте контексту",
    ],
    keyPointsEn: [
      "Fewer fixations per line mean faster and less tiring reading",
      "Group words by meaning (subject + verb, common collocations)",
      "Avoid regressions on simple sentences—trust forward context",
    ],
    explanationUk: "Смислове групування збільшує обсяг інформації за одну фіксацію ока.",
    explanationEn: "Semantic chunking increases the information captured per eye fixation.",
  },
  skim_scan: {
    promptUk: "Скімінг проти сканування",
    promptEn: "Skimming vs. scanning",
    bodyUk:
      "Скімінг (skimming) дає загальну картину тексту через заголовки, перші речення абзаців і висновки. Сканування (scanning) шукає конкретний факт: дату, ліміт, ім'я або код помилки.",
    bodyEn:
      "Skimming captures the big picture via headings, topic sentences, and conclusions. Scanning hunts for one specific fact: a date, limit, name, or error code.",
    keyPointsUk: [
      "Перед читанням сформулюйте мету: огляд (скімінг) чи точний факт (сканування)",
      "У скімінгу читайте заголовки, списки та перше/останнє речення абзаців",
      "У скануванні тримайте в голові ключове слово або формат (число, URL, код)",
    ],
    keyPointsEn: [
      "Set your goal before reading: overview (skimming) or exact fact (scanning)",
      "When skimming, read headings, lists, and topic/closing sentences",
      "When scanning, hold a target keyword or pattern (number, URL, code) in mind",
    ],
    explanationUk: "Вибір правильного режиму економить до 70% часу на великих документах.",
    explanationEn: "Choosing the right reading mode saves up to 70% of time on long documents.",
  },
  comprehension_meta: {
    promptUk: "Метапізнання та перевірка розуміння",
    promptEn: "Metacognition and comprehension checks",
    bodyUk:
      "Метапізнання — це вміння вчасно помітити, що ви «пробігли очима» абзац, але не втримали думку. Справжня швидкість читання — це добуток WPM на точність розуміння.",
    bodyEn:
      "Metacognition is noticing immediately when your eyes scanned a paragraph without retaining its point. Effective reading speed equals WPM multiplied by comprehension accuracy.",
    keyPointsUk: [
      "Ставте собі питання «яка головна теза?» після кожного розділу",
      "Якщо точність падає нижче 75%, знизьте темп до комфортної зони",
      "Пов'язуйте новий факт із тим, що вже знаєте про тему",
    ],
    keyPointsEn: [
      "Ask 'what is the main takeaway?' after each section",
      "If accuracy drops below 75%, dial speed back to your comprehension zone",
      "Anchor each new fact to what you already know",
    ],
    explanationUk: "Регулярна самоперевірка перетворює швидке читання на якісне засвоєння.",
    explanationEn: "Regular self-checks turn fast reading into reliable retention.",
  },
  tiers_pace: {
    promptUk: "Калібрування темпу (200–380 WPM)",
    promptEn: "Calibrating reading pace (200–380 WPM)",
    bodyUk:
      "Оптимальна швидкість залежить від щільності тексту: 200–260 WPM підходить для аналітики, 300–380 WPM — для знайомих оглядових тем. Спринти розширюють комфортну межу, якщо супроводжуються тестом розуміння.",
    bodyEn:
      "Optimal speed depends on text density: 200–260 WPM suits analytical prose, while 300–380 WPM fits familiar overviews. Sprints stretch your ceiling only when paired with comprehension checks.",
    keyPointsUk: [
      "Спочатку закріпіть 80%+ розуміння на базовому темпі, потім додавайте +40–60 WPM",
      "Не порівнюйте швидкість на новинах і на технічній специфікації",
      "Вимірюйте ефективний WPM (швидкість × відсоток правильних відповідей)",
    ],
    keyPointsEn: [
      "Lock in 80%+ comprehension at baseline before adding +40–60 WPM",
      "Never compare speed on light news with dense technical specs",
      "Track effective WPM (speed × comprehension accuracy)",
    ],
    explanationUk: "Усвідомлений вибір темпу під складність тексту дає максимальний ефективний WPM.",
    explanationEn: "Matching pace to text density maximizes effective WPM.",
  },
  tech_docs: {
    promptUk: "Виділення обмежень у технічній документації",
    promptEn: "Extracting constraints from technical docs",
    bodyUk:
      "У технічних доках, API-специфікаціях і changelog найцінніші слова — це обмеження: ліміти запитів, передумови (preconditions), винятки й breaking changes.",
    bodyEn:
      "In technical docs, API references, and changelogs, the highest-value tokens are constraints: rate limits, preconditions, edge exceptions, and breaking changes.",
    keyPointsUk: [
      "Шукайте маркери: limit, max, required, deprecated, breaking, except",
      "Фіксуйте одиниці виміру (req/min, ms, MB) разом із числами",
      "Перечитуйте умови помилок повільніше, ніж вступний опис",
    ],
    keyPointsEn: [
      "Hunt for markers: limit, max, required, deprecated, breaking, except",
      "Always capture units (req/min, ms, MB) together with numbers",
      "Slow down on error conditions compared to introductory prose",
    ],
    explanationUk: "Пропущене обмеження в документації коштує годин відладки на продакшені.",
    explanationEn: "A missed constraint in docs costs hours of debugging in production.",
  },
  argument: {
    promptUk: "Анатомія аргументу: теза, докази, огородження",
    promptEn: "Anatomy of an argument: claim, evidence, hedges",
    bodyUk:
      "Сильний читач відділяє головну тезу від доказів, помічає обережні формулювання (may, suggest, typically) і виявляє приховані припущення та контраргументи.",
    bodyEn:
      "A sharp reader separates claims from evidence, notices hedging words (may, suggest, typically), and spots hidden assumptions and counterarguments.",
    keyPointsUk: [
      "Теза відповідає на «що стверджується?», доказ — на «звідки це відомо?»",
      "Слова may/suggest/typically означають обмежену впевненість, а не гарантію",
      "Контраргумент показує межі застосовності висновку",
    ],
    keyPointsEn: [
      "A claim states what is argued; evidence shows why it should be believed",
      "Words like may/suggest/typically signal bounded confidence, not certainty",
      "Counterarguments reveal where a conclusion stops holding",
    ],
    explanationUk: "Розпізнавання структури аргументу захищає від маніпулятивних заголовків і хибних узагальнень.",
    explanationEn: "Recognizing argument structure protects against misleading headlines and overgeneralizations.",
  },
  abstracts: {
    promptUk: "Читання наукових анотацій і методів",
    promptEn: "Reading research abstracts and methods",
    bodyUk:
      "Анотація зазвичай має 4 блоки: проблема, метод, результат і обмеження. Заголовок часто спрощує висновок — ключова правда ховається у вибірці, базовій лінії (baseline) та обмеженнях методу.",
    bodyEn:
      "An abstract typically holds four parts: problem, method, result, and limits. Headlines often oversimplify—real validity lives in sample size, baseline comparison, and method limits.",
    keyPointsUk: [
      "Не судіть статтю лише за заголовком — шукайте метод і вибірку",
      "Відносний приріст (+50%) без базового значення може вводити в оману",
      "Перевіряйте зовнішню валідність: чи переноситься результат на вашу задачу",
    ],
    keyPointsEn: [
      "Never judge a paper by its title alone—check method and sample",
      "Relative gains (+50%) without a baseline value can mislead",
      "Check external validity: does the result transfer to your setting?",
    ],
    explanationUk: "Системне читання анотацій дозволяє за 2 хвилини оцінити надійність дослідження.",
    explanationEn: "Structured abstract reading lets you evaluate a study's reliability in two minutes.",
  },
  operational: {
    promptUk: "Операційне читання: ранбуки, RFC, інциденти",
    promptEn: "Operational reading: runbooks, RFCs, incidents",
    bodyUk:
      "В операційних текстах ціна помилки максимальна. У ранбуках спочатку шукайте умови зупинки (stop points), у логах — першопричину, а в RFC — різницю між MUST, SHOULD і MAY.",
    bodyEn:
      "Operational texts carry high stakes. In runbooks, find stop points first; in logs, isolate the root error; in RFCs, distinguish MUST, SHOULD, and MAY.",
    keyPointsUk: [
      "MUST = обов'язкова вимога; SHOULD = рекомендація; MAY = опція",
      "У ранбуці перевіряйте передумови й план відкату до запуску команд",
      "У хронології інциденту відділяйте час виявлення, причину й пом'якшення",
    ],
    keyPointsEn: [
      "MUST = mandatory requirement; SHOULD = recommendation; MAY = optional",
      "In a runbook, read preconditions and rollback steps before executing",
      "In incident timelines, separate detection, root cause, and mitigation",
    ],
    explanationUk: "Точне операційне читання скорочує час відновлення і запобігає каскадним помилкам.",
    explanationEn: "Precise operational reading shortens recovery time and prevents cascading errors.",
  },
  flexible: {
    promptUk: "Гнучка швидкість: перемикання передач",
    promptEn: "Flexible speed: shifting reading gears",
    bodyUk:
      "Ефективний читач не читає все на одній швидкості: він прискорюється на знайомому фоні й свідомо гальмує на формулах, умовах, нових термінах і ключових висновках.",
    bodyEn:
      "An effective reader never uses one fixed gear: they accelerate over familiar background and deliberately slow down on formulas, constraints, new terms, and core conclusions.",
    keyPointsUk: [
      "Сповільнюйтесь на словах-поворотах: проте, за винятком, якщо, лише",
      "Повторне читання має бути цільовим — з конкретним запитанням",
      "При втомі краще зробити 2-хвилинну паузу, ніж гнати WPM із нульовим засвоєнням",
    ],
    keyPointsEn: [
      "Slow down on pivot words: however, except, unless, only",
      "Make rereading purposeful by starting with one concrete question",
      "When fatigued, a 2-minute break beats pushing WPM with zero retention",
    ],
    explanationUk: "Гнучке перемикання передач дає найкращий баланс швидкості й глибокого розуміння.",
    explanationEn: "Flexible gear-shifting achieves the best balance of speed and deep understanding.",
  },
  recall: {
    promptUk: "Активне пригадування та стислі нотатки",
    promptEn: "Active recall and concise notes",
    bodyUk:
      "Пасивне перечитування створює ілюзію знання. Коротке пригадування одразу після тексту, 3–5 ключових слів замість переписування і пояснення своїми словами закріплюють матеріал у пам'яті.",
    bodyEn:
      "Passive rereading creates an illusion of mastery. Immediate recall right after reading, 3–5 keywords instead of verbatim copying, and teaching back lock knowledge into memory.",
    keyPointsUk: [
      "Закрийте текст на 30 секунд і назвіть 3 головні ідеї з пам'яті",
      "Записуйте ключові слова й зв'язки, а не цілі абзаци",
      "Повертайтесь до нотаток інтервально (через день, тиждень, місяць)",
    ],
    keyPointsEn: [
      "Close the text for 30 seconds and recall 3 main ideas from memory",
      "Write keywords and relationships instead of full-paragraph transcripts",
      "Revisit notes on a spaced schedule (day, week, month)",
    ],
    explanationUk: "Активне пригадування в рази підвищує довготривале збереження прочитаного.",
    explanationEn: "Active recall dramatically increases long-term retention of what you read.",
  },
};

type SrMcq = {
  promptUk: string;
  promptEn: string;
  options: string[];
  optionsEn: string[];
  correctIndex: number;
  explanationUk: string;
  explanationEn: string;
};

const SR_MCQS: Record<SrFocus, SrMcq[]> = {
  rsvp_basics: [
    {
      promptUk: "Який головний механізм прискорення в методі RSVP?",
      promptEn: "What is the primary speed mechanism in RSVP?",
      options: [
        "Подача слів в одній точці зменшує витрати часу на рухи очей по рядку",
        "Пропуск кожного другого слова в реченні",
        "Гучне промовляння тексту вголос",
        "Збільшення шрифту до одного слова на сторінку",
      ],
      optionsEn: [
        "Presenting words at one focal point reduces eye-movement time across lines",
        "Skipping every second word in a sentence",
        "Reading the passage aloud",
        "Scaling font size to one word per page",
      ],
      correctIndex: 0,
      explanationUk: "RSVP прибирає сакади та переходи між рядками, концентруючи увагу в одній точці.",
      explanationEn: "RSVP eliminates line-sweep saccades by keeping gaze fixed at one point.",
    },
  ],
  chunking_vision: [
    {
      promptUk: "Чому читання смисловими блоками (2–4 слова) ефективніше за пословне читання?",
      promptEn: "Why is reading in 2–4 word meaning chunks more effective than word-by-word reading?",
      options: [
        "Зменшується кількість фіксацій на рядок, а мозок одразу схоплює зв'язок між словами",
        "Можна взагалі не читати дієслова",
        "Очі рухаються швидше, ніж під час сканування",
        "Це повністю вимикає потребу перевіряти розуміння",
      ],
      optionsEn: [
        "It reduces fixations per line and lets the brain grasp phrase meaning directly",
        "You can ignore all verbs",
        "Eyes move faster than during scanning",
        "It removes any need to check comprehension",
      ],
      correctIndex: 0,
      explanationUk: "Менше зупинок ока на рядку дає вищий темп і краще цілісне розуміння фрази.",
      explanationEn: "Fewer eye stops per line raise speed while strengthening phrase-level understanding.",
    },
  ],
  skim_scan: [
    {
      promptUk: "Коли варто обрати сканування (scanning), а не скімінг (skimming)?",
      promptEn: "When should you choose scanning instead of skimming?",
      options: [
        "Коли потрібно швидко знайти конкретне число, дату, ліміт або термін у документі",
        "Коли потрібно скласти загальне уявлення про структуру статті",
        "Коли ви читаєте художній роман для задоволення",
        "Коли потрібно вивчити доведення теореми крок за кроком",
      ],
      optionsEn: [
        "When you need one specific number, date, limit, or term in a document",
        "When you want a general overview of an article's structure",
        "When reading a novel for leisure",
        "When studying a mathematical proof step by step",
      ],
      correctIndex: 0,
      explanationUk: "Сканування націлене на точковий факт, тоді як скімінг дає загальну карту тексту.",
      explanationEn: "Scanning targets a pinpoint fact, while skimming builds a high-level map.",
    },
  ],
  comprehension_meta: [
    {
      promptUk: "Як правильно оцінювати прогрес у швидкочитанні?",
      promptEn: "How should you measure true progress in speed reading?",
      options: [
        "За ефективним темпом: WPM з урахуванням точності розуміння (≥75–80%)",
        "Тільки за максимальним WPM без запитань на розуміння",
        "За кількістю перегорнутих сторінок на годину",
        "За відсутністю будь-яких пауз під час читання",
      ],
      optionsEn: [
        "By effective pace: WPM paired with comprehension accuracy (≥75–80%)",
        "By peak WPM alone without comprehension checks",
        "By pages flipped per hour",
        "By never pausing while reading",
      ],
      correctIndex: 0,
      explanationUk: "Без перевірки розуміння високий WPM є лише швидким переглядом символів.",
      explanationEn: "Without comprehension checks, high WPM is just fast eye movement.",
    },
  ],
  tiers_pace: [
    {
      promptUk: "Ви перейшли з 260 на 380 WPM, і точність відповідей упала з 90% до 50%. Що робити?",
      promptEn: "You jumped from 260 to 380 WPM and comprehension dropped from 90% to 50%. What should you do?",
      options: [
        "Повернутися на проміжний темп (~300–320 WPM) і стабілізувати розуміння ≥80%",
        "Підняти швидкість до 500 WPM",
        "Відмовитися від тестів на розуміння",
        "Читати текст пошепки вголос",
      ],
      optionsEn: [
        "Step back to an intermediate pace (~300–320 WPM) until comprehension stabilizes ≥80%",
        "Push speed up to 500 WPM",
        "Drop comprehension questions",
        "Whisper every word aloud",
      ],
      correctIndex: 0,
      explanationUk: "Поступові кроки по +40–60 WPM зі збереженням ≥80% точності дають стабільний ріст.",
      explanationEn: "Incremental +40–60 WPM steps while holding ≥80% accuracy build lasting skill.",
    },
  ],
  tech_docs: [
    {
      promptUk: "На що слід звернути увагу насамперед при швидкому читанні changelog перед оновленням бібліотеки?",
      promptEn: "What should you inspect first when scanning a changelog before upgrading a library?",
      options: [
        "Breaking changes, вимоги до версії runtime, deprecation та кроки міграції",
        "Список усіх авторів комітів",
        "Порядок косметичних правок у README",
        "Лише номер версії без тексту",
      ],
      optionsEn: [
        "Breaking changes, runtime requirements, deprecations, and migration steps",
        "The full list of commit authors",
        "Cosmetic README edits",
        "Only the version number without reading notes",
      ],
      correctIndex: 0,
      explanationUk: "Breaking changes і preconditions визначають, чи зламається сумісність вашого проєкту.",
      explanationEn: "Breaking changes and preconditions determine whether your project stays compatible.",
    },
  ],
  argument: [
    {
      promptUk: "На що вказують слова «may», «suggests», «typically» в аналітичному тексті?",
      promptEn: "What do words like 'may', 'suggests', and 'typically' signal in analytical prose?",
      options: [
        "Обмежену впевненість або умови, за яких твердження може не справджуватись",
        "Абсолютний доведений закон без винятків",
        "Друкарську помилку автора",
        "Пряму цитату з коду",
      ],
      optionsEn: [
        "Bounded confidence or conditions where the claim may not hold",
        "An absolute proven law with zero exceptions",
        "A typographical error by the author",
        "A verbatim code quote",
      ],
      correctIndex: 0,
      explanationUk: "Огородження (hedges) показують точну силу доказу і не дають перебільшити висновок.",
      explanationEn: "Hedges communicate exact evidence strength and prevent overstating conclusions.",
    },
  ],
  abstracts: [
    {
      promptUk: "У статті заявлено «помилок стало на 50% менше». Яке уточнення найважливіше для оцінки результату?",
      promptEn: "A paper reports '50% fewer errors.' Which detail is most essential to evaluate this result?",
      options: [
        "Базове значення (baseline) і розмір вибірки (наприклад, з 2 до 1 чи з 200 до 100)",
        "Колір графіків у статті",
        "Кількість сторінок у списку літератури",
        "Ім'я першого автора",
      ],
      optionsEn: [
        "The baseline value and sample size (e.g., 2 to 1 vs. 200 to 100)",
        "The color palette of the figures",
        "Length of the bibliography",
        "The first author's name",
      ],
      correctIndex: 0,
      explanationUk: "Відносний відсоток без базової лінії й вибірки не показує реального масштабу ефекту.",
      explanationEn: "A relative percentage without baseline and sample size hides the true magnitude.",
    },
  ],
  operational: [
    {
      promptUk: "Яке значення має ключове слово SHOULD у специфікаціях RFC 2119?",
      promptEn: "What does the keyword SHOULD mean in RFC 2119 specifications?",
      options: [
        "Рекомендована вимога: відхилення можливе лише з вагомої та зрозумілої причини",
        "Абсолютна заборона за будь-яких обставин",
        "Повністю необов'язкова декоративна деталь",
        "Застаріла функція, яку вже видалено",
      ],
      optionsEn: [
        "Recommended requirement: valid reasons may exist to ignore it, but implications must be understood",
        "An absolute prohibition under all circumstances",
        "A purely decorative detail",
        "A deprecated feature already removed",
      ],
      correctIndex: 0,
      explanationUk: "RFC 2119 чітко розрізняє MUST (обов'язково), SHOULD (рекомендовано) і MAY (опційно).",
      explanationEn: "RFC 2119 strictly distinguishes MUST (mandatory), SHOULD (recommended), and MAY (optional).",
    },
  ],
  flexible: [
    {
      promptUk: "Яка ознака сигналізує, що варто негайно знизити швидкість читання на абзаці?",
      promptEn: "Which cue signals that you should immediately slow down on a paragraph?",
      options: [
        "Поява слів-обмежень («проте», «за винятком», «лише якщо»), формул або нових визначень",
        "Знайомий вступний приклад, який повторює попередній розділ",
        "Короткий список очевидних синонімів",
        "Порожній простір між розділами",
      ],
      optionsEn: [
        "Constraint pivots ('however', 'except', 'only if'), formulas, or new definitions",
        "A familiar introductory example repeating the previous section",
        "A short list of obvious synonyms",
        "Whitespace between sections",
      ],
      correctIndex: 0,
      explanationUk: "Слова-повороти та обмеження змінюють зміст твердження і потребують уважного читання.",
      explanationEn: "Pivot words and constraints flip meaning and require deliberate slow reading.",
    },
  ],
  recall: [
    {
      promptUk: "Який спосіб фіксації нотаток найкраще підтримує довготривале запам'ятовування?",
      promptEn: "Which note-taking approach best supports long-term retention?",
      options: [
        "Закрити текст і записати 3–5 ключових ідей та зв'язків своїми словами",
        "Дослівно переписати кожне речення абзацу",
        "Підкреслити маркером 90% сторінки без підсумку",
        "Не робити жодного пригадування після читання",
      ],
      optionsEn: [
        "Close the text and write 3–5 key ideas and links in your own words",
        "Copy every sentence verbatim",
        "Highlight 90% of the page without summarizing",
        "Skip any recall after finishing",
      ],
      correctIndex: 0,
      explanationUk: "Стисле пригадування своїми словами активує витягування з пам'яті, що сильніше за копіювання.",
      explanationEn: "Concise recall in your own words triggers retrieval practice, far stronger than copying.",
    },
  ],
};

const SR_MATCH_TEMPLATES = [
  {
    promptUk: "Зіставте режим читання з його головним завданням.",
    promptEn: "Match each reading mode to its primary goal.",
    pairs: [
      { left: "Скімінг (Skimming)", right: "Швидкий огляд структури й головної думки" },
      { left: "Сканування (Scanning)", right: "Пошук конкретного факту, дати чи ліміту" },
      { left: "Chunking", right: "Сприйняття блоками по 2–4 слова" },
      { left: "Повільне вивчення", right: "Розбір формул, обмежень і винятків" },
    ],
    pairsEn: [
      { left: "Skimming", right: "Rapid overview of structure and main point" },
      { left: "Scanning", right: "Finding a specific fact, date, or limit" },
      { left: "Chunking", right: "Grouping 2–4 words per fixation" },
      { left: "Deep study", right: "Analyzing formulas, constraints, and edge cases" },
    ],
    explanationUk: "Володіння різними режимами дозволяє підбирати оптимальну швидкість під кожну задачу.",
    explanationEn: "Mastering distinct reading modes lets you choose the right speed for every task.",
  },
  {
    promptUk: "Зіставте елемент аргументу або дослідження з тим, що він показує.",
    promptEn: "Match each argument or study element to what it shows.",
    pairs: [
      { left: "Теза (Claim)", right: "Головне твердження автора" },
      { left: "Огородження (Hedge)", right: "Межі впевненості (may, typically)" },
      { left: "Базова лінія (Baseline)", right: "Точка відліку для оцінки приросту" },
      { left: "Обмеження (Limits)", right: "Умови, де висновок може не працювати" },
    ],
    pairsEn: [
      { left: "Claim", right: "The author's main assertion" },
      { left: "Hedge", right: "Confidence boundary (may, typically)" },
      { left: "Baseline", right: "Reference point for evaluating gains" },
      { left: "Limits", right: "Conditions where the result may not hold" },
    ],
    explanationUk: "Структурний аналіз тексту дозволяє швидко відрізнити сильний доказ від гучного заголовка.",
    explanationEn: "Structural analysis lets you separate strong evidence from loud headlines.",
  },
  {
    promptUk: "Зіставте ключові слова RFC і техніки пригадування з їхнім значенням.",
    promptEn: "Match RFC keywords and recall techniques to their meanings.",
    pairs: [
      { left: "MUST", right: "Обов'язкова вимога специфікації" },
      { left: "SHOULD", right: "Рекомендація з обґрунтованими винятками" },
      { left: "MAY", right: "Повністю опційна можливість" },
      { left: "Teach-back", right: "Перевірка розуміння поясненням своїми словами" },
    ],
    pairsEn: [
      { left: "MUST", right: "Mandatory specification requirement" },
      { left: "SHOULD", right: "Recommendation with justified exceptions" },
      { left: "MAY", right: "Truly optional capability" },
      { left: "Teach-back", right: "Verifying understanding by explaining in your own words" },
    ],
    explanationUk: "Точне розуміння рівнів вимог і методів пригадування робить читання робочим інструментом.",
    explanationEn: "Precision on requirement levels and recall methods turns reading into a reliable tool.",
  },
];

const SR_EXTRA_COMPREHENSION: Record<
  SrFocus,
  {
    promptUk: string;
    promptEn: string;
    passage: string;
    passageEn: string;
    questions: { q: string; qEn: string; options: string[]; optionsEn: string[]; correctIndex: number }[];
    explanationUk: string;
    explanationEn: string;
  }
> = {
  rsvp_basics: {
    promptUk: "Прочитайте короткий фрагмент і перевірте точність розуміння.",
    promptEn: "Read the short passage and verify your comprehension.",
    passage:
      "Дослідження показують, що RSVP зменшує кількість сакад, але на дуже високих швидкостях (понад 450 слів/хв) без пауз між реченнями розуміння складних зв'язків падає. Тому тренування завжди поєднують темп і контроль змісту.",
    passageEn:
      "Studies show RSVP reduces saccades, but at very high speeds (above 450 WPM) without sentence pauses, comprehension of complex relations drops. Effective training therefore pairs pace with comprehension checks.",
    questions: [
      {
        q: "Що відбувається на швидкості понад 450 слів/хв без пауз між реченнями?",
        qEn: "What happens above 450 WPM without pauses between sentences?",
        options: [
          "Падає розуміння складних зв'язків",
          "Повністю зникає втома очей",
          "Точність автоматично зростає до 100%",
          "Сакади стають довшими",
        ],
        optionsEn: [
          "Comprehension of complex relations drops",
          "Eye fatigue disappears completely",
          "Accuracy automatically reaches 100%",
          "Saccades become longer",
        ],
        correctIndex: 0,
      },
    ],
    explanationUk: "Уривок прямо вказує на баланс між темпом RSVP і збереженням розуміння.",
    explanationEn: "The passage directly highlights balancing RSVP speed with comprehension.",
  },
  chunking_vision: {
    promptUk: "Прочитайте уривок смисловими блоками й дайте відповідь.",
    promptEn: "Read the passage in meaning chunks and answer.",
    passage:
      "Досвідчений читач робить 3–4 фіксації на рядок замість 8–10. Кожна фіксація охоплює знайомий зворот цілком, а периферійний зір підказує довжину наступного слова і межу речення.",
    passageEn:
      "An experienced reader makes 3–4 fixations per line instead of 8–10. Each fixation captures a familiar phrase as a unit, while peripheral vision previews the next word length and sentence boundary.",
    questions: [
      {
        q: "Скільки фіксацій на рядок робить досвідчений читач за текстом?",
        qEn: "How many fixations per line does an experienced reader make according to the text?",
        options: ["3–4 фіксації", "8–10 фіксацій", "1 фіксацію на абзац", "Понад 15 фіксацій"],
        optionsEn: ["3–4 fixations", "8–10 fixations", "1 fixation per paragraph", "Over 15 fixations"],
        correctIndex: 0,
      },
    ],
    explanationUk: "Скорочення фіксацій з 8–10 до 3–4 і є практичним ефектом chunking.",
    explanationEn: "Cutting fixations from 8–10 down to 3–4 is the practical payoff of chunking.",
  },
  skim_scan: {
    promptUk: "Визначте точний факт зі стислого повідомлення (сканування).",
    promptEn: "Extract the exact fact from the brief notice (scanning).",
    passage:
      "Планове обслуговування бази даних відбудеться 14 травня з 02:00 до 02:45 UTC. Операції читання залишаться доступними, а запис буде тимчасово призупинено максимум на 12 хвилин.",
    passageEn:
      "Scheduled database maintenance runs on May 14 from 02:00 to 02:45 UTC. Read operations remain available, while writes will be paused for at most 12 minutes.",
    questions: [
      {
        q: "Скільки максимум триватиме пауза для операцій запису?",
        qEn: "What is the maximum pause duration for write operations?",
        options: ["12 хвилин", "45 хвилин", "2 години", "Читання і запис вимкнуть на 45 хвилин"],
        optionsEn: ["12 minutes", "45 minutes", "2 hours", "Both reads and writes stop for 45 minutes"],
        correctIndex: 0,
      },
    ],
    explanationUk: "Сканування виділяє конкретне число (12 хвилин) і не плутає його із загальним вікном (45 хвилин).",
    explanationEn: "Scanning isolates the exact constraint (12 minutes) without confusing it with the 45-minute window.",
  },
  comprehension_meta: {
    promptUk: "Прочитайте текст і перевірте головну тезу.",
    promptEn: "Read the text and identify its core thesis.",
    passage:
      "Ілюзія компетентності виникає, коли текст здається знайомим при повторному погляді. Лише коротка перевірка без підглядання показує, чи справді ви можете відтворити ключову ідею.",
    passageEn:
      "The illusion of competence arises when text feels familiar on a second glance. Only a brief closed-book check reveals whether you can actually reproduce the key idea.",
    questions: [
      {
        q: "Що найнадійніше виявляє реальне розуміння тексту?",
        qEn: "What most reliably reveals real understanding of a text?",
        options: [
          "Коротка перевірка відтворення ідеї без підглядання",
          "Відчуття знайомості тексту при перегляді",
          "Кількість виділених маркером рядків",
          "Високий WPM на першому абзаці",
        ],
        optionsEn: [
          "A brief closed-book check reproducing the idea",
          "Feeling that the text looks familiar",
          "Number of highlighted lines",
          "High WPM on the first paragraph",
        ],
        correctIndex: 0,
      },
    ],
    explanationUk: "Самоперевірка без опори на текст знімає ілюзію знайомості.",
    explanationEn: "Closed-book self-testing breaks the illusion of familiarity.",
  },
  tiers_pace: {
    promptUk: "Оцініть вибір темпу читання за коротким кейсом.",
    promptEn: "Evaluate the reading pace choice in this short case.",
    passage:
      "Команда переглядала 40-сторінковий звіт: вступні графіки продивилися скімінгом на 340 WPM, а розділ із договірними штрафами прочитали уважно на 190 WPM. У підсумку знайшли дві критичні умови за 18 хвилин.",
    passageEn:
      "A team reviewed a 40-page report: they skimmed overview charts at 340 WPM and read the penalty clauses carefully at 190 WPM. As a result, they caught two critical terms in 18 minutes.",
    questions: [
      {
        q: "На якому темпі команда читала розділ із договірними штрафами?",
        qEn: "At what pace did the team read the penalty clauses section?",
        options: ["190 WPM", "340 WPM", "450 WPM", "Не читала взагалі"],
        optionsEn: ["190 WPM", "340 WPM", "450 WPM", "Skipped it entirely"],
        correctIndex: 0,
      },
    ],
    explanationUk: "Високий темп на огляді та низький темп на критичних умовах дають найкращий результат.",
    explanationEn: "Fast skimming on overviews plus slow precision on critical clauses yields the best outcome.",
  },
  tech_docs: {
    promptUk: "Виділіть обмеження з фрагмента API-документації.",
    promptEn: "Extract the constraint from the API documentation snippet.",
    passage:
      "Ендпоінт POST /v2/export приймає до 100 запитів за хвилину на один токен. Поле dateRange обов'язкове і не може перевищувати 31 день; інакше сервер повертає 400 Bad Request.",
    passageEn:
      "Endpoint POST /v2/export accepts up to 100 requests per minute per token. The dateRange field is required and cannot exceed 31 days; otherwise the server returns 400 Bad Request.",
    questions: [
      {
        q: "Яку відповідь поверне сервер, якщо передати dateRange на 45 днів?",
        qEn: "What response will the server return if dateRange spans 45 days?",
        options: ["400 Bad Request", "429 Too Many Requests", "200 OK з усіченими даними", "500 Internal Server Error"],
        optionsEn: ["400 Bad Request", "429 Too Many Requests", "200 OK with truncated data", "500 Internal Server Error"],
        correctIndex: 0,
      },
    ],
    explanationUk: "Порушення ліміту dateRange (>31 день) прямо описане як причина 400 Bad Request.",
    explanationEn: "Exceeding the 31-day dateRange limit is explicitly mapped to 400 Bad Request.",
  },
  argument: {
    promptUk: "Визначте обмеження в аргументі автора.",
    promptEn: "Identify the limitation in the author's argument.",
    passage:
      "Опитування показало, що 72% учасників курсу завершують більше уроків із нагадуваннями. Проте вибірка складалася лише з добровольців, які самі увімкнули сповіщення, тому ефект на всіх користувачах може бути нижчим.",
    passageEn:
      "A survey found that 72% of course participants finish more lessons with reminders. However, the sample consisted only of volunteers who opted into notifications, so the effect across all users may be lower.",
    questions: [
      {
        q: "Чому результат 72% не можна автоматично перенести на всіх користувачів?",
        qEn: "Why can the 72% result not be automatically generalized to all users?",
        options: [
          "Вибірка складалася лише з добровольців, які самі увімкнули сповіщення",
          "У курсі не було нагадувань",
          "Опитування тривало занадто довго",
          "Відсоток нижчий за 50%",
        ],
        optionsEn: [
          "The sample only included volunteers who opted into notifications",
          "The course had no reminders",
          "The survey ran too long",
          "The percentage was below 50%",
        ],
        correctIndex: 0,
      },
    ],
    explanationUk: "Слово «проте» вводить обмеження вибірки (selection bias), яке звужує висновок.",
    explanationEn: "The pivot 'however' introduces selection bias that narrows the conclusion.",
  },
  abstracts: {
    promptUk: "Оцініть коректність висновку за короткою анотацією.",
    promptEn: "Evaluate the conclusion from this short abstract.",
    passage:
      "У пілотному тесті (n=24) новий інтерфейс скоротив час заповнення форми з 50 с до 40 с. Автори зазначають, що всі учасники були досвідченими користувачами десктопної версії, а мобільні сценарії не тестувалися.",
    passageEn:
      "In a pilot test (n=24), the new UI cut form completion time from 50s to 40s. Authors note all participants were experienced desktop users and mobile scenarios were not tested.",
    questions: [
      {
        q: "Яке твердження коректно випливає з анотації?",
        qEn: "Which statement is accurately supported by the abstract?",
        options: [
          "На малій десктопній вибірці (n=24) час зменшився на 10 с, але мобільний ефект невідомий",
          "Інтерфейс гарантовано прискорить мобільних новачків удвічі",
          "Час заповнення зріс на 20%",
          "Тест охопив 2400 мобільних користувачів",
        ],
        optionsEn: [
          "On a small desktop sample (n=24) time dropped by 10s, while mobile impact is unknown",
          "The UI is guaranteed to double speed for mobile beginners",
          "Completion time increased by 20%",
          "The test covered 2,400 mobile users",
        ],
        correctIndex: 0,
      },
    ],
    explanationUk: "Точне читання анотації враховує n=24, базу (50 с → 40 с) і відсутність мобільного тестування.",
    explanationEn: "Accurate abstract reading accounts for n=24, baseline (50s → 40s), and untested mobile cases.",
  },
  operational: {
    promptUk: "Визначте точку зупинки (stop point) у фрагменті ранбука.",
    promptEn: "Identify the stop point in this runbook excerpt.",
    passage:
      "Перед перемиканням репліки перевірте відставання реплікації (replication lag). Якщо lag перевищує 5 секунд, ЗУПИНІТЬ процедуру і ескалуйте черговому DBA, щоб уникнути втрати транзакцій.",
    passageEn:
      "Before failing over the replica, check replication lag. If lag exceeds 5 seconds, STOP the procedure and escalate to the on-call DBA to avoid losing committed transactions.",
    questions: [
      {
        q: "Що потрібно зробити, якщо replication lag становить 8 секунд?",
        qEn: "What must you do if replication lag is 8 seconds?",
        options: [
          "Зупинити процедуру й ескалувати черговому DBA",
          "Негайно виконати перемикання репліки",
          "Перезапустити веб-сервер і повторити без перевірки",
          "Проігнорувати lag, якщо він менший за 60 секунд",
        ],
        optionsEn: [
          "Stop the procedure and escalate to the on-call DBA",
          "Execute the replica failover immediately",
          "Restart the web server and retry unchecked",
          "Ignore lag under 60 seconds",
        ],
        correctIndex: 0,
      },
    ],
    explanationUk: "Умова 8 с > 5 с активує точку зупинки ранбука.",
    explanationEn: "8s > 5s triggers the explicit runbook stop point.",
  },
  flexible: {
    promptUk: "Визначте правильне перемикання темпу для задачі.",
    promptEn: "Choose the right pace shift for this reading scenario.",
    passage:
      "Під час підготовки до релізу інженер швидко проглянув 10 сторінок опису фічі, щоб знайти розділ безпеки, а потім знизив темп удвічі, коли дійшов до таблиці прав доступу та винятків.",
    passageEn:
      "Before a release, an engineer skimmed 10 pages of feature overview to locate the security section, then cut reading speed in half upon reaching the access-control table and exceptions.",
    questions: [
      {
        q: "Чому інженер знизив темп на таблиці прав доступу?",
        qEn: "Why did the engineer cut speed on the access-control table?",
        options: [
          "Бо висока щільність правил і винятків вимагає високої точності розуміння",
          "Бо забув техніку скімінгу",
          "Бо таблиці завжди мають читатися швидше за текст",
          "Щоб штучно збільшити час читання",
        ],
        optionsEn: [
          "Because dense rules and exceptions require high comprehension precision",
          "Because they forgot how to skim",
          "Because tables should always be read faster than prose",
          "To artificially inflate reading time",
        ],
        correctIndex: 0,
      },
    ],
    explanationUk: "Зміна темпу під щільність і ризик розділу — суть гнучкого читання.",
    explanationEn: "Adapting speed to section density and risk is the essence of flexible reading.",
  },
  recall: {
    promptUk: "Перевірте принцип активного пригадування за уривком.",
    promptEn: "Verify the active-recall principle from this passage.",
    passage:
      "Дві групи читали однакову статтю 15 хвилин. Група А перечитала текст вдруге, а група Б витратила 5 хвилин на запис ключових тез із пам'яті. Через тиждень група Б відтворила на 35% більше фактів.",
    passageEn:
      "Two groups read the same article for 15 minutes. Group A reread the text a second time, while Group B spent 5 minutes writing key takeaways from memory. One week later, Group B recalled 35% more facts.",
    questions: [
      {
        q: "Яка дія забезпечила групі Б краще збереження через тиждень?",
        qEn: "Which action gave Group B stronger retention one week later?",
        options: [
          "Запис ключових тез із пам'яті без підглядання",
          "Додаткове пасивне перечитування",
          "Читання статті на вищому WPM",
          "Повна відмова від нотаток",
        ],
        optionsEn: [
          "Writing key takeaways from memory without peeking",
          "Extra passive rereading",
          "Reading the article at a higher WPM",
          "Avoiding all notes",
        ],
        correctIndex: 0,
      },
    ],
    explanationUk: "Активне витягування з пам'яті значно ефективніше за повторне пасивне читання.",
    explanationEn: "Active retrieval from memory significantly outperforms passive rereading.",
  },
};

const SR_EXPLAIN_LESSONS: Record<
  string,
  {
    promptUk: string;
    promptEn: string;
    keyIdeas: { labelUk: string; labelEn: string; anyOf: string[] }[];
    sampleAnswerUk: string;
    sampleAnswerEn: string;
    explanationUk: string;
    explanationEn: string;
  }
> = {
  "skimming": {
    promptUk: "Поясніть своїми словами різницю між скімінгом (skimming) і скануванням (scanning).",
    promptEn: "Explain in your own words the difference between skimming and scanning.",
    keyIdeas: [
      { labelUk: "Скімінг — загальний огляд", labelEn: "Skimming — big picture", anyOf: ["огляд", "загальн", "структур", "головн", "skim", "overview", "gist", "main"] },
      { labelUk: "Сканування — точковий факт", labelEn: "Scanning — specific fact", anyOf: ["факт", "конкрет", "дат", "числ", "пошук", "scan", "specific", "exact"] },
    ],
    sampleAnswerUk: "Скімінг використовують для швидкого огляду структури й головної думки тексту, а сканування — для пошуку конкретного факту, дати, числа чи терміна.",
    sampleAnswerEn: "Skimming captures the overall structure and main idea of a text, whereas scanning locates one specific fact, date, number, or term.",
    explanationUk: "Чітке розрізнення режимів допомагає не витрачати час на зайве читання.",
    explanationEn: "Distinguishing the two modes prevents wasting time on irrelevant passages.",
  },
  "capstone-reading": {
    promptUk: "Поясніть, чому швидкість читання (WPM) завжди потрібно оцінювати разом із точністю розуміння.",
    promptEn: "Explain why reading speed (WPM) must always be evaluated together with comprehension accuracy.",
    keyIdeas: [
      { labelUk: "Швидкість без розуміння не має сенсу", labelEn: "Speed without comprehension fails", anyOf: ["розум", "зміст", "comprehen", "meaning", "точн", "accura"] },
      { labelUk: "Ефективний темп / баланс", labelEn: "Effective pace / balance", anyOf: ["ефектив", "баланс", "effective", "balance", "wpm", "темп", "pace"] },
    ],
    sampleAnswerUk: "Високий WPM без розуміння означає лише швидкий рух очей; реальний результат вимірюється ефективним темпом, коли точність відповідей тримається на рівні ≥75–80%.",
    sampleAnswerEn: "High WPM without comprehension is just fast eye movement; real progress is effective pace with at least 75–80% comprehension accuracy.",
    explanationUk: "Ефективний WPM — головна метрика зрілого швидкочитання.",
    explanationEn: "Effective WPM is the true metric of mature speed reading.",
  },
  "rsvp-tier-380": {
    promptUk: "Опишіть, як правильно калібрувати темп, якщо на спринті 380 WPM розуміння впало нижче 70%.",
    promptEn: "Describe how to calibrate your pace when comprehension drops below 70% during a 380 WPM sprint.",
    keyIdeas: [
      { labelUk: "Знизити темп на проміжний рівень", labelEn: "Step down to an intermediate pace", anyOf: ["знизи", "повер", "сповіль", "slow", "step", "lower", "темп", "pace"] },
      { labelUk: "Закріпити ≥80% розуміння", labelEn: "Stabilize ≥80% comprehension", anyOf: ["розум", "точн", "comprehen", "accura", "80", "75", "стабіль"] },
    ],
    sampleAnswerUk: "Потрібно знизити темп до проміжного рівня (наприклад, 300–320 WPM), закріпити точність розуміння ≥80% і лише потім знову поступово підвищувати швидкість.",
    sampleAnswerEn: "Step down to an intermediate pace (such as 300–320 WPM), stabilize comprehension at 80%+, and only then raise speed again incrementally.",
    explanationUk: "Керований крок назад дає швидший довгостроковий прогрес, ніж гонитва за цифрами.",
    explanationEn: "A deliberate step back produces faster long-term gains than chasing raw numbers.",
  },
  "scanning-api-constraints": {
    promptUk: "Які маркери варто шукати насамперед під час читання API-документації, і чому вони критичні?",
    promptEn: "Which markers should you hunt for first in API documentation, and why are they critical?",
    keyIdeas: [
      { labelUk: "Ліміти, обов'язкові поля, винятки", labelEn: "Limits, required fields, exceptions", anyOf: ["ліміт", "обмеж", "умов", "помил", "limit", "required", "breaking", "constraint", "rate"] },
      { labelUk: "Запобігання збоям і відладці", labelEn: "Preventing failures and debugging", anyOf: ["збій", "помил", "відлад", "прод", "fail", "bug", "debug", "break"] },
    ],
    sampleAnswerUk: "Шукайте ліміти (rate limits), обов'язкові поля, одиниці виміру, коди помилок і breaking changes — пропуск одного обмеження призводить до збоїв інтеграції.",
    sampleAnswerEn: "Look for rate limits, required fields, units, error codes, and breaking changes—missing one constraint leads to integration failures.",
    explanationUk: "Фокус на обмеженнях перетворює читання документації на профілактику багів.",
    explanationEn: "Focusing on constraints turns reading docs into bug prevention.",
  },
  "sr-arg-review": {
    promptUk: "Поясніть, як відрізнити головну тезу від огороджень (hedges) і доказів в аналітичному абзаці.",
    promptEn: "Explain how to distinguish the main claim from hedges and evidence in an analytical paragraph.",
    keyIdeas: [
      { labelUk: "Теза vs докази", labelEn: "Claim vs evidence", anyOf: ["тез", "твердж", "доказ", "дан", "claim", "evidence", "data"] },
      { labelUk: "Роль огороджень (may/typically)", labelEn: "Role of hedges (may/typically)", anyOf: ["огородж", "обмеж", "впевн", "may", "suggest", "typically", "hedge", "bound"] },
    ],
    sampleAnswerUk: "Теза формулює головний висновок, докази наводять факти й дані на її підтримку, а огородження (may, suggest, typically) показують межі впевненості автора.",
    sampleAnswerEn: "The claim states the main conclusion, evidence supplies supporting facts or data, and hedges (may, suggest, typically) mark the author's confidence boundaries.",
    explanationUk: "Такий розбір допомагає не приймати обережні гіпотези за доведені факти.",
    explanationEn: "This breakdown prevents mistaking cautious hypotheses for proven facts.",
  },
  "sr-abs-review": {
    promptUk: "Чому не можна оцінювати наукову статтю лише за заголовком і відносним відсотком приросту?",
    promptEn: "Why can't you evaluate a research paper from its title and relative percentage gain alone?",
    keyIdeas: [
      { labelUk: "Базова лінія і розмір вибірки", labelEn: "Baseline and sample size", anyOf: ["баз", "вибірк", "числ", "baseline", "sample", "size", "n="] },
      { labelUk: "Метод і обмеження валідності", labelEn: "Method and validity limits", anyOf: ["метод", "обмеж", "валід", "method", "limit", "validity", "context"] },
    ],
    sampleAnswerUk: "Без базового значення (baseline), розміру вибірки, опису методу та обмежень відносний приріст може приховувати малий або непереносимий ефект.",
    sampleAnswerEn: "Without the baseline, sample size, method details, and limits, a relative percentage gain can hide a tiny or non-transferable effect.",
    explanationUk: "Критичне читання методу й бази захищає від гучних, але слабких висновків.",
    explanationEn: "Checking method and baseline protects against loud but weak conclusions.",
  },
  "sr-ops-review": {
    promptUk: "Поясніть різницю між MUST, SHOULD і MAY у специфікаціях RFC та навіщо шукати stop points у ранбуках.",
    promptEn: "Explain the difference between MUST, SHOULD, and MAY in RFCs and why stop points matter in runbooks.",
    keyIdeas: [
      { labelUk: "Рівні вимог MUST / SHOULD / MAY", labelEn: "MUST / SHOULD / MAY levels", anyOf: ["must", "should", "may", "обов'язк", "рекоменд", "опці", "mandatory"] },
      { labelUk: "Зупинка ранбука для безпеки", labelEn: "Runbook stop points for safety", anyOf: ["зупин", "stop", "безпек", "втрат", "помил", "safe", "rollback", "escalat"] },
    ],
    sampleAnswerUk: "MUST — обов'язкова вимога, SHOULD — рекомендація, MAY — опція; у ранбуках точки зупинки (stop points) запобігають небезпечним діям, коли передумови порушені.",
    sampleAnswerEn: "MUST is mandatory, SHOULD is recommended, and MAY is optional; runbook stop points prevent unsafe actions when preconditions fail.",
    explanationUk: "В операційній роботі чіткість вимог і точок зупинки рятує від інцидентів.",
    explanationEn: "In operations, clarity on requirements and stop points prevents outages.",
  },
  "sr-flex-review": {
    promptUk: "Коли під час читання документа варто свідомо сповільнитись, а коли — прискоритись?",
    promptEn: "When should you deliberately slow down while reading a document, and when should you speed up?",
    keyIdeas: [
      { labelUk: "Сповільнення на щільних/критичних місцях", labelEn: "Slowing on dense/critical parts", anyOf: ["сповіль", "повіль", "обмеж", "формул", "умов", "винят", "slow", "dense", "constraint"] },
      { labelUk: "Прискорення на знайомому огляді", labelEn: "Speeding up on familiar overview", anyOf: ["прискор", "швид", "знайом", "вступ", "огляд", "fast", "skim", "familiar", "overview"] },
    ],
    sampleAnswerUk: "Прискорюйтесь скімінгом на знайомому вступі й повторах, але сповільнюйтесь на нових термінах, формулах, словах-поворотах («проте», «за винятком») та обмеженнях.",
    sampleAnswerEn: "Speed up via skimming on familiar background and repetition, and slow down on new terms, formulas, pivot words ('however', 'except'), and constraints.",
    explanationUk: "Перемикання передач — найважливіша навичка реального професійного читання.",
    explanationEn: "Shifting gears is the most valuable skill in real-world professional reading.",
  },
  "sr-rec-review": {
    promptUk: "Поясніть, чому 30-секундне пригадування своїми словами ефективніше за повторне перечитування абзацу.",
    promptEn: "Explain why 30 seconds of recall in your own words beats passively rereading a paragraph.",
    keyIdeas: [
      { labelUk: "Активне витягування з пам'яті", labelEn: "Active memory retrieval", anyOf: ["пригад", "пам'ят", "актив", "своїм", "recall", "retriev", "memory", "own words"] },
      { labelUk: "Перевірка прогалин / руйнування ілюзії", labelEn: "Exposing gaps / breaking illusion", anyOf: ["ілюз", "прогалин", "перевір", "gap", "illusion", "check", "retain", "збереж"] },
    ],
    sampleAnswerUk: "Активне пригадування тренує витягування знань із пам'яті й одразу виявляє прогалини, тоді як перечитування часто створює лише ілюзію знайомості.",
    sampleAnswerEn: "Active recall practices memory retrieval and immediately exposes gaps, whereas rereading often creates only an illusion of familiarity.",
    explanationUk: "Стислий teach-back закріплює прочитане в довготривалій пам'яті.",
    explanationEn: "A brief teach-back locks reading into long-term memory.",
  },
};

function makeSrExam(
  slug: string,
  titleUk: string,
  titleEn: string,
  focus: SrFocus,
  difficulty: number,
  matchIdx: number,
): LessonContent {
  const c1 = SR_EXTRA_COMPREHENSION[focus];
  const fallbackFocus: SrFocus = focus === "foundations" as SrFocus ? "skim_scan" : focus === "recall" ? "flexible" : "comprehension_meta";
  const c2 = SR_EXTRA_COMPREHENSION[fallbackFocus === focus ? "skim_scan" : fallbackFocus];
  const mcq = SR_MCQS[focus][0]!;
  const mt = SR_MATCH_TEMPLATES[matchIdx % SR_MATCH_TEMPLATES.length]!;
  return {
    slug,
    titleUk,
    titleEn,
    baseXp: 35,
    difficulty,
    isExam: true,
    passThreshold: 0.7,
    exercises: [
      {
        id: slug + "-comp1",
        type: "comprehension",
        promptUk: c1.promptUk,
        promptEn: c1.promptEn,
        passage: c1.passage,
        passageEn: c1.passageEn,
        questions: c1.questions,
        explanationUk: c1.explanationUk,
        explanationEn: c1.explanationEn,
      },
      {
        id: slug + "-comp2",
        type: "comprehension",
        promptUk: c2.promptUk,
        promptEn: c2.promptEn,
        passage: c2.passage,
        passageEn: c2.passageEn,
        questions: c2.questions,
        explanationUk: c2.explanationUk,
        explanationEn: c2.explanationEn,
      },
      {
        id: slug + "-mcq",
        type: "mcq",
        promptUk: mcq.promptUk,
        promptEn: mcq.promptEn,
        options: mcq.options,
        optionsEn: mcq.optionsEn,
        correctIndex: mcq.correctIndex,
        explanationUk: mcq.explanationUk,
        explanationEn: mcq.explanationEn,
      },
      {
        id: slug + "-match",
        type: "match",
        promptUk: mt.promptUk,
        promptEn: mt.promptEn,
        pairs: mt.pairs,
        pairsEn: mt.pairsEn,
        explanationUk: mt.explanationUk,
        explanationEn: mt.explanationEn,
      },
    ],
  };
}

const NEW_SR_UNIT_EXAMS: Record<string, LessonContent> = {
  foundations: makeSrExam("sr-exam-foundations", "Контрольна: основи швидкочитання", "Unit exam: speed reading foundations", "rsvp_basics", 3, 0),
  "argument-structure": makeSrExam("sr-exam-argument", "Контрольна: структура аргументу", "Unit exam: argument structure", "argument", 3, 1),
  "research-abstracts": makeSrExam("sr-exam-abstracts", "Контрольна: анотації та методи", "Unit exam: research abstracts", "abstracts", 3, 1),
  "operational-text": makeSrExam("sr-exam-operational", "Контрольна: операційні тексти", "Unit exam: operational texts", "operational", 4, 2),
  "flexible-speed": makeSrExam("sr-exam-flexible", "Контрольна: гнучка швидкість", "Unit exam: flexible speed", "flexible", 3, 0),
  "recall-notes": makeSrExam("sr-exam-recall", "Контрольна: пригадування й нотатки", "Unit exam: recall and notes", "recall", 3, 2),
};

function enrichSrExam(unitSlug: string, lesson: LessonContent): LessonContent {
  const focus = detectSrFocus(unitSlug, lesson);
  const existing: Exercise[] = lesson.exercises.map((ex) => ({
    ...ex,
    explanationUk:
      ex.explanationUk ??
      "Контрольне завдання перевіряє поєднання темпу й точного виділення ключових фактів.",
    explanationEn:
      ex.explanationEn ??
      "This checkpoint task tests combining reading pace with accurate extraction of key facts.",
  }));
  const countAssessments = () =>
    existing.filter((e) => e.type !== "concept" && e.type !== "rsvp" && e.type !== "video").length;

  const extra: Exercise[] = [];
  const c1 = SR_EXTRA_COMPREHENSION[focus];
  const mcq = SR_MCQS[focus][0]!;
  const mt = SR_MATCH_TEMPLATES[unitSlug === "technical-docs-comprehension" ? 2 : 0]!;

  if (countAssessments() + extra.length < 4) {
    extra.push({
      id: lesson.slug + "-comp-extra",
      type: "comprehension",
      promptUk: c1.promptUk,
      promptEn: c1.promptEn,
      passage: c1.passage,
      passageEn: c1.passageEn,
      questions: c1.questions,
      explanationUk: c1.explanationUk,
      explanationEn: c1.explanationEn,
    });
  }
  if (countAssessments() + extra.length < 4) {
    extra.push({
      id: lesson.slug + "-mcq-extra",
      type: "mcq",
      promptUk: mcq.promptUk,
      promptEn: mcq.promptEn,
      options: mcq.options,
      optionsEn: mcq.optionsEn,
      correctIndex: mcq.correctIndex,
      explanationUk: mcq.explanationUk,
      explanationEn: mcq.explanationEn,
    });
  }
  if (countAssessments() + extra.length < 4) {
    extra.push({
      id: lesson.slug + "-match-extra",
      type: "match",
      promptUk: mt.promptUk,
      promptEn: mt.promptEn,
      pairs: mt.pairs,
      pairsEn: mt.pairsEn,
      explanationUk: mt.explanationUk,
      explanationEn: mt.explanationEn,
    });
  }
  return { ...lesson, exercises: [...existing, ...extra] };
}

function enrichSrLesson(unitSlug: string, lesson: LessonContent, idx: number): LessonContent {
  const focus = detectSrFocus(unitSlug, lesson);
  const conceptSpec = SR_CONCEPTS[focus];

  const baseExercises: Exercise[] = lesson.exercises.map((ex) => {
    if (ex.explanationUk && ex.explanationEn) return ex;
    if (ex.type === "rsvp") {
      return {
        ...ex,
        explanationUk:
          "RSVP-блок тренує утримання погляду в одній точці на заданому темпі. " + conceptSpec.explanationUk,
        explanationEn:
          "This RSVP drill trains steady single-point focus at the target pace. " + conceptSpec.explanationEn,
      };
    }
    return {
      ...ex,
      explanationUk:
        "Урок «" + lesson.titleUk + "»: перевіряйте головну думку й точні обмеження тексту. " + conceptSpec.explanationUk,
      explanationEn:
        'Lesson "' + (lesson.titleEn ?? lesson.titleUk) + '": verify the main point and exact constraints. ' + conceptSpec.explanationEn,
    };
  });

  const exercises: Exercise[] = [];
  if (!baseExercises.some((e) => e.type === "concept")) {
    exercises.push({
      id: lesson.slug + "-concept",
      type: "concept",
      promptUk: conceptSpec.promptUk + " — " + lesson.titleUk,
      promptEn: conceptSpec.promptEn + " — " + (lesson.titleEn ?? lesson.titleUk),
      bodyUk: conceptSpec.bodyUk,
      bodyEn: conceptSpec.bodyEn,
      keyPointsUk: conceptSpec.keyPointsUk,
      keyPointsEn: conceptSpec.keyPointsEn,
      explanationUk: conceptSpec.explanationUk,
      explanationEn: conceptSpec.explanationEn,
    });
  }
  exercises.push(...baseExercises);

  const countAssessments = () =>
    exercises.filter((e) => e.type !== "concept" && e.type !== "rsvp" && e.type !== "video").length;

  // 1. Add explain task if designated milestone lesson
  const explainSpec = SR_EXPLAIN_LESSONS[lesson.slug];
  if (explainSpec && countAssessments() < 3) {
    exercises.push({
      id: lesson.slug + "-explain",
      type: "explain",
      promptUk: explainSpec.promptUk,
      promptEn: explainSpec.promptEn,
      keyIdeas: explainSpec.keyIdeas,
      minWords: 8,
      passRatio: 0.5,
      sampleAnswerUk: explainSpec.sampleAnswerUk,
      sampleAnswerEn: explainSpec.sampleAnswerEn,
      explanationUk: explainSpec.explanationUk,
      explanationEn: explainSpec.explanationEn,
    });
  }

  // 2. Ensure at least one comprehension exercise if still < 3 assessments
  if (countAssessments() < 3 && !exercises.some((e) => e.type === "comprehension")) {
    const c = SR_EXTRA_COMPREHENSION[focus];
    exercises.push({
      id: lesson.slug + "-comp-check",
      type: "comprehension",
      promptUk: c.promptUk,
      promptEn: c.promptEn,
      passage: c.passage,
      passageEn: c.passageEn,
      questions: c.questions,
      explanationUk: c.explanationUk,
      explanationEn: c.explanationEn,
    });
  }

  // 3. Add technique MCQ if still < 3 assessments and no MCQ yet
  if (countAssessments() < 3 && !exercises.some((e) => e.type === "mcq")) {
    const mcq = SR_MCQS[focus][0]!;
    exercises.push({
      id: lesson.slug + "-strategy-mcq",
      type: "mcq",
      promptUk: mcq.promptUk,
      promptEn: mcq.promptEn,
      options: mcq.options,
      optionsEn: mcq.optionsEn,
      correctIndex: mcq.correctIndex,
      explanationUk: mcq.explanationUk,
      explanationEn: mcq.explanationEn,
    });
  }

  // 4. Add match exercise if still < 3 assessments
  if (countAssessments() < 3) {
    const mt = SR_MATCH_TEMPLATES[idx % SR_MATCH_TEMPLATES.length]!;
    exercises.push({
      id: lesson.slug + "-strategy-match",
      type: "match",
      promptUk: mt.promptUk,
      promptEn: mt.promptEn,
      pairs: mt.pairs,
      pairsEn: mt.pairsEn,
      explanationUk: mt.explanationUk,
      explanationEn: mt.explanationEn,
    });
  }

  // 5. Fallback extra comprehension if still < 3 assessments
  if (countAssessments() < 3) {
    const c = SR_EXTRA_COMPREHENSION[focus];
    exercises.push({
      id: lesson.slug + "-comp-extra",
      type: "comprehension",
      promptUk: c.promptUk,
      promptEn: c.promptEn,
      passage: c.passage,
      passageEn: c.passageEn,
      questions: c.questions,
      explanationUk: c.explanationUk,
      explanationEn: c.explanationEn,
    });
  }

  return { ...lesson, exercises };
}

export function expandSpeedReadingDepth(course: CourseContent): CourseContent {
  const units: UnitContent[] = course.units.map((unit) => {
    const lessons = unit.lessons.map((lesson, idx) =>
      lesson.isExam ? enrichSrExam(unit.slug, lesson) : enrichSrLesson(unit.slug, lesson, idx),
    );
    const hasExam = lessons.some((l) => l.isExam);
    const newExam = !hasExam ? NEW_SR_UNIT_EXAMS[unit.slug] : undefined;
    return {
      ...unit,
      lessons: newExam ? [...lessons, newExam] : lessons,
    };
  });
  return { ...course, units };
}
