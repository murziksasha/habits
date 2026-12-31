import type { CourseContent, Exercise, LessonContent, UnitContent } from "../types.js";

type TypingFocus =
  | "en_home"
  | "uk_home"
  | "en_rows"
  | "rhythm_speed"
  | "words_prose_en"
  | "words_prose_uk"
  | "punctuation_en"
  | "punctuation_uk"
  | "numbers_symbols"
  | "code_syntax"
  | "cli_docs"
  | "uk_pro"
  | "en_eng";

function detectFocus(unitSlug: string, lesson: LessonContent): TypingFocus {
  const s = lesson.slug;
  if (unitSlug === "uk-prose-professional") return "uk_pro";
  if (unitSlug === "en-prose-engineering") return "en_eng";
  if (unitSlug === "code-drills") {
    if (/git|markdown|terminal|json/.test(s)) return "cli_docs";
    return "code_syntax";
  }
  if (unitSlug === "developer-code-docs-drills") {
    return /cli|url/.test(s) ? "cli_docs" : "code_syntax";
  }
  if (/uk-home/.test(s)) return "uk_home";
  if (/en-home-1|en-home-2/.test(s)) return "en_home";
  if (/top-1|bottom-1/.test(s)) return "en_rows";
  if (/rhythm|en-home-3|speed|sprint|warmup|challenge|accuracy/.test(s)) return "rhythm_speed";
  if (/uk-punct|uk-quotes|uk-punctuation/.test(s)) return "punctuation_uk";
  if (/en-punct|en-quotes|en-punctuation/.test(s)) return "punctuation_en";
  if (/numbers|code-ish|symbols|combo|brackets/.test(s)) return "numbers_symbols";
  if (/uk-/.test(s) || /-uk/.test(s)) return "words_prose_uk";
  return "words_prose_en";
}

type ConceptSpec = {
  promptUk: string;
  promptEn: string;
  bodyUk: string;
  bodyEn: string;
  keyPointsUk: string[];
  keyPointsEn: string[];
  explanationUk: string;
  explanationEn: string;
};

const CONCEPT_BY_FOCUS: Record<TypingFocus, ConceptSpec> = {
  en_home: {
    promptUk: "Постановка пальців на домашньому ряді (EN)",
    promptEn: "Home-row finger placement (EN)",
    bodyUk:
      "Вказівні пальці спираються на тактильні виступи F і J, а решта пальців лежать на A-S-D і K-L-;. Великі пальці вільно нависають над пробілом, зап'ястя рівні без залому.",
    bodyEn:
      "Rest your index fingers on the tactile bumps on F and J, with remaining fingers on A-S-D and K-L-;. Hover thumbs above the spacebar and keep wrists neutral and relaxed.",
    keyPointsUk: [
      "Знаходьте F і J на дотик без погляду на клавіатуру",
      "Повертайте кожен палець на базову клавішу після натискання",
      "Натискайте легко, не «вбивайте» клавіші до упору",
    ],
    keyPointsEn: [
      "Locate F and J by touch without looking down",
      "Return every finger to its anchor key after each stroke",
      "Use light keystrokes instead of bottoming out hard",
    ],
    explanationUk: "Стабільна опора на домашній ряд формує м'язову пам'ять для всіх інших рядів.",
    explanationEn: "A steady home-row anchor builds muscle memory for every other row.",
  },
  uk_home: {
    promptUk: "Постановка пальців на українському домашньому ряді",
    promptEn: "Ukrainian home-row finger placement",
    bodyUk:
      "В українській розкладці ліва рука займає Ф-І-В-А (вказівний на А з виступом), права — П-Р-О-Л (вказівний на О з виступом). Очі залишаються на екрані, а не на клавішах.",
    bodyEn:
      "In the Ukrainian layout, the left hand covers Ф-І-В-А (index on А's bump) and the right covers П-Р-О-Л (index on О's bump). Keep eyes on the screen rather than the keys.",
    keyPointsUk: [
      "Ліва рука: Ф (мізинець), І (безіменний), В (середній), А (вказівний)",
      "Права рука: О (вказівний), Л (середній), Д (безіменний), Ж (мізинець), П і Р — вказівними до центру",
      "Не підглядайте на наклейки: довіряйте тактильним міткам",
    ],
    keyPointsEn: [
      "Left hand: Ф (pinky), І (ring), В (middle), А (index)",
      "Right hand: О (index), Л (middle), Д (ring), Ж (pinky); index fingers reach inward for П and Р",
      "Avoid glancing at keycap legends; trust the tactile bumps",
    ],
    explanationUk: "Чіткі зони пальців у кирилиці знімають плутанину між EN і UK розкладками.",
    explanationEn: "Clear Cyrillic finger zones prevent interference between EN and UK layouts.",
  },
  en_rows: {
    promptUk: "Переходи на верхній і нижній ряди",
    promptEn: "Reaching top and bottom rows",
    bodyUk:
      "До верхнього ряду (QWER / UIOP) і нижнього (ZXCV / BNM) рухається лише потрібний палець, а долоня не «пливе» вбік. Після удару палець одразу повертається на домашній ряд.",
    bodyEn:
      "Only the target finger stretches to the top row (QWER / UIOP) or curls to the bottom row (ZXCV / BNM) while the palm stays centered. Snap back to home row immediately.",
    keyPointsUk: [
      "Мінімальна амплітуда руху — швидший і точніший набір",
      "Не піднімайте решту пальців, коли тягнетесь одним",
      "Контролюйте B (лівий вказівний) і N (правий вказівний)",
    ],
    keyPointsEn: [
      "Smaller finger travel produces faster and cleaner strokes",
      "Keep idle fingers resting near home row during reaches",
      "Keep B on the left index and N on the right index",
    ],
    explanationUk: "Короткий шлях від домашнього ряду й назад усуває зайві зміщення руки.",
    explanationEn: "Short out-and-back reaches eliminate hand drift.",
  },
  rhythm_speed: {
    promptUk: "Ритм і правило «спочатку точність»",
    promptEn: "Rhythm and the accuracy-first rule",
    bodyUk:
      "Швидкість — це наслідок рівного ритму та точності понад 97%. Рвані ривки провокують помилки, а кожен Backspace забирає час на 3–4 символи.",
    bodyEn:
      "Speed is a byproduct of even cadence and 97%+ accuracy. Jerky bursts trigger errors, and every Backspace costs the time of 3–4 characters.",
    keyPointsUk: [
      "Тримайте рівні інтервали між натисканнями, як під метроном",
      "При серії помилок знизьте темп на 10–15% до стабілізації",
      "Читайте текст на 1–2 слова вперед від курсора",
    ],
    keyPointsEn: [
      "Keep even spacing between keystrokes like a metronome",
      "After a cluster of errors, drop pace by 10–15% to stabilize",
      "Read 1–2 words ahead of the cursor",
    ],
    explanationUk: "Рівний ритм з мінімумом виправлень дає вищий чистий WPM, ніж хаотичні ривки.",
    explanationEn: "Steady cadence with minimal corrections yields higher net WPM than frantic bursts.",
  },
  words_prose_en: {
    promptUk: "Друк частих слів і біграм (EN)",
    promptEn: "Typing common words and bigrams (EN)",
    bodyUk:
      "Часті англійські слова (the, and, for, with) варто набирати як цілісні моторні зв'язки, не розбиваючи в голові на окремі літери. Плавно чергуйте руки.",
    bodyEn:
      "Common English words (the, and, for, with) should fire as fluid motor chunks rather than isolated letters. Let alternating hands carry the cadence.",
    keyPointsUk: [
      "Сприймайте часті біграми (th, he, in, er) як один плавний рух",
      "Не зупиняйтесь перед пробілом — він частина ритму слова",
      "Зберігайте розслаблені плечі під час довгих речень",
    ],
    keyPointsEn: [
      "Treat common bigrams (th, he, in, er) as one smooth motion",
      "Do not pause before the spacebar—it is part of the word rhythm",
      "Keep shoulders relaxed throughout full sentences",
    ],
    explanationUk: "Об'єднання частих літер у моторні зв'язки піднімає швидкість без втрати точності.",
    explanationEn: "Chunking frequent letter pairs lifts speed without sacrificing accuracy.",
  },
  words_prose_uk: {
    promptUk: "Плавний набір українських слів і речень",
    promptEn: "Fluid typing of Ukrainian words and sentences",
    bodyUk:
      "Українські тексти мають довші слова й часті переходи між рядами (і, ї, є, ь, апостроф). Стабільний темп і раннє читання наступного складу запобігають збоям.",
    bodyEn:
      "Ukrainian prose features longer words and frequent cross-row transitions (і, ї, є, ь, apostrophe). Steady cadence and looking one syllable ahead prevent stumbles.",
    keyPointsUk: [
      "Тримайте пальці близько до ФІВА-ПРОЛ навіть на довгих словах",
      "Працюйте над чистотою перемикання великих літер протилежним Shift",
      "Не прискорюйтесь на знайомих префіксах ціною помилки на закінченні",
    ],
    keyPointsEn: [
      "Stay close to ФІВА-ПРОЛ even through long inflected words",
      "Use the opposite-hand Shift cleanly for capitalized words",
      "Avoid rushing prefixes only to mistype word endings",
    ],
    explanationUk: "Рівномірний розподіл уваги на все слово зменшує помилки в закінченнях.",
    explanationEn: "Even attention across the whole word cuts errors on word endings.",
  },
  punctuation_en: {
    promptUk: "Пунктуація та правило протилежного Shift (EN)",
    promptEn: "Punctuation and the opposite-hand Shift rule (EN)",
    bodyUk:
      "Для великих літер і знаків пунктуації натискайте Shift мізинцем протилежної руки: якщо символ справа (?, \", :), тримайте лівий Shift, і навпаки.",
    bodyEn:
      "For capitals and shifted punctuation, hold Shift with the opposite-hand pinky: if the character is on the right (?, \", :), hold Left Shift, and vice versa.",
    keyPointsUk: [
      "Протилежний Shift запобігає скручуванню кисті",
      "Крапка й кома належать безіменному та середньому пальцям правої руки",
      "Не робіть паузу перед лапками й тире — відпрацюйте їх як звичайні клавіші",
    ],
    keyPointsEn: [
      "Opposite-hand Shift prevents awkward wrist twisting",
      "Comma and period belong to right middle and ring fingers",
      "Practice quotes and dashes at the same tempo as letters",
    ],
    explanationUk: "Протилежний Shift зберігає швидкість і ергономіку на пунктуації.",
    explanationEn: "Opposite-hand Shift preserves both speed and ergonomics on punctuation.",
  },
  punctuation_uk: {
    promptUk: "Українська пунктуація: тире, апостроф, лапки",
    promptEn: "Ukrainian punctuation: dash, apostrophe, quotes",
    bodyUk:
      "В українському наборі типова точка сповільнення — апостроф, тире, кома та крапка (через Shift у класичній розкладці). Відпрацювання цих переходів усуває провали темпу.",
    bodyEn:
      "In Ukrainian typing, apostrophes, dashes, commas, and periods often cause tempo drops. Drilling these transitions removes hesitation spikes.",
    keyPointsUk: [
      "Запам'ятайте точну позицію коми й крапки у вашій UK-розкладці",
      "Натискайте Shift протилежною рукою, щоб не збивати праву кисть",
      "Зберігайте пробіли навколо тире й відсутність пробілу перед комою",
    ],
    keyPointsEn: [
      "Memorize exact comma and period locations in your UK layout",
      "Use opposite-hand Shift so the right hand stays aligned",
      "Keep proper spacing around dashes and no space before commas",
    ],
    explanationUk: "Впевнена пунктуація перетворює набір тексту на безперервний потік.",
    explanationEn: "Confident punctuation turns text entry into an uninterrupted flow.",
  },
  numbers_symbols: {
    promptUk: "Цифровий ряд і спецсимволи",
    promptEn: "Number row and special symbols",
    bodyUk:
      "Цифровий ряд вимагає довшого витягування пальця, тому точність важливіша за ривок. Після кожної цифри чи символу (#, $, %, @, ()) обов'язково повертайтесь на домашній ряд.",
    bodyEn:
      "The number row requires a longer reach, so precision beats rushing. After every digit or symbol (#, $, %, @, ()), immediately anchor back on the home row.",
    keyPointsUk: [
      "Ліва рука: 1–5; права рука: 6–0 (з урахуванням зручного розподілу 5/6)",
      "Символи над цифрами вводьте лише з протилежним Shift",
      "Не губіть орієнтир F/J після серії цифр",
    ],
    keyPointsEn: [
      "Left hand covers 1–5; right hand covers 6–0",
      "Always pair shifted number-row symbols with the opposite Shift",
      "Re-anchor on F/J after any burst of digits",
    ],
    explanationUk: "Миттєве повернення на F/J після цифр не дає руці зсунутися на сусідні клавіші.",
    explanationEn: "Immediate F/J re-anchoring prevents the hand from drifting onto adjacent keys.",
  },
  code_syntax: {
    promptUk: "Ергономіка дужок і операторів у коді",
    promptEn: "Ergonomics of brackets and operators in code",
    bodyUk:
      "У коді найбільше навантаження падає на правий мізинець ({} [] () ; : =>). Тримайте праву кисть розслабленою, використовуйте лівий Shift і друкуйте пари символів ритмічно.",
    bodyEn:
      "Code puts heavy load on the right pinky ({} [] () ; : =>). Keep the right wrist relaxed, pair with Left Shift, and type delimiter pairs rhythmically.",
    keyPointsUk: [
      "Лівий Shift + правий мізинець для {}, :, +, _, ?",
      "Не напружуйте мізинець — повертайте його на ; після кожного символу",
      "Стрілки => та -> набирайте без мікропаузи між двома знаками",
    ],
    keyPointsEn: [
      "Use Left Shift with the right pinky for {}, :, +, _, ?",
      "Relax the pinky and return it to ; after every delimiter",
      "Type => and -> as one connected two-keystroke motion",
    ],
    explanationUk: "Розвантаження правого мізинця лівим Shift знижує втому й помилки в синтаксисі.",
    explanationEn: "Offloading Shift to the left hand cuts right-pinky fatigue and syntax typos.",
  },
  cli_docs: {
    promptUk: "Точність у CLI-командах, URL і Markdown",
    promptEn: "Accuracy in CLI commands, URLs, and Markdown",
    bodyUk:
      "У терміналі, JSON, Git і Markdown одна зайва риска, пробіл чи лапка ламає команду. Пріоритет — 99% точність на дефісах (--flag), слешах (/), пайпах (|) та лапках.",
    bodyEn:
      "In terminal commands, JSON, Git, and Markdown, a single stray dash, space, or quote breaks execution. Prioritize 99% accuracy on flags (--flag), slashes (/), pipes (|), and quotes.",
    keyPointsUk: [
      "Подвійний дефіс (--) і підкреслення (_) потребують контрольованого дотягування",
      "Перевіряйте парність лапок і дужок у JSON та CLI-аргументах",
      "Рівний помірний темп у CLI швидший за повторний запуск зламаної команди",
    ],
    keyPointsEn: [
      "Control reaches for double dashes (--) and underscores (_)",
      "Verify balanced quotes and brackets in JSON and CLI arguments",
      "A steady moderate tempo in CLI beats re-running a mistyped command",
    ],
    explanationUk: "Один хибний символ у CLI чи JSON коштує дорожче, ніж секунда спокійного набору.",
    explanationEn: "One mistyped character in CLI or JSON costs far more than a second of calm typing.",
  },
  uk_pro: {
    promptUk: "Витривалість у діловій українській прозі",
    promptEn: "Stamina in professional Ukrainian prose",
    bodyUk:
      "Листи, нотатки зустрічей, баг-репорти й коментарі до коду поєднують українські речення з термінами, цифрами та знаками. Тримайте стабільне дихання і рівну швидкість до кінця абзацу.",
    bodyEn:
      "Emails, meeting notes, bug reports, and code-review comments blend Ukrainian sentences with terms, numbers, and punctuation. Keep steady breathing and even pace through the whole paragraph.",
    keyPointsUk: [
      "Не втрачайте поставу й темп у другій половині абзацу",
      "Поєднуйте українську пунктуацію (тире, лапки, двокрапка) без пауз",
      "Після помилки завершуйте слово чисто, не зриваючи ритм",
    ],
    keyPointsEn: [
      "Maintain posture and tempo through the second half of the paragraph",
      "Blend Ukrainian punctuation (dashes, quotes, colons) without pauses",
      "After an error, recover cleanly without breaking cadence",
    ],
    explanationUk: "Стабільна точність на цілих абзацах — ключ до швидкого ділового листування.",
    explanationEn: "Sustained accuracy across full paragraphs is the key to fast professional writing.",
  },
  en_eng: {
    promptUk: "Точність в інженерній англійській прозі",
    promptEn: "Accuracy in English engineering prose",
    bodyUk:
      "PR-описи, RFC, таймлайни інцидентів і README містять часові мітки, команди, назви файлів і чіткі речення. Працюйте на чистий WPM без повторного редагування.",
    bodyEn:
      "PR descriptions, RFCs, incident timelines, and READMEs mix timestamps, commands, filenames, and crisp prose. Optimize for clean net WPM without constant backtracking.",
    keyPointsUk: [
      "Плавний перехід між англійськими словами та технічними токенами (v2.4, 14:02, .env)",
      "Тримайте погляд попереду курсора на 1–2 слова",
      "Цільова точність на довгій дистанції — щонайменше 97%",
    ],
    keyPointsEn: [
      "Transition smoothly between English prose and technical tokens (v2.4, 14:02, .env)",
      "Keep eyes 1–2 words ahead of the cursor",
      "Aim for at least 97% accuracy over sustained passages",
    ],
    explanationUk: "Чистий набір інженерної прози економить час на рев'ю та документації.",
    explanationEn: "Clean engineering prose typing saves time on reviews and documentation.",
  },
};

type McqTemplate = {
  promptUk: string;
  promptEn: string;
  options: string[];
  optionsEn: string[];
  correctIndex: number;
  explanationUk: string;
  explanationEn: string;
};

const MCQ_BY_FOCUS: Record<TypingFocus, McqTemplate[]> = {
  en_home: [
    {
      promptUk: "На яких клавішах в англійській розкладці розташовані тактильні виступи для вказівних пальців?",
      promptEn: "Which two keys carry the tactile bumps for your index fingers on an English keyboard?",
      options: ["F і J", "D і K", "G і H", "A і ;"],
      optionsEn: ["F and J", "D and K", "G and H", "A and ;"],
      correctIndex: 0,
      explanationUk: "Виступи на F і J дозволяють знайти домашній ряд наосліп, не переводячи погляд на клавіатуру.",
      explanationEn: "The bumps on F and J let you locate the home row by touch without looking down.",
    },
    {
      promptUk: "Що має робити палець одразу після натискання клавіші поза домашнім рядом?",
      promptEn: "What should a finger do immediately after pressing a key outside the home row?",
      options: [
        "Повернутися на свою базову клавішу домашнього ряду",
        "Залишитися над натиснутою клавішею до кінця слова",
        "Перемістити всю кисть слідом за пальцем",
        "Піднятися високо над клавіатурою",
      ],
      optionsEn: [
        "Return to its home-row anchor key",
        "Hover over the pressed key until the word ends",
        "Shift the entire palm to follow the finger",
        "Lift high above the keyboard",
      ],
      correctIndex: 0,
      explanationUk: "Повернення на базову позицію зберігає просторову орієнтацію всіх десяти пальців.",
      explanationEn: "Returning to the anchor preserves spatial orientation for all ten fingers.",
    },
  ],
  uk_home: [
    {
      promptUk: "На яких літерах української розкладки лежать вказівні пальці в базовій позиції?",
      promptEn: "Which Ukrainian home-row letters hold your index fingers in the base position?",
      options: ["А і О", "В і Л", "Ф і Ж", "П і Р"],
      optionsEn: ["А and О", "В and Л", "Ф and Ж", "П and Р"],
      correctIndex: 0,
      explanationUk: "Літери А та О збігаються з фізичними клавішами F і J, на яких є тактильні виступи.",
      explanationEn: "А and О sit on the physical F and J keys that carry the tactile bumps.",
    },
    {
      promptUk: "Яка головна помилка під час переходу на сліпий друк українською?",
      promptEn: "What is the most common mistake when learning touch typing in Ukrainian?",
      options: [
        "Постійно підглядати на кириличні наклейки замість довіряти зонам пальців",
        "Тримати великі пальці біля пробілу",
        "Повертати пальці на ФІВА-ПРОЛ",
        "Починати з повільного темпу і високої точності",
      ],
      optionsEn: [
        "Constantly glancing at Cyrillic keycap labels instead of trusting finger zones",
        "Resting thumbs near the spacebar",
        "Returning fingers to ФІВА-ПРОЛ",
        "Starting slow with high accuracy",
      ],
      correctIndex: 0,
      explanationUk: "Погляд на клавіатуру руйнує формування м'язової пам'яті й гальмує прогрес.",
      explanationEn: "Looking down breaks muscle-memory formation and stalls progress.",
    },
  ],
  en_rows: [
    {
      promptUk: "Як правильно натискати клавіші верхнього ряду (Q, W, E, R / U, I, O, P)?",
      promptEn: "How should you reach top-row keys (Q, W, E, R / U, I, O, P)?",
      options: [
        "Витягнути лише відповідний палець і одразу повернути його на домашній ряд",
        "Пересунути обидві долоні на верхній ряд на весь абзац",
        "Натискати всі клавіші верхнього ряду вказівними пальцями",
        "Опустити зап'ястя на край столу для важеля",
      ],
      optionsEn: [
        "Extend only the assigned finger and return it to home row immediately",
        "Move both palms up to the top row for the whole paragraph",
        "Hit all top-row keys with index fingers only",
        "Press wrists hard onto the desk edge for leverage",
      ],
      correctIndex: 0,
      explanationUk: "Ізольований рух одного пальця зберігає орієнтацію кисті та мінімізує промахи.",
      explanationEn: "Isolating one finger keeps hand orientation intact and minimizes misses.",
    },
    {
      promptUk: "Який палець у класичному сліпому друці відповідає за клавіші C і M?",
      promptEn: "Which fingers handle C and M in standard touch typing?",
      options: [
        "Лівий середній (C) і правий вказівний (M)",
        "Лівий мізинець (C) і правий мізинець (M)",
        "Обидва великі пальці",
        "Тільки правий вказівний для обох клавіш",
      ],
      optionsEn: [
        "Left middle (C) and right index (M)",
        "Left pinky (C) and right pinky (M)",
        "Both thumbs",
        "Right index for both keys",
      ],
      correctIndex: 0,
      explanationUk: "C лежить під D (лівий середній), а M — під J (правий вказівний).",
      explanationEn: "C sits below D (left middle), and M sits below J (right index).",
    },
  ],
  rhythm_speed: [
    {
      promptUk: "Яка стратегія найшвидше піднімає чистий WPM (net WPM)?",
      promptEn: "Which strategy raises net WPM the fastest?",
      options: [
        "Тримати точність ≥97% і рівний ритм, поступово збільшуючи темп",
        "Друкувати максимально швидко, ігноруючи 15% помилок",
        "Робити ривки на знайомих словах і зупинятися на нових",
        "Натискати Backspace після кожної сумнівної літери, дивлячись на руки",
      ],
      optionsEn: [
        "Maintain ≥97% accuracy and even rhythm, then gradually raise pace",
        "Type as fast as possible while accepting 15% errors",
        "Sprint on familiar words and freeze on unfamiliar ones",
        "Look at your hands and Backspace every uncertain letter",
      ],
      correctIndex: 0,
      explanationUk: "Кожна помилка й виправлення віднімають час кількох символів; висока точність дає найвищий чистий WPM.",
      explanationEn: "Each error and correction costs several characters of time; high accuracy produces the highest net WPM.",
    },
    {
      promptUk: "Що варто зробити, якщо посеред абзацу почалася серія помилок?",
      promptEn: "What should you do if a cluster of mistakes starts mid-paragraph?",
      options: [
        "Знизити темп на 10–15% на 1–2 речення, відновити ритм і лише потім прискорюватись",
        "Прискоритись ще більше, щоб надолужити втрачені секунди",
        "Перейти на друк двома пальцями до кінця тексту",
        "Затримати дихання і напружити передпліччя",
      ],
      optionsEn: [
        "Slow down 10–15% for 1–2 sentences to restore cadence before speeding up again",
        "Push even faster to make up lost seconds",
        "Switch to two-finger typing until the end",
        "Hold your breath and tense your forearms",
      ],
      correctIndex: 0,
      explanationUk: "Коротке сповільнення зупиняє каскад помилок і повертає стабільний чистий темп.",
      explanationEn: "A brief slowdown stops error cascades and restores a clean pace.",
    },
  ],
  words_prose_en: [
    {
      promptUk: "Як найкраще обробляти часті слова на кшталт «the», «and», «with»?",
      promptEn: "What is the most efficient way to type high-frequency words like 'the', 'and', 'with'?",
      options: [
        "Як цілісну моторну зв'язку (chunk) з плавним чергуванням рук",
        "З мікропаузою після кожної літери для візуальної перевірки",
        "Однією рукою, щоб друга відпочивала",
        "Повільніше за рідкісні слова",
      ],
      optionsEn: [
        "As a fluid motor chunk with smooth hand alternation",
        "With a micro-pause after each letter to visually verify",
        "With one hand while the other rests",
        "Slower than rare words",
      ],
      correctIndex: 0,
      explanationUk: "Автоматизація частих слів вивільняє увагу для читання тексту попереду курсора.",
      explanationEn: "Automating frequent words frees attention to read ahead of the cursor.",
    },
    {
      promptUk: "Куди має бути спрямований погляд під час швидкого набору речення?",
      promptEn: "Where should your eyes look while typing a sentence fluently?",
      options: [
        "На 1–2 слова вперед від поточної позиції курсора",
        "Прямо на кінчики власних пальців",
        "Тільки на вже набрані слова позаду курсора",
        "На індикатор WPM після кожного слова",
      ],
      optionsEn: [
        "1–2 words ahead of the current cursor position",
        "Directly at your fingertips",
        "Only at already-typed words behind the cursor",
        "At the WPM meter after every word",
      ],
      correctIndex: 0,
      explanationUk: "Читання на 1–2 слова вперед дозволяє мозку заздалегідь планувати наступні натискання.",
      explanationEn: "Reading 1–2 words ahead lets your brain queue upcoming keystrokes smoothly.",
    },
  ],
  words_prose_uk: [
    {
      promptUk: "Як зберегти високу точність у довгих українських словах із різними закінченнями?",
      promptEn: "How do you maintain high accuracy across long Ukrainian words with varied endings?",
      options: [
        "Тримати рівний темп до останньої літери й пробілу, не зриваючись на початку слова",
        "Прискорюватись на перших трьох літерах і гальмувати в кінці",
        "Дивитись на клавіатуру на кожному закінченні",
        "Ігнорувати помилки у закінченнях",
      ],
      optionsEn: [
        "Keep an even tempo all the way through the last letter and space",
        "Rush the first three letters and brake at the end",
        "Look down at the keyboard on every word ending",
        "Ignore typos in word endings",
      ],
      correctIndex: 0,
      explanationUk: "Рівний темп по всій довжині слова прибирає типові перестановки літер у закінченнях.",
      explanationEn: "Even pacing across the whole word prevents classic letter-swap typos at endings.",
    },
  ],
  punctuation_en: [
    {
      promptUk: "Який Shift потрібно тримати, щоб набрати знак питання «?» або двокрапку «:»?",
      promptEn: "Which Shift key should you hold to type '?' or ':' on an English keyboard?",
      options: [
        "Лівий Shift мізинцем лівої руки",
        "Правий Shift мізинцем правої руки",
        "Caps Lock замість Shift",
        "Обидва Shift одночасно",
      ],
      optionsEn: [
        "Left Shift with the left pinky",
        "Right Shift with the right pinky",
        "Caps Lock instead of Shift",
        "Both Shift keys together",
      ],
      correctIndex: 0,
      explanationUk: "Оскільки «?» і «:» розташовані справа, лівий Shift тримає праву руку у природному положенні.",
      explanationEn: "Because '?' and ':' are on the right side, Left Shift keeps the right hand natural and aligned.",
    },
  ],
  punctuation_uk: [
    {
      promptUk: "Як правильно розставляти пробіли навколо коми та тире в українському тексті?",
      promptEn: "How should spaces be placed around commas and dashes in Ukrainian prose?",
      options: [
        "Без пробілу перед комою, пробіл після коми; тире з пробілами з обох боків",
        "Пробіл перед комою і після коми; тире без пробілів",
        "Без жодних пробілів навколо знаків пунктуації",
        "Два пробіли після кожного знака",
      ],
      optionsEn: [
        "No space before a comma, one space after; spaces on both sides of a dash",
        "Space before and after a comma; no spaces around a dash",
        "No spaces around any punctuation marks",
        "Two spaces after every punctuation mark",
      ],
      correctIndex: 0,
      explanationUk: "Типографічна дисципліна пробілів робить набір чистим і відповідає стандарту українського письма.",
      explanationEn: "Clean spacing discipline matches Ukrainian typographic standards and keeps rhythm predictable.",
    },
  ],
  numbers_symbols: [
    {
      promptUk: "Чому після введення цифр або спецсимволів (#, $, %) критично повернутися на F і J?",
      promptEn: "Why is returning to F and J critical right after typing digits or symbols (#, $, %)?",
      options: [
        "Щоб рука не змістилася на один ряд або стовпець і не почала серію промахів",
        "Щоб клавіатура автоматично перемкнула розкладку",
        "Бо без цього не працює пробіл",
        "Лише для візуальної естетики",
      ],
      optionsEn: [
        "To prevent hand drift by a row or column that causes a streak of misses",
        "So the keyboard switches layouts automatically",
        "Because the spacebar stops working otherwise",
        "Purely for visual appearance",
      ],
      correctIndex: 0,
      explanationUk: "Довгий рух до верхнього ряду легко зміщує кисть; дотик до F/J миттєво відновлює координати.",
      explanationEn: "Long reaches to the number row easily shift your hand; touching F/J immediately resets coordinates.",
    },
  ],
  code_syntax: [
    {
      promptUk: "Як зменшити втому правого мізинця під час набору коду з {}, [], (), ; та =>?",
      promptEn: "How do you reduce right-pinky fatigue when typing code with {}, [], (), ;, and =>?",
      options: [
        "Використовувати лівий Shift, легкий дотик і коротке повернення кисті без напруги",
        "Натискати Shift тією самою правою рукою",
        "Бити по дужках сильніше, щоб точно спрацювали",
        "Копіювати кожну дужку мишею",
      ],
      optionsEn: [
        "Use Left Shift, a light touch, and relaxed hand return without tension",
        "Press Shift with the same right hand",
        "Strike bracket keys harder to make sure they register",
        "Copy and paste every bracket with the mouse",
      ],
      correctIndex: 0,
      explanationUk: "Лівий Shift знімає скручування правої кисті й зберігає високу точність у щільному синтаксисі.",
      explanationEn: "Left Shift removes right-wrist twisting and preserves accuracy in dense syntax.",
    },
    {
      promptUk: "Чому в синтаксисі коду точність важливіша за пікову швидкість на пробілах і дужках?",
      promptEn: "Why does accuracy beat peak speed on brackets and operators in code?",
      options: [
        "Одна пропущена дужка чи крапка з комою ламає парсинг і вимагає навігації назад",
        "Компілятори оцінюють WPM програміста",
        "Дужки не впливають на роботу програми",
        "У коді не існує повторюваних патернів",
      ],
      optionsEn: [
        "One missed bracket or semicolon breaks parsing and forces costly cursor navigation",
        "Compilers grade your raw WPM",
        "Brackets do not affect program execution",
        "Code has no repeatable typing patterns",
      ],
      correctIndex: 0,
      explanationUk: "Повернення курсора для виправлення синтаксису займає в рази більше часу, ніж точний набір з першої спроби.",
      explanationEn: "Moving the cursor back to fix syntax takes far longer than typing it cleanly on the first try.",
    },
  ],
  cli_docs: [
    {
      promptUk: "Яка звичка найсильніше зменшує кількість помилок у CLI-командах і JSON?",
      promptEn: "Which habit most effectively reduces errors in CLI commands and JSON?",
      options: [
        "Стабільний помірний темп із контролем парних лапок, дефісів (--) і слешів (/)",
        "Максимальний ривок до Enter без перевірки прапорців",
        "Введення всіх прапорців через Caps Lock",
        "Ігнорування регістру символів у шляхах і URL",
      ],
      optionsEn: [
        "A steady moderate tempo with careful control of quotes, flags (--), and slashes (/)",
        "Sprinting to Enter without verifying flags",
        "Typing all flags with Caps Lock",
        "Ignoring case sensitivity in paths and URLs",
      ],
      correctIndex: 0,
      explanationUk: "У терміналі та JSON регістр і пунктуація критичні; спокійна точність економить час на відладці.",
      explanationEn: "Case and punctuation are strict in terminals and JSON; calm precision saves debugging time.",
    },
  ],
  uk_pro: [
    {
      promptUk: "Що допомагає втримати точність ≥97% під час набору довгих ділових листів українською?",
      promptEn: "What helps sustain ≥97% accuracy when typing long professional Ukrainian passages?",
      options: [
        "Рівна постава, розслаблені зап'ястя та читання тексту на 1–2 слова вперед",
        "Прискорення в кінці абзацу попри помилки",
        "Опора зап'ясть із сильним вигином догори",
        "Постійна перевірка кожного слова очима на клавіатурі",
      ],
      optionsEn: [
        "Neutral posture, relaxed wrists, and reading 1–2 words ahead",
        "Speeding up at the end of the paragraph despite errors",
        "Bending wrists sharply upward against the desk",
        "Checking each word down on the keyboard",
      ],
      correctIndex: 0,
      explanationUk: "Ергономічна постава та передбачення тексту зберігають витривалість без падіння точності.",
      explanationEn: "Ergonomic posture and looking ahead preserve stamina without losing accuracy.",
    },
  ],
  en_eng: [
    {
      promptUk: "Як поводитися зі змішаним інженерним текстом (слова + цифри + прапорці + шляхи)?",
      promptEn: "How should you handle mixed engineering prose (words + numbers + flags + paths)?",
      options: [
        "Зберігати рівний темп і після кожного технічного токена повертати пальці на F/J",
        "Робити повну зупинку на 2 секунди перед кожною цифрою",
        "Друкувати слова наосліп, а цифри — одним пальцем, дивлячись вниз",
        "Пропускати знаки пунктуації для вищого WPM",
      ],
      optionsEn: [
        "Keep an even pace and re-anchor on F/J after every technical token",
        "Come to a full 2-second stop before every digit",
        "Touch-type words but hunt-and-peck digits",
        "Skip punctuation to boost raw WPM",
      ],
      correctIndex: 0,
      explanationUk: "Коротке повернення на F/J після токенів прибирає збої на межі між кодом і прозою.",
      explanationEn: "Quick F/J re-anchoring after tokens removes stumbles at prose-to-code boundaries.",
    },
  ],
};

type MatchTemplate = {
  promptUk: string;
  promptEn: string;
  pairs: { left: string; right: string }[];
  pairsEn: { left: string; right: string }[];
  explanationUk: string;
  explanationEn: string;
};

const MATCH_TEMPLATES: MatchTemplate[] = [
  {
    promptUk: "Зіставте клавіші домашнього ряду EN з відповідними пальцями.",
    promptEn: "Match the EN home-row keys to their assigned fingers.",
    pairs: [
      { left: "A", right: "Лівий мізинець" },
      { left: "F", right: "Лівий вказівний (виступ)" },
      { left: "J", right: "Правий вказівний (виступ)" },
      { left: ";", right: "Правий мізинець" },
    ],
    pairsEn: [
      { left: "A", right: "Left pinky" },
      { left: "F", right: "Left index (tactile bump)" },
      { left: "J", right: "Right index (tactile bump)" },
      { left: ";", right: "Right pinky" },
    ],
    explanationUk: "Чітке закріплення кожного пальця за своєю клавішею — основа сліпого друку.",
    explanationEn: "Fixed finger-to-key mapping is the foundation of touch typing.",
  },
  {
    promptUk: "Зіставте клавіші українського домашнього ряду з пальцями.",
    promptEn: "Match the Ukrainian home-row keys to their fingers.",
    pairs: [
      { left: "Ф", right: "Лівий мізинець" },
      { left: "А", right: "Лівий вказівний (виступ)" },
      { left: "О", right: "Правий вказівний (виступ)" },
      { left: "Ж", right: "Правий мізинець" },
    ],
    pairsEn: [
      { left: "Ф", right: "Left pinky" },
      { left: "А", right: "Left index (tactile bump)" },
      { left: "О", right: "Right index (tactile bump)" },
      { left: "Ж", right: "Right pinky" },
    ],
    explanationUk: "Український домашній ряд використовує ті самі фізичні опори, що й англійський.",
    explanationEn: "The Ukrainian home row uses the exact same physical anchor keys as English.",
  },
  {
    promptUk: "Зіставте принцип техніки друку з його ефектом.",
    promptEn: "Match each typing technique principle to its effect.",
    pairs: [
      { left: "Точність ≥97%", right: "Менше Backspace і вищий чистий WPM" },
      { left: "Протилежний Shift", right: "Відсутність скручування кисті" },
      { left: "Погляд на 1–2 слова вперед", right: "Рівний ритм без зупинок" },
      { left: "Повернення на F/J", right: "Відсутність зміщення руки" },
    ],
    pairsEn: [
      { left: "≥97% accuracy", right: "Fewer Backspaces and higher net WPM" },
      { left: "Opposite-hand Shift", right: "No awkward wrist twisting" },
      { left: "Looking 1–2 words ahead", right: "Smooth cadence without stalls" },
      { left: "Returning to F/J", right: "Prevents hand drift" },
    ],
    explanationUk: "Усі чотири звички працюють разом, перетворюючи точність на стійку швидкість.",
    explanationEn: "All four habits work together to turn accuracy into sustainable speed.",
  },
  {
    promptUk: "Зіставте символи коду та CLI з оптимальною технікою вводу.",
    promptEn: "Match code and CLI symbols to the optimal typing technique.",
    pairs: [
      { left: "{} і :", right: "Лівий Shift + правий мізинець" },
      { left: "=> і ->", right: "Зв'язка з двох натискань без паузи" },
      { left: "--flag", right: "Рівний темп, контроль подвійного дефісу" },
      { left: "1–5 / 6–0", right: "Витягування з миттєвим поверненням на F/J" },
    ],
    pairsEn: [
      { left: "{} and :", right: "Left Shift + right pinky" },
      { left: "=> and ->", right: "Connected two-stroke motion without pause" },
      { left: "--flag", right: "Steady tempo with controlled double dash" },
      { left: "1–5 / 6–0", right: "Reach followed by immediate F/J return" },
    ],
    explanationUk: "Ергономічний розподіл Shift і повернення на базу роблять друк коду легким і точним.",
    explanationEn: "Ergonomic Shift pairing and home-row returns make code typing light and accurate.",
  },
];

const SECONDARY_DRILL_BY_FOCUS: Record<
  TypingFocus,
  {
    text: string;
    layout: "en" | "uk";
    targetWpm: number;
    promptUk: string;
    promptEn: string;
    explanationUk: string;
    explanationEn: string;
  }
> = {
  en_home: {
    text: "fj dk sl a; ask fall sad dad flask; a lad asks dad;",
    layout: "en",
    targetWpm: 25,
    promptUk: "Закріпіть повернення пальців на F і J у змішаній серії.",
    promptEn: "Reinforce F and J anchoring with an alternating home-row drill.",
    explanationUk: "Чергування лівої та правої руки формує рівний базовий ритм.",
    explanationEn: "Alternating left and right hands builds an even base rhythm.",
  },
  uk_home: {
    text: "ао вл ід фж пара лава порада фаза фіва прол",
    layout: "uk",
    targetWpm: 25,
    promptUk: "Закріпіть ритм українського домашнього ряду без підглядання.",
    promptEn: "Reinforce Ukrainian home-row rhythm without looking down.",
    explanationUk: "Симетричні пари А-О, В-Л, І-Д, Ф-Ж тренують баланс обох рук.",
    explanationEn: "Symmetric pairs А-О, В-Л, І-Д, Ф-Ж train balance across both hands.",
  },
  en_rows: {
    text: "quit wire port zero cave next map; quick work builds calm flow",
    layout: "en",
    targetWpm: 32,
    promptUk: "Відпрацюйте переходи між верхнім, домашнім і нижнім рядами.",
    promptEn: "Drill transitions across top, home, and bottom rows.",
    explanationUk: "Поєднання всіх трьох рядів тренує коротке повернення до домашньої позиції.",
    explanationEn: "Combining all three rows trains short returns to the home position.",
  },
  rhythm_speed: {
    text: "calm hands keep steady pace; clean strokes beat rushed bursts every time",
    layout: "en",
    targetWpm: 45,
    promptUk: "Тримайте рівний темп метронома з точністю вище 97%.",
    promptEn: "Hold a metronome-like pace at 97%+ accuracy.",
    explanationUk: "Стабільний темп без Backspace піднімає чисту швидкість швидше за ривки.",
    explanationEn: "A steady Backspace-free pace raises net speed faster than erratic bursts.",
  },
  words_prose_en: {
    text: "the team will ship the update with clear notes and clean tests today",
    layout: "en",
    targetWpm: 40,
    promptUk: "Наберіть фразу з частих англійських слів як плавні зв'язки.",
    promptEn: "Type this high-frequency English sentence as smooth motor chunks.",
    explanationUk: "Часті короткі слова мають друкуватися єдиним ритмічним потоком.",
    explanationEn: "Frequent short words should flow as one rhythmic stream.",
  },
  words_prose_uk: {
    text: "спокійний ритм і точні рухи роблять щоденний набір українською легким",
    layout: "uk",
    targetWpm: 35,
    promptUk: "Наберіть українське речення рівно, не прискорюючись на початку слів.",
    promptEn: "Type the Ukrainian sentence evenly without rushing word starts.",
    explanationUk: "Рівний темп по всій довжині слів мінімізує помилки у закінченнях.",
    explanationEn: "Even pacing across full words minimizes typos on endings.",
  },
  punctuation_en: {
    text: 'Wait: did you say, "Keep it clean!"? Yes — accuracy first, speed second.',
    layout: "en",
    targetWpm: 38,
    promptUk: "Відпрацюйте пунктуацію з правилом протилежного Shift.",
    promptEn: "Practice punctuation using the opposite-hand Shift rule.",
    explanationUk: "Лівий Shift на знаках справа утримує праву кисть у нейтральному положенні.",
    explanationEn: "Left Shift on right-side marks keeps the right wrist neutral.",
  },
  punctuation_uk: {
    text: "Перевірте список: дати, імена, нотатки — і надішліть коротке підтвердження!",
    layout: "uk",
    targetWpm: 35,
    promptUk: "Відпрацюйте українську пунктуацію з чистими пробілами.",
    promptEn: "Practice Ukrainian punctuation with clean spacing.",
    explanationUk: "Точна розстановка двокрапки, ком і тире зберігає потік набору.",
    explanationEn: "Clean colons, commas, and dashes preserve typing flow.",
  },
  numbers_symbols: {
    text: "Order #408: 15% off ($29.50) -> confirm@shop.io [3/3]",
    layout: "en",
    targetWpm: 35,
    promptUk: "Наберіть рядок із цифрами та спецсимволами, повертаючись на F/J.",
    promptEn: "Type the digits and symbols line while re-anchoring on F/J.",
    explanationUk: "Повернення на F/J після кожної групи цифр запобігає зміщенню руки.",
    explanationEn: "Re-anchoring on F/J after each digit group prevents hand drift.",
  },
  code_syntax: {
    text: "const sum = (items: number[]) => items.reduce((acc, x) => acc + x, 0);",
    layout: "en",
    targetWpm: 45,
    promptUk: "Наберіть синтаксис коду з легким дотиком на дужках і стрілках.",
    promptEn: "Type the code syntax with a light touch on brackets and arrows.",
    explanationUk: "Плавні зв'язки () і => знижують навантаження на правий мізинець.",
    explanationEn: "Fluid () and => motions reduce right-pinky strain.",
  },
  cli_docs: {
    text: "git status --short && pnpm --filter @eduforge/web test --run",
    layout: "en",
    targetWpm: 42,
    promptUk: "Наберіть CLI-команду з 99% точністю на прапорцях і слешах.",
    promptEn: "Type the CLI command at 99% accuracy on flags and slashes.",
    explanationUk: "Точний ввід подвійних дефісів і операторів && позбавляє повторних запусків.",
    explanationEn: "Accurate double dashes and && operators avoid re-running broken commands.",
  },
  uk_pro: {
    text: "Підсумок зустрічі: ми узгодили терміни, оновили план тестів і призначили відповідальних.",
    layout: "uk",
    targetWpm: 40,
    promptUk: "Наберіть діловий український абзац у рівному темпі без пауз.",
    promptEn: "Type the professional Ukrainian sentence at an even pace without pauses.",
    explanationUk: "Стійкий темп у діловій прозі зменшує втому під час тривалого листування.",
    explanationEn: "Steady pace in professional prose reduces fatigue during long writing sessions.",
  },
  en_eng: {
    text: "14:15 deployed fix v2.8; error rate dropped from 4.2% to 0.1% across all regions.",
    layout: "en",
    targetWpm: 45,
    promptUk: "Наберіть інженерний запис із часовою міткою, версією та відсотками.",
    promptEn: "Type the engineering log entry with timestamp, version, and percentages.",
    explanationUk: "Чистий перехід між словами та метриками критичний для звітів і PR.",
    explanationEn: "Clean transitions between prose and metrics are essential for reports and PRs.",
  },
};

const EXPLAIN_LESSONS: Record<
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
  "en-home-3": {
    promptUk: "Поясніть своїми словами, чому рівний ритм і повернення на F/J важливіші за швидкі ривки.",
    promptEn: "Explain in your own words why even rhythm and returning to F/J matter more than fast bursts.",
    keyIdeas: [
      { labelUk: "Опора на домашній ряд (F/J)", labelEn: "Home-row anchor (F/J)", anyOf: ["f", "j", "домашн", "home", "базов", "anchor"] },
      { labelUk: "Рівний ритм і менше помилок", labelEn: "Even rhythm and fewer errors", anyOf: ["ритм", "rhythm", "помил", "error", "точн", "accura", "backspace"] },
    ],
    sampleAnswerUk: "Повернення пальців на F і J зберігає орієнтацію рук, а рівний ритм зменшує кількість помилок і натискань Backspace, що піднімає чисту швидкість.",
    sampleAnswerEn: "Returning fingers to F and J keeps hand orientation steady, while an even rhythm cuts errors and Backspace corrections, raising net speed.",
    explanationUk: "Осмислене розуміння ритму допомагає самостійно коригувати темп під час тренувань.",
    explanationEn: "Understanding cadence helps you self-correct your pace during practice.",
  },
  "boss-sprint": {
    promptUk: "Опишіть, як відновити точність під час швидкісного спринту, якщо почалася серія помилок.",
    promptEn: "Describe how to recover accuracy during a speed sprint when a cluster of mistakes starts.",
    keyIdeas: [
      { labelUk: "Коротке сповільнення темпу", labelEn: "Brief tempo reduction", anyOf: ["сповіль", "повіль", "slow", "темп", "pace", "знизи"] },
      { labelUk: "Відновлення ритму і точності", labelEn: "Restoring rhythm and accuracy", anyOf: ["ритм", "rhythm", "точн", "accura", "помил", "error", "спокій", "calm"] },
    ],
    sampleAnswerUk: "Потрібно знизити темп на 10–15% на кілька слів, вирівняти ритм і повернути точність понад 97%, і лише потім поступово прискорюватись.",
    sampleAnswerEn: "Slow down by 10–15% for a few words to restore an even rhythm and 97%+ accuracy, then gradually speed back up.",
    explanationUk: "Контрольоване скидання темпу зупиняє лавину помилок і рятує чистий WPM.",
    explanationEn: "Controlled deceleration stops error cascades and protects net WPM.",
  },
  "drill-sprint-60": {
    promptUk: "Поясніть, чому правило «спочатку точність, потім швидкість» дає вищий net WPM.",
    promptEn: "Explain why 'accuracy first, then speed' produces a higher net WPM.",
    keyIdeas: [
      { labelUk: "Ціна помилки і Backspace", labelEn: "Cost of errors and Backspace", anyOf: ["backspace", "виправ", "помил", "error", "fix", "cost", "час", "time"] },
      { labelUk: "Вища чиста швидкість", labelEn: "Higher net speed", anyOf: ["чист", "net", "wpm", "швидк", "speed", "стабіль", "steady"] },
    ],
    sampleAnswerUk: "Кожна помилка потребує виправлення через Backspace і забирає час кількох символів, тому стабільна точність 97%+ дає вищий чистий WPM.",
    sampleAnswerEn: "Every typo requires Backspace correction and costs several characters of time, so steady 97%+ accuracy yields higher net WPM.",
    explanationUk: "Чистий WPM завжди враховує втрати на виправлення.",
    explanationEn: "Net WPM always reflects the time lost to corrections.",
  },
  "sustained-paragraph-en": {
    promptUk: "Поясніть роль правила протилежного Shift під час набору довгих абзаців із пунктуацією.",
    promptEn: "Explain the role of the opposite-hand Shift rule when typing long paragraphs with punctuation.",
    keyIdeas: [
      { labelUk: "Протилежна рука натискає Shift", labelEn: "Opposite hand presses Shift", anyOf: ["протилеж", "opposite", "лів", "прав", "left", "right", "shift"] },
      { labelUk: "Менше напруги і рівний ритм", labelEn: "Less strain and steady rhythm", anyOf: ["кист", "зап'яст", "wrist", "втом", "strain", "ритм", "точн", "accura"] },
    ],
    sampleAnswerUk: "Натискання Shift протилежною рукою не скручує кисть, зменшує втому на великих літерах і пунктуації та зберігає рівний ритм на довгій дистанції.",
    sampleAnswerEn: "Pressing Shift with the opposite hand avoids wrist twisting, reduces fatigue on capitals and punctuation, and preserves steady cadence.",
    explanationUk: "Ергономіка Shift безпосередньо впливає на витривалість у довгих текстах.",
    explanationEn: "Shift ergonomics directly affect endurance over long passages.",
  },
  "url-json-payload-drill": {
    promptUk: "Поясніть, чому в JSON, URL і CLI-прапорцях критично тримати точність близько 99%.",
    promptEn: "Explain why near-99% accuracy is critical when typing JSON, URLs, and CLI flags.",
    keyIdeas: [
      { labelUk: "Чутливість синтаксису до одного символу", labelEn: "Single-character sensitivity", anyOf: ["символ", "character", "лапк", "quote", "дефіс", "flag", "синтакс", "syntax", "лама", "break"] },
      { labelUk: "Економія часу на виправленні", labelEn: "Saving debugging/retry time", anyOf: ["час", "time", "повтор", "retry", "відлад", "debug", "помил", "error"] },
    ],
    sampleAnswerUk: "Один хибний символ у JSON, URL або прапорці CLI ламає команду чи парсинг, і повторний запуск забирає набагато більше часу, ніж спокійний точний набір.",
    sampleAnswerEn: "One mistyped character in JSON, a URL, or a CLI flag breaks parsing or execution, costing far more time to debug than calm accurate typing.",
    explanationUk: "У технічному вводі ціна одруківки значно вища, ніж у звичайній прозі.",
    explanationEn: "In technical input, the cost of a typo is much higher than in ordinary prose.",
  },
  "tp-regex-type": {
    promptUk: "Опишіть техніку, яка зменшує втому правого мізинця під час інтенсивного набору коду.",
    promptEn: "Describe the technique that reduces right-pinky fatigue during heavy code typing.",
    keyIdeas: [
      { labelUk: "Лівий Shift для символів справа", labelEn: "Left Shift for right-side symbols", anyOf: ["лів", "left", "shift", "протилеж", "opposite"] },
      { labelUk: "Легкий дотик і розслаблена кисть", labelEn: "Light touch and relaxed wrist", anyOf: ["легк", "light", "розслаб", "relax", "повер", "return", "мізин", "pinky"] },
    ],
    sampleAnswerUk: "Використовуйте лівий Shift для фігурних дужок і двокрапки, натискайте клавіші легко й повертайте правий мізинець у розслаблену позицію на домашній ряд.",
    sampleAnswerEn: "Use Left Shift for braces and colons, strike keys lightly, and return the right pinky to a relaxed home-row position.",
    explanationUk: "Правильний розподіл навантаження захищає кисть під час багатогодинної роботи з кодом.",
    explanationEn: "Balanced hand load protects your wrists during long coding sessions.",
  },
  "tp-uk-pr-comment": {
    promptUk: "Як зберегти плавність, коли в одному українському реченні є і кирилиця, і технічні символи чи пунктуація?",
    promptEn: "How do you maintain fluidity when a Ukrainian sentence mixes Cyrillic prose with technical punctuation?",
    keyIdeas: [
      { labelUk: "Погляд вперед і рівний темп", labelEn: "Look ahead and steady pace", anyOf: ["вперед", "ahead", "темп", "ритм", "pace", "rhythm", "рівн", "steady"] },
      { labelUk: "Повернення на базову позицію", labelEn: "Returning to anchor position", anyOf: ["базов", "домашн", "home", "anchor", "повер", "return", "точн", "accura"] },
    ],
    sampleAnswerUk: "Дивіться на 1–2 слова вперед, тримайте помірний рівний темп на пунктуації й після кожного спецсимволу повертайте пальці на домашній ряд.",
    sampleAnswerEn: "Read 1–2 words ahead, keep a steady moderate pace across punctuation, and return fingers to the home row after every special symbol.",
    explanationUk: "Передбачення переходів прибирає різкі зупинки у змішаному тексті.",
    explanationEn: "Anticipating transitions removes abrupt pauses in mixed text.",
  },
  "tp-en-accuracy-long": {
    promptUk: "Які три звички допомагають підтримувати високу точність в інженерній англійській прозі?",
    promptEn: "Which three habits help sustain high accuracy in English engineering prose?",
    keyIdeas: [
      { labelUk: "Рівний ритм і точність ≥97%", labelEn: "Even rhythm and ≥97% accuracy", anyOf: ["ритм", "rhythm", "точн", "accura", "97", "темп", "pace"] },
      { labelUk: "Погляд наперед і ергономіка", labelEn: "Looking ahead and ergonomics", anyOf: ["вперед", "ahead", "постав", "posture", "зап'яст", "wrist", "f", "j", "shift"] },
    ],
    sampleAnswerUk: "Тримайте нейтральну поставу й розслаблені зап'ястя, читайте на 1–2 слова вперед і повертайтеся на F/J після чисел і символів для точності ≥97%.",
    sampleAnswerEn: "Keep neutral posture and relaxed wrists, read 1–2 words ahead, and re-anchor on F/J after numbers and symbols to sustain 97%+ accuracy.",
    explanationUk: "Системні звички роблять високу швидкість стабільною, а не разовим результатом.",
    explanationEn: "Consistent habits make high speed repeatable rather than a one-off burst.",
  },
};

const NEW_UNIT_EXAMS: Record<string, LessonContent> = {
  "home-row": {
    slug: "typing-exam-home-row",
    titleUk: "Контрольна: базовий сліпий друк (EN + UK)",
    titleEn: "Unit exam: core touch typing (EN + UK)",
    baseXp: 35,
    difficulty: 3,
    isExam: true,
    passThreshold: 0.7,
    exercises: [
      {
        id: "tp-exam-home-1",
        type: "typing",
        promptUk: "Наберіть англійський контрольний текст без погляду на клавіатуру.",
        promptEn: "Type the English checkpoint passage without looking down.",
        text: "Calm hands and steady rhythm build lasting speed. Return every finger to the home row.",
        layout: "en",
        targetWpm: 35,
        explanationUk: "Перевіряє базову постановку пальців на всіх трьох рядах англійської розкладки.",
        explanationEn: "Tests core finger placement across all three rows of the English layout.",
      },
      {
        id: "tp-exam-home-2",
        type: "typing",
        promptUk: "Наберіть український контрольний текст рівним темпом.",
        promptEn: "Type the Ukrainian checkpoint passage at an even pace.",
        text: "Рівний ритм і точні рухи на домашньому ряді формують впевнений сліпий друк.",
        layout: "uk",
        targetWpm: 30,
        explanationUk: "Перевіряє впевнене володіння українським домашнім рядом ФІВА-ПРОЛ.",
        explanationEn: "Tests confident control of the Ukrainian home row ФІВА-ПРОЛ.",
      },
      {
        id: "tp-exam-home-3",
        type: "mcq",
        promptUk: "Які дві клавіші мають тактильні виступи для орієнтації обох рук?",
        promptEn: "Which two keys carry tactile bumps for orienting both hands?",
        options: ["F / А та J / О", "D / В та K / Л", "S / І та L / Д", "G / П та H / Р"],
        optionsEn: ["F / А and J / О", "D / В and K / Л", "S / І and L / Д", "G / П and H / Р"],
        correctIndex: 0,
        explanationUk: "Тактильні мітки знаходяться на фізичних клавішах F (А) і J (О) для вказівних пальців.",
        explanationEn: "The tactile bumps sit on physical F (А) and J (О) for your index fingers.",
      },
      {
        id: "tp-exam-home-4",
        type: "match",
        promptUk: "Зіставте базові правила сліпого друку з їхньою метою.",
        promptEn: "Match core touch-typing rules to their purpose.",
        pairs: [
          { left: "Погляд на екран", right: "Формування м'язової пам'яті" },
          { left: "Точність ≥97%", right: "Мінімум витрат на Backspace" },
          { left: "Протилежний Shift", right: "Природне положення кистей" },
          { left: "Рівний ритм", right: "Стабільний ріст чистого WPM" },
        ],
        pairsEn: [
          { left: "Eyes on screen", right: "Builds muscle memory" },
          { left: "≥97% accuracy", right: "Minimizes Backspace overhead" },
          { left: "Opposite-hand Shift", right: "Keeps wrists natural" },
          { left: "Even rhythm", right: "Steady net WPM growth" },
        ],
        explanationUk: "Базові правила працюють у комплексі для безпечного росту швидкості.",
        explanationEn: "Core rules work together for sustainable speed growth.",
      },
    ],
  },
  "daily-drills": {
    slug: "typing-exam-daily-drills",
    titleUk: "Контрольна: щоденні тренування ритму",
    titleEn: "Unit exam: daily rhythm drills",
    baseXp: 35,
    difficulty: 3,
    isExam: true,
    passThreshold: 0.7,
    exercises: [
      {
        id: "tp-exam-daily-1",
        type: "typing",
        promptUk: "Пройдіть контрольну вправу на точність EN + символи.",
        promptEn: "Complete the EN + symbols accuracy drill.",
        text: "Daily 10-minute drills (97%+ accuracy) beat rare 2-hour marathons #focus.",
        layout: "en",
        targetWpm: 42,
        explanationUk: "Перевіряє точність на змішаному тексті з цифрами, дужками й символами.",
        explanationEn: "Checks accuracy on mixed text with digits, brackets, and symbols.",
      },
      {
        id: "tp-exam-daily-2",
        type: "typing",
        promptUk: "Пройдіть контрольну вправу на плавний український потік.",
        promptEn: "Complete the Ukrainian flow drill.",
        text: "Десять уважних хвилин щодня приносять кращий результат, ніж випадкові перевантаження.",
        layout: "uk",
        targetWpm: 36,
        explanationUk: "Перевіряє стабільний ритм і відсутність провалів на українській прозі.",
        explanationEn: "Checks steady rhythm without tempo drops in Ukrainian prose.",
      },
      {
        id: "tp-exam-daily-3",
        type: "mcq",
        promptUk: "Як найкраще реагувати на 3 помилки поспіль під час щоденного тренування?",
        promptEn: "What is the best response to 3 consecutive typos during a daily drill?",
        options: [
          "Знизити темп на 10–15% до відновлення чистого ритму",
          "Прискоритись, щоб не втратити рекорд WPM",
          "Закінчити вправу, дивлячись на клавіші",
          "Перейти одразу до найскладнішого спринту",
        ],
        optionsEn: [
          "Reduce pace by 10–15% until clean cadence returns",
          "Speed up to protect your WPM record",
          "Finish the drill while looking at the keys",
          "Jump straight to the hardest sprint",
        ],
        correctIndex: 0,
        explanationUk: "Швидке скидання темпу перериває ланцюжок помилок і закріплює правильний рух.",
        explanationEn: "Brief deceleration breaks error chains and reinforces accurate strokes.",
      },
      {
        id: "tp-exam-daily-4",
        type: "match",
        promptUk: "Зіставте тип щоденного тренування з навичкою, яку воно розвиває.",
        promptEn: "Match each daily drill type to the skill it builds.",
        pairs: [
          { left: "Accuracy drill", right: "Точність ≥98% без Backspace" },
          { left: "EN + symbols", right: "Повернення на F/J після цифр" },
          { left: "UK flow", right: "Плавність у довгих словах" },
          { left: "Short passage", right: "Читання на 1–2 слова вперед" },
        ],
        pairsEn: [
          { left: "Accuracy drill", right: "≥98% accuracy without Backspace" },
          { left: "EN + symbols", right: "F/J return after digits" },
          { left: "UK flow", right: "Fluidity in long words" },
          { left: "Short passage", right: "Reading 1–2 words ahead" },
        ],
        explanationUk: "Різноманітні короткі вправи закривають усі слабкі місця набору.",
        explanationEn: "Varied short drills target every weak spot in typing.",
      },
    ],
  },
  "code-drills": {
    slug: "typing-exam-code-drills",
    titleUk: "Контрольна: друк коду та команд",
    titleEn: "Unit exam: typing code and commands",
    baseXp: 40,
    difficulty: 4,
    isExam: true,
    passThreshold: 0.7,
    exercises: [
      {
        id: "tp-exam-code-1",
        type: "typing",
        promptUk: "Наберіть TypeScript-функцію без синтаксичних помилок.",
        promptEn: "Type the TypeScript function with zero syntax errors.",
        text: "export const activeIds = (users: { id: string; active: boolean }[]) => users.filter((u) => u.active).map((u) => u.id);",
        layout: "en",
        targetWpm: 45,
        explanationUk: "Перевіряє впевнене володіння дужками {}, [], () і стрілками =>.",
        explanationEn: "Checks confident control of {}, [], () delimiters and => arrows.",
      },
      {
        id: "tp-exam-code-2",
        type: "typing",
        promptUk: "Наберіть SQL і Git-команду з високою точністю.",
        promptEn: "Type the SQL and Git snippet accurately.",
        text: "git rebase --onto origin/dev HEAD~2 && pnpm --filter @eduforge/content test",
        layout: "en",
        targetWpm: 42,
        explanationUk: "Перевіряє точність на прапорцях, тильді, слешах і логічних операторах.",
        explanationEn: "Checks precision on flags, tilde, slashes, and shell operators.",
      },
      {
        id: "tp-exam-code-3",
        type: "mcq",
        promptUk: "Який Shift потрібно використовувати для набору фігурних дужок «{» та «}»?",
        promptEn: "Which Shift key should you use for typing '{' and '}'?",
        options: [
          "Лівий Shift мізинцем лівої руки",
          "Правий Shift мізинцем правої руки",
          "Caps Lock",
          "AltGr",
        ],
        optionsEn: [
          "Left Shift with the left pinky",
          "Right Shift with the right pinky",
          "Caps Lock",
          "AltGr",
        ],
        correctIndex: 0,
        explanationUk: "Фігурні дужки натискаються правим мізинцем, тому лівий Shift тримає кисть розслабленою.",
        explanationEn: "Braces use the right pinky, so Left Shift keeps the right hand relaxed.",
      },
      {
        id: "tp-exam-code-4",
        type: "match",
        promptUk: "Зіставте конструкцію коду з її головним викликом для друку.",
        promptEn: "Match each code construct to its main typing challenge.",
        pairs: [
          { left: "Arrow function =>", right: "Швидкий перехід = і Shift+>" },
          { left: "JSON payload", right: "Парність лапок, двокрапок і ком" },
          { left: "CLI pipeline |", right: "Точність прапорців -- і символу |" },
          { left: "Regex pattern", right: "Щільні спецсимволи ^, $, \\d, []" },
        ],
        pairsEn: [
          { left: "Arrow function =>", right: "Fast transition from = to Shift+>" },
          { left: "JSON payload", right: "Balanced quotes, colons, and commas" },
          { left: "CLI pipeline |", right: "Accurate -- flags and | pipe" },
          { left: "Regex pattern", right: "Dense special symbols ^, $, \\d, []" },
        ],
        explanationUk: "Усвідомлення типових вузьких місць коду дозволяє тренувати їх цілеспрямовано.",
        explanationEn: "Knowing code typing bottlenecks lets you drill them deliberately.",
      },
    ],
  },
  "uk-prose-professional": {
    slug: "typing-exam-uk-prose",
    titleUk: "Контрольна: українська професійна проза",
    titleEn: "Unit exam: Ukrainian professional prose",
    baseXp: 40,
    difficulty: 4,
    isExam: true,
    passThreshold: 0.7,
    exercises: [
      {
        id: "tp-exam-ukpro-1",
        type: "typing",
        promptUk: "Наберіть ділове повідомлення українською без втрати ритму.",
        promptEn: "Type the professional Ukrainian message without losing rhythm.",
        text: "Добрий день! Надсилаю оновлений звіт: усі три етапи перевірено, зауважень немає — можемо рухатися далі.",
        layout: "uk",
        targetWpm: 40,
        explanationUk: "Перевіряє точність на діловій лексиці, двокрапці, тире та знаку оклику.",
        explanationEn: "Checks accuracy on business prose, colons, dashes, and exclamation marks.",
      },
      {
        id: "tp-exam-ukpro-2",
        type: "typing",
        promptUk: "Наберіть короткий опис помилки для команди.",
        promptEn: "Type the short bug note for the team.",
        text: "Кроки відтворення: відкрити профіль, зберегти зміни й оновити сторінку — стан форми має зберегтися.",
        layout: "uk",
        targetWpm: 40,
        explanationUk: "Перевіряє витривалість на структурованому технічному описі українською.",
        explanationEn: "Checks stamina on structured technical writing in Ukrainian.",
      },
      {
        id: "tp-exam-ukpro-3",
        type: "mcq",
        promptUk: "Що найбільше впливає на збереження точності в довгих українських абзацах?",
        promptEn: "What most helps preserve accuracy across long Ukrainian paragraphs?",
        options: [
          "Розслаблені зап'ястя, рівний темп і погляд на 1–2 слова вперед",
          "Максимальна швидкість на початку абзацу",
          "Часті паузи для перегляду клавіатури",
          "Пропуск тире та апострофів",
        ],
        optionsEn: [
          "Relaxed wrists, even tempo, and looking 1–2 words ahead",
          "Maximum sprint speed at the start of the paragraph",
          "Frequent pauses to look at the keyboard",
          "Skipping dashes and apostrophes",
        ],
        correctIndex: 0,
        explanationUk: "Комбінація ергономіки й читання наперед підтримує точність до останнього слова.",
        explanationEn: "Combining ergonomics with looking ahead sustains accuracy through the final word.",
      },
      {
        id: "tp-exam-ukpro-4",
        type: "match",
        promptUk: "Зіставте формат українського тексту з ключовим акцентом під час набору.",
        promptEn: "Match each Ukrainian text format to its key typing focus.",
        pairs: [
          { left: "Діловий лист", right: "Чиста пунктуація й вітальні формули" },
          { left: "Баг-репорт", right: "Точність кроків і двокрапок" },
          { left: "Коментар до PR", right: "Поєднання прози та технічних термінів" },
          { left: "Нотатки зустрічі", right: "Стабільний темп без відставання" },
        ],
        pairsEn: [
          { left: "Formal email", right: "Clean punctuation and greetings" },
          { left: "Bug report", right: "Accurate steps and colons" },
          { left: "PR comment", right: "Blending prose and technical terms" },
          { left: "Meeting notes", right: "Steady tempo without falling behind" },
        ],
        explanationUk: "Кожен робочий формат вимагає поєднання ритму й типографічної охайності.",
        explanationEn: "Every workplace format requires combining rhythm with typographic neatness.",
      },
    ],
  },
  "en-prose-engineering": {
    slug: "typing-exam-en-engineering",
    titleUk: "Контрольна: інженерна англійська проза",
    titleEn: "Unit exam: English engineering prose",
    baseXp: 40,
    difficulty: 4,
    isExam: true,
    passThreshold: 0.7,
    exercises: [
      {
        id: "tp-exam-eneng-1",
        type: "typing",
        promptUk: "Наберіть опис pull request із високою точністю.",
        promptEn: "Type the pull request summary with high accuracy.",
        text: "This PR adds request timeouts (5s), retries idempotent GET calls, and logs latency percentiles.",
        layout: "en",
        targetWpm: 45,
        explanationUk: "Перевіряє плавний перехід між англійською прозою, дужками та акронімами.",
        explanationEn: "Checks smooth transitions across English prose, parentheses, and acronyms.",
      },
      {
        id: "tp-exam-eneng-2",
        type: "typing",
        promptUk: "Наберіть запис таймлайну інциденту з точними мітками часу.",
        promptEn: "Type the incident timeline entry with accurate timestamps.",
        text: "09:12 p99 latency spiked to 1.8s; 09:16 rolled back release v3.1.4 and verified recovery.",
        layout: "en",
        targetWpm: 45,
        explanationUk: "Перевіряє точність на часових мітках, числах і версіях релізу.",
        explanationEn: "Checks accuracy on timestamps, metrics, and release versions.",
      },
      {
        id: "tp-exam-eneng-3",
        type: "mcq",
        promptUk: "Який цільовий рівень точності є стандартом для інженерної прози на довгій дистанції?",
        promptEn: "What target accuracy is the benchmark for sustained English engineering prose?",
        options: ["Щонайменше 97%", "Приблизно 80%", "65%, якщо WPM вище 100", "Точність не має значення"],
        optionsEn: ["At least 97%", "Around 80%", "65% if WPM is over 100", "Accuracy does not matter"],
        correctIndex: 0,
        explanationUk: "Точність ≥97% забезпечує високий чистий WPM і мінімум правок у документації та PR.",
        explanationEn: "Accuracy of 97%+ ensures high net WPM and minimal rework in docs and PRs.",
      },
      {
        id: "tp-exam-eneng-4",
        type: "match",
        promptUk: "Зіставте інженерний документ із типовою складністю під час друку.",
        promptEn: "Match each engineering document to its typical typing challenge.",
        pairs: [
          { left: "Incident timeline", right: "Часові мітки, відсотки й версії" },
          { left: "README", right: "Команди термінала та шляхи файлів" },
          { left: "PR description", right: "Поєднання прози та технічних ідентифікаторів" },
          { left: "Design RFC", right: "Витривалість на довгих абзацах" },
        ],
        pairsEn: [
          { left: "Incident timeline", right: "Timestamps, percentages, and versions" },
          { left: "README", right: "Terminal commands and file paths" },
          { left: "PR description", right: "Mixing prose and technical identifiers" },
          { left: "Design RFC", right: "Endurance across long paragraphs" },
        ],
        explanationUk: "Уміння тримати ритм на змішаних документах економить години щотижня.",
        explanationEn: "Keeping cadence across mixed technical documents saves hours every week.",
      },
    ],
  },
};

function enrichExistingExam(lesson: LessonContent): LessonContent {
  const existing = lesson.exercises.map((ex) => ({
    ...ex,
    explanationUk:
      ex.explanationUk ??
      "Контрольна вправа перевіряє стабільну точність (≥97%) і рівний ритм без погляду на клавіатуру.",
    explanationEn:
      ex.explanationEn ??
      "This checkpoint drill tests sustained accuracy (≥97%) and even rhythm without looking down.",
  }));

  if (existing.length >= 4) {
    return { ...lesson, exercises: existing };
  }

  const isDev = lesson.slug.includes("dev-");
  const isStamina = lesson.slug.includes("stamina");
  const extra: Exercise[] = [
    {
      id: lesson.slug + "-drill2",
      type: "typing",
      promptUk: isDev
        ? "Наберіть додатковий фрагмент коду та прапорців CLI без помилок."
        : isStamina
          ? "Наберіть контрольний абзац українською у рівному темпі."
          : "Наберіть контрольний рядок із пунктуацією, використовуючи протилежний Shift.",
      promptEn: isDev
        ? "Type the additional code and CLI flags snippet without errors."
        : isStamina
          ? "Type the Ukrainian stamina passage at an even tempo."
          : "Type the punctuation checkpoint line using the opposite-hand Shift.",
      text: isDev
        ? "curl -sS https://api.eduforge.dev/health | jq '.status == \"ok\"'"
        : isStamina
          ? "Стабільна точність на довгій дистанції формується тоді, коли ви зберігаєте спокійний ритм від першого до останнього слова."
          : 'Check the quote: "Accuracy first, speed second!" — ready? Let\'s ship.',
      layout: isStamina ? "uk" : "en",
      targetWpm: isDev ? 42 : 40,
      explanationUk: "Другий контрольний текст перевіряє перенесення навички на інший набір символів.",
      explanationEn: "The second checkpoint text tests transfer of the skill to another character set.",
    },
    {
      id: lesson.slug + "-mcq",
      type: "mcq",
      promptUk: isDev
        ? "Яка техніка найкраще захищає правий мізинець на дужках і символах коду?"
        : "Який показник є головним критерієм якісного проходження контрольного тексту?",
      promptEn: isDev
        ? "Which technique best protects your right pinky on code brackets and symbols?"
        : "Which metric is the primary criterion for passing a typing checkpoint cleanly?",
      options: isDev
        ? [
            "Лівий Shift + легкий дотик і повернення на домашній ряд",
            "Правий Shift тією самою рукою",
            "Сильніший удар по клавішах",
            "Перехід на Caps Lock",
          ]
        : [
            "Точність ≥97% за рівного ритму",
            "Максимальний пік WPM навіть із 20% помилок",
            "Кількість натискань Backspace",
            "Швидкість лише на першому слові",
          ],
      optionsEn: isDev
        ? [
            "Left Shift + light touch and home-row return",
            "Right Shift with the same hand",
            "Hitting keys harder",
            "Switching to Caps Lock",
          ]
        : [
            "≥97% accuracy with an even rhythm",
            "Peak raw WPM even with 20% errors",
            "Number of Backspace presses",
            "Speed only on the first word",
          ],
      correctIndex: 0,
      explanationUk: isDev
        ? "Протилежний Shift і легке повернення знімають втому й зменшують синтаксичні помилки."
        : "Висока точність і рівний ритм визначають реальну продуктивність сліпого друку.",
      explanationEn: isDev
        ? "Opposite-hand Shift and light return reduce fatigue and syntax typos."
        : "High accuracy and even rhythm determine real-world touch-typing productivity.",
    },
    {
      id: lesson.slug + "-match",
      type: "match",
      ...(isDev ? MATCH_TEMPLATES[3]! : MATCH_TEMPLATES[2]!),
    },
  ];

  return {
    ...lesson,
    exercises: [...existing, ...extra],
  };
}

function enrichRegularLesson(unitSlug: string, lesson: LessonContent, indexInUnit: number): LessonContent {
  const focus = detectFocus(unitSlug, lesson);
  const conceptSpec = CONCEPT_BY_FOCUS[focus];

  const baseExercises: Exercise[] = lesson.exercises.map((ex) => {
    if (ex.explanationUk && ex.explanationEn) return ex;
    if (ex.type === "concept") {
      return {
        ...ex,
        explanationUk: conceptSpec.explanationUk,
        explanationEn: conceptSpec.explanationEn,
      };
    }
    return {
      ...ex,
      explanationUk:
        "Урок «" +
        lesson.titleUk +
        "»: тримайте пальці на домашньому ряді, зберігайте рівний ритм і точність ≥97%. " +
        conceptSpec.explanationUk,
      explanationEn:
        'Lesson "' +
        (lesson.titleEn ?? lesson.titleUk) +
        '": keep fingers anchored on home row, maintain even rhythm and ≥97% accuracy. ' +
        conceptSpec.explanationEn,
    };
  });

  const hasConcept = baseExercises.some((e) => e.type === "concept");
  const exercises: Exercise[] = [];

  if (!hasConcept) {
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

  if (countAssessments() < 3) {
    const bank = MCQ_BY_FOCUS[focus];
    const tpl = bank[indexInUnit % bank.length]!;
    exercises.push({
      id: lesson.slug + "-tech-mcq",
      type: "mcq",
      promptUk: tpl.promptUk,
      promptEn: tpl.promptEn,
      options: tpl.options,
      optionsEn: tpl.optionsEn,
      correctIndex: tpl.correctIndex,
      explanationUk: tpl.explanationUk,
      explanationEn: tpl.explanationEn,
    });
  }

  if (countAssessments() < 3) {
    const explainSpec = EXPLAIN_LESSONS[lesson.slug];
    if (explainSpec) {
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
    } else if (indexInUnit % 3 === 1) {
      const matchIdx =
        focus === "uk_home" || focus === "words_prose_uk" || focus === "uk_pro"
          ? 1
          : focus === "code_syntax" || focus === "cli_docs"
            ? 3
            : focus === "en_home"
              ? 0
              : 2;
      const mt = MATCH_TEMPLATES[matchIdx]!;
      exercises.push({
        id: lesson.slug + "-tech-match",
        type: "match",
        promptUk: mt.promptUk,
        promptEn: mt.promptEn,
        pairs: mt.pairs,
        pairsEn: mt.pairsEn,
        explanationUk: mt.explanationUk,
        explanationEn: mt.explanationEn,
      });
    } else {
      const drill = SECONDARY_DRILL_BY_FOCUS[focus];
      exercises.push({
        id: lesson.slug + "-drill-reinforce",
        type: "typing",
        promptUk: drill.promptUk,
        promptEn: drill.promptEn,
        text: drill.text,
        layout: drill.layout,
        targetWpm: drill.targetWpm,
        explanationUk: drill.explanationUk,
        explanationEn: drill.explanationEn,
      });
    }
  }

  return {
    ...lesson,
    exercises,
  };
}

export function expandTypingDepth(course: CourseContent): CourseContent {
  const units: UnitContent[] = course.units.map((unit) => {
    const lessons = unit.lessons.map((lesson, idx) =>
      lesson.isExam ? enrichExistingExam(lesson) : enrichRegularLesson(unit.slug, lesson, idx),
    );
    const hasExam = lessons.some((l) => l.isExam);
    const newExam = !hasExam ? NEW_UNIT_EXAMS[unit.slug] : undefined;
    return {
      ...unit,
      lessons: newExam ? [...lessons, newExam] : lessons,
    };
  });

  return {
    ...course,
    units,
  };
}
