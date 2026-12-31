import type { CourseContent, Exercise, LessonContent, UnitContent } from "../types.js";

type UnitConcept = {
  promptUk: string;
  promptEn: string;
  bodyUk: string;
  bodyEn: string;
  keyPointsUk: string[];
  keyPointsEn: string[];
  explanationUk: string;
  explanationEn: string;
};

const LOGIC_CONCEPTS: Record<string, UnitConcept> = {
  sequences: {
    promptUk: "Як знаходити правило числової або літерної послідовності",
    promptEn: "How to find the rule of a number or letter sequence",
    bodyUk:
      "Перевіряйте послідовність у чіткому порядку: спочатку перші різниці (a_{n+1} - a_n), далі відношення (a_{n+1} / a_n), потім другі різниці або суму попередніх елементів (Фібоначчі).",
    bodyEn:
      "Inspect a sequence in a fixed order: first differences (a_{n+1} - a_n), then ratios (a_{n+1} / a_n), then second differences or sums of prior terms (Fibonacci).",
    keyPointsUk: [
      "Сталий крок (+d) → арифметична прогресія",
      "Сталий множник (×r) → геометрична прогресія",
      "Зростаючі різниці (+1, +2, +3…) → квадратична або трикутна послідовність",
    ],
    keyPointsEn: [
      "Constant step (+d) → arithmetic progression",
      "Constant ratio (×r) → geometric progression",
      "Growing differences (+1, +2, +3…) → quadratic or triangular sequence",
    ],
    explanationUk: "Системна перевірка різниць і відношень виявляє правило без вгадування.",
    explanationEn: "Systematic difference and ratio checks reveal the rule without guessing.",
  },
  patterns: {
    promptUk: "Виявлення візуальних і структурних патернів",
    promptEn: "Detecting structural and matrix patterns",
    bodyUk:
      "У матрицях і задачах «зайвий елемент» виділяйте інваріант: кількість елементів, симетрію, парність, категорію або правило перетворення вздовж рядків і стовпців.",
    bodyEn:
      "In matrices and odd-one-out puzzles, isolate the invariant: count, symmetry, parity, category, or the row/column transformation rule.",
    keyPointsUk: [
      "У матриці 2×2 перевіряйте перетворення і по рядку, і по стовпцю",
      "У «зайвому» шукайте властивість, спільну рівно для трьох із чотирьох варіантів",
      "Перевіряйте гіпотезу на всіх елементах, а не лише на перших двох",
    ],
    keyPointsEn: [
      "In a 2×2 matrix, verify the transformation across both rows and columns",
      "In odd-one-out, find a property shared by exactly three of four items",
      "Test your hypothesis against every element, not just the first two",
    ],
    explanationUk: "Пошук чіткої спільної ознаки відсікає поверхневі асоціації.",
    explanationEn: "Finding an explicit shared property eliminates superficial guesses.",
  },
  verbal: {
    promptUk: "Вербальні аналогії, умови та ранжування",
    promptEn: "Verbal analogies, conditions, and ranking",
    bodyUk:
      "В аналогіях сформулюйте точний зв'язок у реченні («A є інструментом для B»). У задачах на ранжування будуйте лінійний ланцюжок «більше → менше» без пропусків.",
    bodyEn:
      "In analogies, state the exact relation in a sentence ('A is the tool for B'). In ranking puzzles, build an explicit ordered chain from highest to lowest.",
    keyPointsUk: [
      "Зберігайте напрямок зв'язку (частина→ціле не дорівнює ціле→частина)",
      "У ранжуванні записуйте нерівності: A > B, B > C ⇒ A > C (транзитивність)",
      "Не додавайте припущень, яких немає в умові",
    ],
    keyPointsEn: [
      "Preserve relation direction (part→whole differs from whole→part)",
      "Write explicit inequalities in ranking: A > B, B > C ⇒ A > C (transitivity)",
      "Never introduce assumptions missing from the premises",
    ],
    explanationUk: "Явне формулювання зв'язку або ланцюжка нерівностей гарантує точний висновок.",
    explanationEn: "Explicitly stating the relation or inequality chain guarantees a valid conclusion.",
  },
  mixed: {
    promptUk: "Комбіноване логічне мислення",
    promptEn: "Mixed logical reasoning",
    bodyUk:
      "У змішаних задачах перший крок — визначити тип задачі (числове правило, категорія, силогізм чи умова), а другий — перевірити кандидата проти кожного факту з умови.",
    bodyEn:
      "In mixed puzzles, step one is classifying the problem (numeric rule, category, syllogism, or constraint), and step two is verifying the candidate against every clue.",
    keyPointsUk: [
      "Спочатку класифікуйте задачу, потім обирайте інструмент",
      "Перевіряйте альтернативні варіанти методом виключення",
      "Контролюйте крайні випадки та заперечення в умові",
    ],
    keyPointsEn: [
      "Classify the puzzle first, then choose the right method",
      "Eliminate distractors systematically",
      "Watch for negations and boundary cases in the prompt",
    ],
    explanationUk: "Уміння перемикати інструмент під тип задачі — основа універсальної логіки.",
    explanationEn: "Switching tools to match the puzzle type is the core of versatile reasoning.",
  },
  advanced: {
    promptUk: "Графи, комбінаторика, оптимізація та ймовірність",
    promptEn: "Graphs, combinatorics, optimization, and probability",
    bodyUk:
      "Складні логічні задачі розкладаються на базові моделі: правило добутку в комбінаториці, дерева шляхів у графах, порівняння вартості альтернатив і підрахунок сприятливих випадків.",
    bodyEn:
      "Advanced puzzles reduce to clean models: the product rule in combinatorics, path trees in graphs, payoff comparison in optimization, and counting favorable outcomes.",
    keyPointsUk: [
      "Правило добутку: незалежні вибори перемножуються (m × n)",
      "У графах перевіряйте зв'язність і степені вершин",
      "В оптимізації порівнюйте граничний виграш кожного кроку",
    ],
    keyPointsEn: [
      "Product rule: independent choices multiply (m × n)",
      "In graphs, inspect connectivity and vertex degrees",
      "In optimization, compare the marginal gain of each choice",
    ],
    explanationUk: "Формалізація задачі в просту модель знімає когнітивне перевантаження.",
    explanationEn: "Formalizing a puzzle into a simple model removes cognitive overload.",
  },
  deduction: {
    promptUk: "Дедукція, силогізми та операції з множинами",
    promptEn: "Deduction, syllogisms, and set operations",
    bodyUk:
      "Дедуктивний висновок є істинним лише тоді, коли він обов'язково випливає із засновків без жодного контрприкладу. Діаграми Ейлера–Венна миттєво показують перетини й підмножини.",
    bodyEn:
      "A deductive conclusion is valid only if it follows necessarily from the premises with zero counterexamples. Euler/Venn diagrams immediately expose overlaps and subsets.",
    keyPointsUk: [
      "Із «Усі A є B» НЕ випливає «Усі B є A»",
      "Формула включення-виключення: |A ∪ B| = |A| + |B| - |A ∩ B|",
      "Один контрприклад спростовує загальне твердження",
    ],
    keyPointsEn: [
      "'All A are B' does NOT imply 'All B are A'",
      "Inclusion-exclusion: |A ∪ B| = |A| + |B| - |A ∩ B|",
      "A single counterexample disproves a universal claim",
    ],
    explanationUk: "Візуалізація множин і суворі правила виведення виключають типові помилки силогізмів.",
    explanationEn: "Set visualization and strict inference rules prevent classic syllogism errors.",
  },
  "multi-step-deductions": {
    promptUk: "Багатокрокова дедукція та матриці виключення",
    promptEn: "Multi-step deduction and elimination matrices",
    bodyUk:
      "Коли в задачі кілька обмежень, фіксуйте факти в таблиці або графі залежностей. Починайте з найжорсткіших обмежень, які одразу відсікають найбільше варіантів.",
    bodyEn:
      "When a puzzle has multiple constraints, record facts in an elimination grid or dependency graph. Start with the tightest constraint that eliminates the most options.",
    keyPointsUk: [
      "Починайте з прямих заборон і унікальних позицій",
      "У задачах про лицарів і брехунів перевіряйте обидві гіпотези на суперечність",
      "У плануванні спочатку виконуються задачі без незавершених залежностей",
    ],
    keyPointsEn: [
      "Start from direct exclusions and unique positions",
      "In knights-and-knaves, test both truth assignments for contradiction",
      "In scheduling, tasks with zero unmet dependencies go first",
    ],
    explanationUk: "Таблиця виключення не дає загубити проміжні висновки у багатоходових задачах.",
    explanationEn: "An elimination grid prevents losing intermediate deductions in multi-step puzzles.",
  },
  "invariants-debugging-logic": {
    promptUk: "Інваріанти стану, контрприклади та діагностика багів",
    promptEn: "State invariants, counterexamples, and bug triage",
    bodyUk:
      "Інваріант — це властивість, яка залишається істинною після кожного кроку алгоритму. У діагностиці багів кожен тест має спростовувати принаймні половину активних гіпотез.",
    bodyEn:
      "An invariant is a property that remains true after every step of an algorithm. In bug triage, each diagnostic check should falsify at least half of the remaining hypotheses.",
    keyPointsUk: [
      "Перевіряйте інваріант до початку, після кожного кроку і на межах (0, порожній список)",
      "Порушення інваріанта вказує точне місце дефекту",
      "Двійковий пошук гіпотез знаходить причину за O(log N) перевірок",
    ],
    keyPointsEn: [
      "Check invariants at init, after every step, and on boundaries (0, empty input)",
      "A broken invariant pinpoints where the defect occurs",
      "Halving hypotheses isolates root cause in O(log N) checks",
    ],
    explanationUk: "Інваріанти та систематичне відсікання гіпотез роблять відладку детермінованою.",
    explanationEn: "Invariants and systematic hypothesis elimination make debugging deterministic.",
  },
  propositional: {
    promptUk: "Пропозиційна логіка: таблиці істинності, Де Морган, контрапозиція",
    promptEn: "Propositional logic: truth tables, De Morgan, contraposition",
    bodyUk:
      "Пропозиційна логіка оперує істинністю висловлювань через ¬, ∧, ∨, →, ↔. Закони Де Моргана: ¬(A ∧ B) ≡ (¬A ∨ ¬B) та ¬(A ∨ B) ≡ (¬A ∧ ¬B). Імплікація A → B еквівалентна контрапозиції ¬B → ¬A.",
    bodyEn:
      "Propositional logic evaluates statements via ¬, ∧, ∨, →, ↔. De Morgan's laws: ¬(A ∧ B) ≡ (¬A ∨ ¬B) and ¬(A ∨ B) ≡ (¬A ∧ ¬B). Implication A → B is equivalent to its contrapositive ¬B → ¬A.",
    keyPointsUk: [
      "A → B хибна лише коли A істинне, а B хибне",
      "Контрапозиція (¬B → ¬A) завжди еквівалентна A → B; обернене (B → A) — ні",
      "Тавтологія істинна на всіх рядках таблиці істинності (2^n рядків для n змінних)",
    ],
    keyPointsEn: [
      "A → B is false only when A is true and B is false",
      "Contrapositive (¬B → ¬A) is always equivalent to A → B; converse (B → A) is not",
      "A tautology is true on all 2^n rows of the truth table",
    ],
    explanationUk: "Точні еквівалентності дозволяють безпомилково спрощувати складні умови в коді й аргументах.",
    explanationEn: "Exact equivalences let you simplify complex conditions in code and arguments without errors.",
  },
  fallacies: {
    promptUk: "Розпізнавання логічних помилок (fallacies)",
    promptEn: "Spotting logical fallacies",
    bodyUk:
      "Логічна помилка виникає, коли висновок спирається не на валідний зв'язок із доказами, а на підміну тези (опудало), атаку на особу (ad hominem), хибну дилему або плутання кореляції з причиною.",
    bodyEn:
      "A logical fallacy occurs when a conclusion relies on distorting a claim (straw man), attacking the person (ad hominem), a false dilemma, or mistaking correlation for causation instead of valid evidence.",
    keyPointsUk: [
      "Ad hominem атакує автора замість аргументу",
      "Хибна дилема зводить спектр варіантів до двох крайнощів",
      "Post hoc: «після цього» не означає «внаслідок цього»",
    ],
    keyPointsEn: [
      "Ad hominem attacks the speaker instead of the argument",
      "False dilemma collapses a spectrum of options into two extremes",
      "Post hoc: 'after this' does not prove 'because of this'",
    ],
    explanationUk: "Уміння називати помилку в аргументі захищає рішення від маніпуляцій.",
    explanationEn: "Naming a fallacy protects your decisions from persuasive but invalid arguments.",
  },
  probability: {
    promptUk: "Ймовірність, умовна ймовірність, Байєс і маточікування",
    promptEn: "Probability, conditional probability, Bayes, and expected value",
    bodyUk:
      "Ймовірність події P(A) = сприятливі / усі рівноймовірні. Умовна ймовірність звужує простір подій до умови B. Математичне сподівання E[X] = Σ x_i · P(x_i) дає середній довгостроковий результат.",
    bodyEn:
      "Probability P(A) = favorable / total equally likely outcomes. Conditional probability narrows the sample space to condition B. Expected value E[X] = Σ x_i · P(x_i) gives the long-run average.",
    keyPointsUk: [
      "Не плутайте P(A|B) і P(B|A) — завжди враховуйте базову частоту (base rate)",
      "Для незалежних подій P(A і B) = P(A) · P(B)",
      "Маточікування зважує кожен виграш або втрату на його ймовірність",
    ],
    keyPointsEn: [
      "Never confuse P(A|B) with P(B|A)—always account for the base rate",
      "For independent events, P(A and B) = P(A) · P(B)",
      "Expected value weights every outcome by its probability",
    ],
    explanationUk: "Кількісна інтуїція ймовірності та маточікування запобігає дорогим помилкам в оцінці ризиків.",
    explanationEn: "Quantitative intuition for probability and expected value prevents costly risk misjudgments.",
  },
  "graphs-invariants": {
    promptUk: "Графи, лема про рукостискання, парність і контрприклади",
    promptEn: "Graphs, handshaking lemma, parity, and counterexamples",
    bodyUk:
      "У будь-якому неорієнтованому графі сума степенів усіх вершин дорівнює 2|E| (лема про рукостискання), тому кількість вершин непарного степеня завжди парна. Інваріанти та парність миттєво доводять неможливість переходу.",
    bodyEn:
      "In any undirected graph, the sum of all vertex degrees equals 2|E| (handshaking lemma), so the count of odd-degree vertices is always even. Invariants and parity immediately prove impossibility.",
    keyPointsUk: [
      "Σ deg(v) = 2|E|, де |E| — кількість ребер",
      "Якщо інваріант початкового й кінцевого станів різний — перехід неможливий",
      "Один валідний контрприклад повністю спростовує гіпотезу «для всіх»",
    ],
    keyPointsEn: [
      "Σ deg(v) = 2|E|, where |E| is the number of edges",
      "If start and target states have different invariant values, no transition exists",
      "One valid counterexample completely refutes a 'for all' conjecture",
    ],
    explanationUk: "Інваріанти й підрахунок степенів вирішують задачі, де перебір неможливий.",
    explanationEn: "Invariants and degree counting solve puzzles where brute-force search fails.",
  },
  quantifiers: {
    promptUk: "Квантори ∀ (для всіх) і ∃ (існує) та їх заперечення",
    promptEn: "Quantifiers ∀ (for all) and ∃ (exists) and their negations",
    bodyUk:
      "Заперечення змінює квантор і заперечує предикат: ¬(∀x P(x)) ≡ ∃x ¬P(x), а ¬(∃x P(x)) ≡ ∀x ¬P(x). Порядок кванторів критичний: ∀x ∃y не еквівалентно ∃y ∀x.",
    bodyEn:
      "Negation flips the quantifier and negates the predicate: ¬(∀x P(x)) ≡ ∃x ¬P(x), and ¬(∃x P(x)) ≡ ∀x ¬P(x). Quantifier order matters: ∀x ∃y is not equivalent to ∃y ∀x.",
    keyPointsUk: [
      "Щоб спростувати «усі X мають P», достатньо одного X без P",
      "Порядок ∀x ∃y дозволяє різним x мати різні y; ∃y ∀x вимагає один спільний y",
      "На порожній множині твердження ∀x P(x) є вакуумно істинним",
    ],
    keyPointsEn: [
      "To refute 'all X have P', one X without P suffices",
      "∀x ∃y allows different y per x; ∃y ∀x demands one shared y for all x",
      "Over an empty domain, ∀x P(x) is vacuously true",
    ],
    explanationUk: "Точна робота з кванторами критична для специфікацій, SQL-запитів і тестів.",
    explanationEn: "Precision with quantifiers is essential for specs, SQL queries, and tests.",
  },
  "necessary-sufficient": {
    promptUk: "Необхідні та достатні умови, еквівалентність і приховані припущення",
    promptEn: "Necessary and sufficient conditions, iff, and hidden assumptions",
    bodyUk:
      "У твердженні «якщо P, то Q» (P → Q): P є достатньою умовою для Q, а Q є необхідною умовою для P. «Тоді і лише тоді» (P ↔ Q) означає одночасно необхідність і достатність.",
    bodyEn:
      "In 'if P, then Q' (P → Q): P is sufficient for Q, while Q is necessary for P. 'If and only if' (P ↔ Q) requires both directions.",
    keyPointsUk: [
      "Достатня умова гарантує результат (P ⇒ Q)",
      "Необхідна умова обов'язкова, але сама по собі може не гарантувати результат",
      "Посилення засновку звужує область, посилення висновку робить твердження сміливішим",
    ],
    keyPointsEn: [
      "A sufficient condition guarantees the outcome (P ⇒ Q)",
      "A necessary condition is required, though alone it may not guarantee the outcome",
      "Strengthening a conclusion makes a claim harder to prove; weakening makes it safer",
    ],
    explanationUk: "Розрізнення необхідного й достатнього прибирає найпоширеніші помилки у вимогах і доказах.",
    explanationEn: "Separating necessary from sufficient eliminates the most common errors in specs and proofs.",
  },
};

type NumericSpec = {
  promptUk: string;
  promptEn: string;
  target: number;
  unit?: string;
  explanationUk: string;
  explanationEn: string;
};

// One verified numeric artifact per unit (fixes unitsWithoutArtifact: 14 -> 0 AND adds quantitative practice!)
const UNIT_NUMERIC: Record<string, NumericSpec> = {
  sequences: {
    promptUk: "Знайдіть наступне число в послідовності: 4, 9, 16, 25, 36, ?",
    promptEn: "Find the next number in the sequence: 4, 9, 16, 25, 36, ?",
    target: 49,
    explanationUk: "Це квадрати натуральних чисел: 2²=4, 3²=9, 4²=16, 5²=25, 6²=36, отже 7² = 49.",
    explanationEn: "These are consecutive squares: 2²=4, 3²=9, 4²=16, 5²=25, 6²=36, so 7² = 49.",
  },
  patterns: {
    promptUk: "У матриці 2×2 верхній рядок: 3 → 12, нижній рядок: 5 → ? (множення на те саме число).",
    promptEn: "In a 2×2 matrix, top row is 3 → 12, bottom row is 5 → ? (same multiplicative rule).",
    target: 20,
    explanationUk: "Правило рядка — множення на 4 (3 × 4 = 12), тому 5 × 4 = 20.",
    explanationEn: "The row rule is multiply by 4 (3 × 4 = 12), so 5 × 4 = 20.",
  },
  verbal: {
    promptUk: "У черзі 5 осіб: Аня випереджає Бориса, Борис попереду Віри, Віра попереду Гліба, Гліб попереду Даші. Яке місце посідає Віра (рахуючи з 1)?",
    promptEn: "In a 5-person line: Anna is ahead of Boris, Boris ahead of Vera, Vera ahead of Gleb, Gleb ahead of Dasha. What position is Vera (counting from 1)?",
    target: 3,
    explanationUk: "Транзитивний ланцюжок: 1-Аня, 2-Борис, 3-Віра, 4-Гліб, 5-Даша. Віра на 3-му місці.",
    explanationEn: "The transitive chain is 1-Anna, 2-Boris, 3-Vera, 4-Gleb, 5-Dasha. Vera is 3rd.",
  },
  mixed: {
    promptUk: "У класі 18 учнів знають Python, 12 знають SQL, а 5 знають обидві мови. Скільки учнів знають хоча б одну з цих двох мов?",
    promptEn: "In a class, 18 students know Python, 12 know SQL, and 5 know both. How many know at least one of the two?",
    target: 25,
    explanationUk: "За формулою включення-виключення: |A ∪ B| = 18 + 12 - 5 = 25.",
    explanationEn: "By inclusion-exclusion: |A ∪ B| = 18 + 12 - 5 = 25.",
  },
  advanced: {
    promptUk: "Скільки різних паролів із 2 символів можна скласти, якщо перший символ — одна з 4 літер, а другий — одна з 5 цифр?",
    promptEn: "How many distinct 2-character codes exist if the first character is one of 4 letters and the second is one of 5 digits?",
    target: 20,
    explanationUk: "За правилом добутку незалежних виборів: 4 × 5 = 20.",
    explanationEn: "By the product rule for independent choices: 4 × 5 = 20.",
  },
  deduction: {
    promptUk: "У множині A є 14 елементів, у B — 10 елементів, а в перетині A ∩ B — 4 елементи. Скільки елементів у об'єднанні A ∪ B?",
    promptEn: "Set A has 14 elements, set B has 10 elements, and A ∩ B has 4 elements. How many elements are in A ∪ B?",
    target: 20,
    explanationUk: "|A ∪ B| = |A| + |B| - |A ∩ B| = 14 + 10 - 4 = 20.",
    explanationEn: "|A ∪ B| = |A| + |B| - |A ∩ B| = 14 + 10 - 4 = 20.",
  },
  "multi-step-deductions": {
    promptUk: "У коробці лежать шкарпетки 4 кольорів. Яку мінімальну кількість шкарпеток треба витягти наосліп, щоб гарантовано мати хоча б одну пару однакового кольору?",
    promptEn: "A box holds socks of 4 colors. What is the minimum number of socks you must draw blindly to guarantee at least one matching pair?",
    target: 5,
    explanationUk: "За принципом Діріхле (pigeonhole): 4 шкарпетки можуть бути різних кольорів, а 5-та гарантовано повторить один із 4 кольорів.",
    explanationEn: "By the pigeonhole principle: 4 socks can all differ, so the 5th must match one of the 4 colors.",
  },
  "invariants-debugging-logic": {
    promptUk: "Є 16 підозрюваних комітів у лінійній історії (git bisect). Яка максимальна кількість перевірок потрібна двійковому пошуку, щоб знайти перший зламаний коміт?",
    promptEn: "There are 16 candidate commits in a linear history (git bisect). What is the maximum number of checks binary search needs to isolate the first bad commit?",
    target: 4,
    explanationUk: "Кожна перевірка ділить діапазон навпіл: log₂(16) = 4 перевірки.",
    explanationEn: "Each check halves the search space: log₂(16) = 4 checks.",
  },
  propositional: {
    promptUk: "Скільки рядків має повна таблиця істинності для формули з 4 незалежними булевими змінними (A, B, C, D)?",
    promptEn: "How many rows are in a complete truth table for a formula with 4 independent boolean variables (A, B, C, D)?",
    target: 16,
    explanationUk: "Кожна змінна має 2 значення (T/F), отже всього 2⁴ = 16 комбінацій.",
    explanationEn: "Each variable takes 2 truth values (T/F), giving 2⁴ = 16 rows.",
  },
  fallacies: {
    promptUk: "У вибірці зі 100 користувачів 60 натиснули банер і 40 ні. Якщо хтось робить висновок про всіх 100 лише за 2 відгуками, скільки користувачів залишилися поза увагою?",
    promptEn: "In a sample of 100 users, someone generalizes from just 2 anecdotes. How many users in the sample were ignored?",
    target: 98,
    explanationUk: "Анекдотичний доказ спирається на 2 випадки та ігнорує 100 - 2 = 98 спостережень.",
    explanationEn: "Anecdotal reasoning relies on 2 cases and ignores 100 - 2 = 98 observations.",
  },
  probability: {
    promptUk: "Гра дає +20 балів з ймовірністю 0.5 і 0 балів з ймовірністю 0.5. Чому дорівнює математичне сподівання (expected value) виграшу?",
    promptEn: "A game awards +20 points with probability 0.5 and 0 points with probability 0.5. What is the expected value?",
    target: 10,
    explanationUk: "E[X] = 20 × 0.5 + 0 × 0.5 = 10 балів.",
    explanationEn: "E[X] = 20 × 0.5 + 0 × 0.5 = 10 points.",
  },
  "graphs-invariants": {
    promptUk: "У неорієнтованому графі рівно 7 ребер. Чому дорівнює сума степенів усіх його вершин?",
    promptEn: "An undirected graph has exactly 7 edges. What is the sum of the degrees of all its vertices?",
    target: 14,
    explanationUk: "За лемою про рукостискання Σ deg(v) = 2|E| = 2 × 7 = 14.",
    explanationEn: "By the handshaking lemma, Σ deg(v) = 2|E| = 2 × 7 = 14.",
  },
  quantifiers: {
    promptUk: "На множині з 5 чисел {2, 4, 6, 8, 9} перевіряють твердження «∀x: x парне». Скільки контрприкладів у цій множині спростовують твердження?",
    promptEn: "On the set {2, 4, 6, 8, 9}, we test '∀x: x is even'. How many counterexamples in this set refute the claim?",
    target: 1,
    explanationUk: "Лише число 9 є непарним, отже є 1 контрприклад — і цього вже достатньо для спростування ∀x.",
    explanationEn: "Only 9 is odd, giving 1 counterexample—which already refutes the universal claim.",
  },
  "necessary-sufficient": {
    promptUk: "Для числа n розглянемо умову «n кратне 6» (достатня для парності). Скільки парних чисел серед {1, 2, 3, 4, 5, 6} НЕ кратні 6 (показуючи, що кратність 6 не є необхідною для парності)?",
    promptEn: "Among {1, 2, 3, 4, 5, 6}, how many even numbers are NOT multiples of 6 (showing divisibility by 6 is not necessary for being even)?",
    target: 2,
    explanationUk: "Парні числа в множині — {2, 4, 6}; з них 2 і 4 (два числа) не кратні 6.",
    explanationEn: "The even numbers are {2, 4, 6}; 2 and 4 (two numbers) are not divisible by 6.",
  },
};

const LOGIC_MATCH_TEMPLATES = [
  {
    promptUk: "Зіставте закон пропозиційної логіки з його еквівалентною формою.",
    promptEn: "Match each propositional logic law to its equivalent form.",
    pairs: [
      { left: "¬(A ∧ B)", right: "¬A ∨ ¬B (Де Морган)" },
      { left: "¬(A ∨ B)", right: "¬A ∧ ¬B (Де Морган)" },
      { left: "A → B", right: "¬B → ¬A (контрапозиція)" },
      { left: "A ↔ B", right: "(A → B) ∧ (B → A)" },
    ],
    pairsEn: [
      { left: "¬(A ∧ B)", right: "¬A ∨ ¬B (De Morgan)" },
      { left: "¬(A ∨ B)", right: "¬A ∧ ¬B (De Morgan)" },
      { left: "A → B", right: "¬B → ¬A (contrapositive)" },
      { left: "A ↔ B", right: "(A → B) ∧ (B → A)" },
    ],
    explanationUk: "Знання еквівалентностей Де Моргана та контрапозиції дозволяє безпомилково перетворювати логічні умови.",
    explanationEn: "Knowing De Morgan and contraposition lets you transform logical conditions safely.",
  },
  {
    promptUk: "Зіставте логічну помилку з її описом.",
    promptEn: "Match each logical fallacy to its definition.",
    pairs: [
      { left: "Ad hominem", right: "Атака на автора замість його аргументу" },
      { left: "Straw man", right: "Спотворення позиції опонента для легкої критики" },
      { left: "False dilemma", right: "Штучне зведення вибору до двох крайнощів" },
      { left: "Post hoc", right: "«Після цього» подається як «внаслідок цього»" },
    ],
    pairsEn: [
      { left: "Ad hominem", right: "Attacking the person instead of the argument" },
      { left: "Straw man", right: "Distorting an opponent's claim to attack it easily" },
      { left: "False dilemma", right: "Artificially reducing options to two extremes" },
      { left: "Post hoc", right: "Treating 'after this' as 'because of this'" },
    ],
    explanationUk: "Точна класифікація помилок допомагає швидко перевіряти якість аргументації.",
    explanationEn: "Classifying fallacies accurately helps audit argument quality quickly.",
  },
  {
    promptUk: "Зіставте квантор або умову з точним логічним значенням.",
    promptEn: "Match each quantifier or condition type to its exact logical meaning.",
    pairs: [
      { left: "¬(∀x P(x))", right: "∃x ¬P(x) (знайдеться контрприклад)" },
      { left: "¬(∃x P(x))", right: "∀x ¬P(x) (жоден не має P)" },
      { left: "P достатня для Q", right: "Якщо P, то Q (P → Q)" },
      { left: "Q необхідна для P", right: "Без Q не може бути P (P → Q)" },
    ],
    pairsEn: [
      { left: "¬(∀x P(x))", right: "∃x ¬P(x) (at least one counterexample)" },
      { left: "¬(∃x P(x))", right: "∀x ¬P(x) (none satisfies P)" },
      { left: "P is sufficient for Q", right: "If P, then Q (P → Q)" },
      { left: "Q is necessary for P", right: "Without Q, P cannot hold (P → Q)" },
    ],
    explanationUk: "Заперечення кванторів і зв'язок необхідності/достатності — фундамент формального мислення.",
    explanationEn: "Quantifier negation and necessary/sufficient distinctions underpin formal reasoning.",
  },
  {
    promptUk: "Зіставте тип послідовності або моделі з її ключовою властивістю.",
    promptEn: "Match each sequence or reasoning model to its defining property.",
    pairs: [
      { left: "Арифметична прогресія", right: "Стала різниця між сусідніми членами" },
      { left: "Геометрична прогресія", right: "Сталий множник між сусідніми членами" },
      { left: "Принцип Діріхле", right: "n+1 об'єктів у n шухлядах ⇒ пара в одній" },
      { left: "Лема про рукостискання", right: "Сума степенів вершин = 2 × кількість ребер" },
    ],
    pairsEn: [
      { left: "Arithmetic sequence", right: "Constant difference between consecutive terms" },
      { left: "Geometric sequence", right: "Constant ratio between consecutive terms" },
      { left: "Pigeonhole principle", right: "n+1 items in n boxes ⇒ at least two share a box" },
      { left: "Handshaking lemma", right: "Sum of vertex degrees = 2 × number of edges" },
    ],
    explanationUk: "Ці чотири базові закономірності покривають більшість дискретних і комбінаторних задач.",
    explanationEn: "These four core principles cover most discrete and combinatorial puzzles.",
  },
];

const LOGIC_ORDER_TEMPLATES = [
  {
    promptUk: "Впорядкуйте кроки системного розв'язання числової послідовності.",
    promptEn: "Order the steps for systematically solving a number sequence.",
    lines: [
      "1. Compute first differences between consecutive terms",
      "2. Check ratios if differences are not constant",
      "3. Check second differences or sums of prior terms",
      "4. Verify the rule on every given term before predicting the next",
    ],
    linesUk: [
      "1. Обчислити перші різниці між сусідніми членами",
      "2. Перевірити відношення, якщо різниці не сталі",
      "3. Перевірити другі різниці або суму попередніх членів",
      "4. Перевірити правило на всіх заданих елементах перед прогнозом",
    ],
    correct: [
      "1. Compute first differences between consecutive terms",
      "2. Check ratios if differences are not constant",
      "3. Check second differences or sums of prior terms",
      "4. Verify the rule on every given term before predicting the next",
    ],
    explanationUk: "Послідовна перевірка від простих різниць до складніших правил мінімізує помилки.",
    explanationEn: "Checking from simple differences up to higher-order rules minimizes mistakes.",
  },
  {
    promptUk: "Впорядкуйте кроки доведення від супротивного (proof by contradiction).",
    promptEn: "Order the steps of a proof by contradiction.",
    lines: [
      "1. Assume the negation of the target claim",
      "2. Apply valid deductive steps from the premises and assumption",
      "3. Derive a logical contradiction (P and not-P)",
      "4. Conclude that the original claim must be true",
    ],
    linesUk: [
      "1. Припустити заперечення цільового твердження",
      "2. Застосувати валідні дедуктивні кроки із засновків і припущення",
      "3. Отримати логічну суперечність (P і не-P)",
      "4. Зробити висновок, що початкове твердження істинне",
    ],
    correct: [
      "1. Assume the negation of the target claim",
      "2. Apply valid deductive steps from the premises and assumption",
      "3. Derive a logical contradiction (P and not-P)",
      "4. Conclude that the original claim must be true",
    ],
    explanationUk: "Доведення від супротивного спирається на те, що з істинних засновків не може випливати суперечність.",
    explanationEn: "Proof by contradiction relies on the fact that true premises cannot entail a contradiction.",
  },
];

const LOGIC_MCQS: Record<string, { promptUk: string; promptEn: string; options: string[]; optionsEn: string[]; correctIndex: number; explanationUk: string; explanationEn: string }> = {
  sequences: {
    promptUk: "Якщо перші різниці послідовності зростають на сталу величину (+2, +4, +6, +8), який тип правила діє?",
    promptEn: "If a sequence's first differences grow by a constant step (+2, +4, +6, +8), what kind of rule governs it?",
    options: [
      "Квадратична послідовність зі сталою другою різницею (+2)",
      "Геометрична прогресія з множником 2",
      "Випадковий набір чисел без правила",
      "Арифметична прогресія з кроком +2",
    ],
    optionsEn: [
      "A quadratic sequence with constant second difference (+2)",
      "A geometric progression with ratio 2",
      "A random sequence with no rule",
      "An arithmetic progression with step +2",
    ],
    correctIndex: 0,
    explanationUk: "Стала друга різниця (+2) є точною ознакою квадратичного закону.",
    explanationEn: "A constant second difference (+2) is the exact signature of a quadratic rule.",
  },
  patterns: {
    promptUk: "Що є найкращою перевіркою гіпотези в задачі «знайди зайвий елемент»?",
    promptEn: "What is the best check of your hypothesis in an odd-one-out puzzle?",
    options: [
      "Переконатися, що чітке правило об'єднує рівно три варіанти і не виконується для четвертого",
      "Обрати найдовше слово",
      "Обрати перший варіант, який привернув увагу",
      "Ігнорувати два середні варіанти",
    ],
    optionsEn: [
      "Verify a clear rule holds for exactly three options and fails for the fourth",
      "Pick the longest word",
      "Pick the first option that stands out",
      "Ignore the middle two options",
    ],
    correctIndex: 0,
    explanationUk: "Валідна відповідь завжди підтверджується спільною ознакою трьох інших елементів.",
    explanationEn: "A valid answer is always confirmed by a shared property of the other three items.",
  },
  verbal: {
    promptUk: "Дано: «А вище за Б, Б вище за В». Який висновок є дедуктивно обов'язковим?",
    promptEn: "Given: 'A is taller than B, and B is taller than C.' Which conclusion is deductively mandatory?",
    options: ["А вище за В", "В вище за А", "А і В однакового зросту", "Неможливо визначити"],
    optionsEn: ["A is taller than C", "C is taller than A", "A and C are the same height", "Cannot be determined"],
    correctIndex: 0,
    explanationUk: "Відношення строгого порядку є транзитивним: A > B і B > C ⇒ A > C.",
    explanationEn: "Strict order is transitive: A > B and B > C ⇒ A > C.",
  },
  mixed: {
    promptUk: "Зі ствердження «Якщо йде дощ, то асфальт мокрий» що точно випливає, якщо асфальт СУХИЙ?",
    promptEn: "From 'If it rains, the pavement is wet,' what necessarily follows if the pavement is DRY?",
    options: ["Дощ не йде (modus tollens)", "Дощ іде", "Учора йшов дощ", "Нічого не випливає"],
    optionsEn: ["It is not raining (modus tollens)", "It is raining", "It rained yesterday", "Nothing follows"],
    correctIndex: 0,
    explanationUk: "За контрапозицією (modus tollens): (P → Q) і ¬Q ⇒ ¬P.",
    explanationEn: "By contraposition (modus tollens): (P → Q) and ¬Q ⇒ ¬P.",
  },
  advanced: {
    promptUk: "Чому правило добутку (m × n) застосовується лише для незалежних виборів?",
    promptEn: "Why does the product rule (m × n) apply specifically when choices are independent?",
    options: [
      "Бо кожен із m перших варіантів поєднується з однаковою кількістю n других варіантів",
      "Бо m завжди має дорівнювати n",
      "Бо незалежні події ніколи не перетинаються",
      "Бо додавання працює лише для чисел менше 10",
    ],
    optionsEn: [
      "Because each of the m first choices pairs with the exact same number n of second choices",
      "Because m must always equal n",
      "Because independent events never occur together",
      "Because addition only works for numbers under 10",
    ],
    correctIndex: 0,
    explanationUk: "Симетричне дерево з m гілок по n листків дає рівно m × n комбінацій.",
    explanationEn: "A balanced tree of m branches with n leaves each yields exactly m × n combinations.",
  },
  deduction: {
    promptUk: "Із твердження «Усі квадрати є прямокутниками» чи випливає «Усі прямокутники є квадратами»?",
    promptEn: "Does 'All squares are rectangles' imply 'All rectangles are squares'?",
    options: [
      "Ні — це помилка обернення (контрприклад: прямокутник 2×4)",
      "Так — це тотожні твердження",
      "Так, якщо периметр парний",
      "Лише у 3D-геометрії",
    ],
    optionsEn: [
      "No — that is the converse error (counterexample: a 2×4 rectangle)",
      "Yes — they are identical statements",
      "Yes, whenever the perimeter is even",
      "Only in 3D geometry",
    ],
    correctIndex: 0,
    explanationUk: "Підмножина A ⊆ B не означає B ⊆ A; один прямокутник 2×4 є контрприкладом.",
    explanationEn: "A ⊆ B does not imply B ⊆ A; a 2×4 rectangle is an immediate counterexample.",
  },
  "multi-step-deductions": {
    promptUk: "Який найкращий перший крок у багатокроковій логічній таблиці (elimination grid)?",
    promptEn: "What is the best first step in a multi-step elimination grid puzzle?",
    options: [
      "Занести прямі факти та заборони, що одразу відсікають найбільше клітинок",
      "Вгадати випадковий рядок і не перевіряти суперечності",
      "Ігнорувати негативні підказки («не сидить поруч»)",
      "Почати з найменш конкретного речення",
    ],
    optionsEn: [
      "Enter direct facts and exclusions that eliminate the most cells immediately",
      "Guess a random row without checking for contradictions",
      "Ignore negative clues ('does not sit next to')",
      "Start with the least specific clue",
    ],
    correctIndex: 0,
    explanationUk: "Прямі обмеження запускають каскад виключень, звужуючи простір пошуку.",
    explanationEn: "Direct constraints trigger elimination cascades that shrink the search space.",
  },
  "invariants-debugging-logic": {
    promptUk: "Що доводить, що цикл або алгоритм має дефект навіть без повного перебору всіх входів?",
    promptEn: "What proves an algorithm or loop has a defect without exhaustively testing every input?",
    options: [
      "Один конкретний вхід (контрприклад), на якому порушується інваріант або постумова",
      "Суб'єктивне відчуття, що код занадто довгий",
      "Наявність коментарів у коді",
      "Висока швидкість виконання",
    ],
    optionsEn: [
      "One concrete input (counterexample) that violates an invariant or postcondition",
      "A feeling that the code looks too long",
      "Having comments in the file",
      "Fast execution speed",
    ],
    correctIndex: 0,
    explanationUk: "Один відтворюваний контрприклад математично спростовує коректність «для всіх входів».",
    explanationEn: "One reproducible counterexample mathematically refutes 'correct for all inputs.'",
  },
  propositional: {
    promptUk: "Яке висловлювання логічно еквівалентне ¬(A ∨ B)?",
    promptEn: "Which statement is logically equivalent to ¬(A ∨ B)?",
    options: ["¬A ∧ ¬B", "¬A ∨ ¬B", "A ∧ B", "A → B"],
    optionsEn: ["¬A ∧ ¬B", "¬A ∨ ¬B", "A ∧ B", "A → B"],
    correctIndex: 0,
    explanationUk: "За законом Де Моргана заперечення диз'юнкції стає кон'юнкцією заперечень: ¬(A ∨ B) ≡ ¬A ∧ ¬B.",
    explanationEn: "By De Morgan's law, negating a disjunction yields the conjunction of negations: ¬(A ∨ B) ≡ ¬A ∧ ¬B.",
  },
  fallacies: {
    promptUk: "«Або ми запускаємо реліз сьогодні без тестів, або проєкт провалиться назавжди». Яка це логічна помилка?",
    promptEn: "'Either we ship today without tests, or the project fails forever.' Which fallacy is this?",
    options: ["Хибна дилема (False dilemma)", "Ad hominem", "Post hoc", "Апеляція до авторитету"],
    optionsEn: ["False dilemma", "Ad hominem", "Post hoc", "Appeal to authority"],
    correctIndex: 0,
    explanationUk: "Твердження штучно відкидає проміжні варіанти (наприклад, запустити завтра після базових тестів).",
    explanationEn: "It artificially hides middle options (such as shipping tomorrow after core tests pass).",
  },
  probability: {
    promptUk: "Дві незалежні монети підкидають одночасно. Яка ймовірність отримати два орли поспіль?",
    promptEn: "Two fair independent coins are tossed. What is the probability of getting two heads?",
    options: ["1/4 (25%)", "1/2 (50%)", "1/3 (33%)", "3/4 (75%)"],
    optionsEn: ["1/4 (25%)", "1/2 (50%)", "1/3 (33%)", "3/4 (75%)"],
    correctIndex: 0,
    explanationUk: "Для незалежних подій P(H і H) = 1/2 × 1/2 = 1/4.",
    explanationEn: "For independent events, P(H and H) = 1/2 × 1/2 = 1/4.",
  },
  "graphs-invariants": {
    promptUk: "Чи може існувати простий граф із 5 вершинами, кожна з яких має степінь 3?",
    promptEn: "Can a simple undirected graph have 5 vertices each of degree 3?",
    options: [
      "Ні, бо сума степенів 5 × 3 = 15 непарна, що суперечить лемі про рукостискання",
      "Так, бо 5 > 3",
      "Так, якщо граф зв'язний",
      "Лише якщо граф планарний",
    ],
    optionsEn: [
      "No, because the degree sum 5 × 3 = 15 is odd, violating the handshaking lemma",
      "Yes, because 5 > 3",
      "Yes, if the graph is connected",
      "Only if the graph is planar",
    ],
    correctIndex: 0,
    explanationUk: "Сума степенів будь-якого неорієнтованого графа дорівнює 2|E| і завжди парна.",
    explanationEn: "The sum of degrees in any undirected graph equals 2|E| and must be even.",
  },
  quantifiers: {
    promptUk: "Що є точним запереченням твердження «Усі тести у проєкті проходять»?",
    promptEn: "What is the exact logical negation of 'All tests in the project pass'?",
    options: [
      "Існує принаймні один тест, який не проходить",
      "Жоден тест у проєкті не проходить",
      "Більшість тестів не проходить",
      "Усі тести запускаються повільно",
    ],
    optionsEn: [
      "There exists at least one test that does not pass",
      "No tests in the project pass",
      "Most tests fail",
      "All tests run slowly",
    ],
    correctIndex: 0,
    explanationUk: "За правилом ¬(∀x P(x)) ≡ ∃x ¬P(x) для заперечення «усі» достатньо одного винятку.",
    explanationEn: "By ¬(∀x P(x)) ≡ ∃x ¬P(x), negating 'all' only requires a single failing test.",
  },
  "necessary-sufficient": {
    promptUk: "Для доступу до адмін-панелі потрібно бути авторизованим (але не кожен авторизований є адміном). Авторизація для адмін-доступу є:",
    promptEn: "Admin access requires being logged in (though not every logged-in user is an admin). Being logged in is:",
    options: [
      "Необхідною, але не достатньою умовою",
      "Достатньою, але не необхідною умовою",
      "І необхідною, і достатньою умовою",
      "Ні необхідною, ні достатньою умовою",
    ],
    optionsEn: [
      "Necessary, but not sufficient",
      "Sufficient, but not necessary",
      "Both necessary and sufficient",
      "Neither necessary nor sufficient",
    ],
    correctIndex: 0,
    explanationUk: "Без авторизації доступ неможливий (необхідна), але самої авторизації замало без ролі admin (не достатня).",
    explanationEn: "Access is impossible without login (necessary), yet login alone does not grant admin access (not sufficient).",
  },
};

const LOGIC_EXPLAIN_BY_UNIT: Record<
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
  sequences: {
    promptUk: "Поясніть, як відрізнити арифметичну послідовність від геометричної та квадратичної.",
    promptEn: "Explain how to distinguish an arithmetic, geometric, and quadratic sequence.",
    keyIdeas: [
      { labelUk: "Різниця vs множник", labelEn: "Constant difference vs constant ratio", anyOf: ["різниц", "крок", "множ", "віднош", "difference", "ratio", "step"] },
      { labelUk: "Друга різниця для квадратичної", labelEn: "Second difference for quadratic", anyOf: ["друг", "квадрат", "second", "quadrat", "зроста"] },
    ],
    sampleAnswerUk: "Арифметична має сталу першу різницю, геометрична — сталий множник між сусідами, а квадратична — сталу другу різницю.",
    sampleAnswerEn: "Arithmetic sequences have a constant first difference, geometric ones have a constant ratio, and quadratic ones have a constant second difference.",
    explanationUk: "Чітка класифікація різниць одразу підказує формулу продовження ряду.",
    explanationEn: "Classifying differences immediately reveals the continuation formula.",
  },
  patterns: {
    promptUk: "Як перевірити, що ваша відповідь у задачі «зайвий елемент» не є випадковою здогадкою?",
    promptEn: "How do you verify that your answer in an odd-one-out puzzle is not a random guess?",
    keyIdeas: [
      { labelUk: "Спільна ознака трьох елементів", labelEn: "Shared property of three items", anyOf: ["три", "трьох", "спільн", "інваріант", "three", "shared", "common", "rule"] },
      { labelUk: "Порушення ознаки для четвертого", labelEn: "Fourth item violates the rule", anyOf: ["четверт", "зайв", "не викону", "винят", "fourth", "fails", "odd", "violat"] },
    ],
    sampleAnswerUk: "Потрібно сформулювати чітку спільну властивість, яка виконується рівно для трьох елементів і не виконується для четвертого.",
    sampleAnswerEn: "State an explicit shared property that holds for exactly three items and fails for the fourth.",
    explanationUk: "Явне правило перетворює інтуїцію на доказ.",
    explanationEn: "An explicit rule turns intuition into proof.",
  },
  verbal: {
    promptUk: "Поясніть, чому у вербальних аналогіях важливо зберігати напрямок зв'язку між словами.",
    promptEn: "Explain why preserving the direction of the relation matters in verbal analogies.",
    keyIdeas: [
      { labelUk: "Точний зв'язок і його порядок", labelEn: "Exact relation and order", anyOf: ["напрям", "поряд", "зв'яз", "direction", "order", "relation"] },
      { labelUk: "Обернений порядок змінює пару", labelEn: "Reversing order breaks the match", anyOf: ["оберн", "навпак", "частин", "ціл", "revers", "part", "whole", "wrong"] },
    ],
    sampleAnswerUk: "Зв'язок «частина : ціле» не еквівалентний «ціле : частина» — якщо поміняти порядок, аналогія стає хибною.",
    sampleAnswerEn: "A 'part : whole' relation is not equivalent to 'whole : part'—reversing the direction breaks the analogy.",
    explanationUk: "Контроль порядку відсікає найчастішу пастку в аналогіях.",
    explanationEn: "Checking direction avoids the most common trap in analogies.",
  },
  mixed: {
    promptUk: "Поясніть правило modus tollens на власному простому прикладі.",
    promptEn: "Explain modus tollens using your own simple example.",
    keyIdeas: [
      { labelUk: "Імплікація P → Q", labelEn: "Implication P → Q", anyOf: ["якщо", "то", "if", "then", "p", "q", "умов"] },
      { labelUk: "Заперечення наслідку дає заперечення причини", labelEn: "Negating consequent negates antecedent", anyOf: ["не", "хибн", "запереч", "сух", "not", "false", "negat", "contrapos"] },
    ],
    sampleAnswerUk: "Якщо P → Q істинно, а Q хибне, то P теж хибне. Наприклад: якщо сервер увімкнений, горить індикатор; індикатор не горить, отже сервер вимкнений.",
    sampleAnswerEn: "If P → Q holds and Q is false, then P must be false. Example: if the server is on, the LED glows; the LED is off, so the server is off.",
    explanationUk: "Modus tollens — один із найнадійніших інструментів дедукції та діагностики.",
    explanationEn: "Modus tollens is one of the most reliable tools in deduction and troubleshooting.",
  },
  advanced: {
    promptUk: "Поясніть, коли в комбінаториці застосовують правило добутку, а коли — правило суми.",
    promptEn: "Explain when to use the product rule vs. the sum rule in combinatorics.",
    keyIdeas: [
      { labelUk: "Добуток — послідовні незалежні кроки (І)", labelEn: "Product — sequential independent choices (AND)", anyOf: ["добут", "множ", "незалеж", "послідов", "product", "multiply", "and", "independent"] },
      { labelUk: "Сума — взаємовиключні варіанти (АБО)", labelEn: "Sum — mutually exclusive options (OR)", anyOf: ["сум", "дода", "виключ", "або", "sum", "add", "or", "exclusive"] },
    ],
    sampleAnswerUk: "Правило добутку використовують, коли обирають крок 1 І крок 2 незалежно; правило суми — коли обирають один із взаємовиключних варіантів (АБО).",
    sampleAnswerEn: "Use the product rule when combining step 1 AND step 2 independently; use the sum rule for mutually exclusive alternatives (OR).",
    explanationUk: "Розрізнення «І» та «АБО» одразу визначає правильну арифметичну дію.",
    explanationEn: "Distinguishing AND from OR immediately determines the right operation.",
  },
  deduction: {
    promptUk: "Чому у формулі |A ∪ B| = |A| + |B| - |A ∩ B| потрібно віднімати перетин?",
    promptEn: "Why must we subtract the intersection in |A ∪ B| = |A| + |B| - |A ∩ B|?",
    keyIdeas: [
      { labelUk: "Подвійний підрахунок перетину", labelEn: "Double-counting the overlap", anyOf: ["двічі", "подвійн", "перетин", "обидв", "twice", "double", "overlap", "intersect"] },
      { labelUk: "Кожен елемент має враховуватись один раз", labelEn: "Count each element once", anyOf: ["один", "раз", "точн", "once", "single", "correct"] },
    ],
    sampleAnswerUk: "Елементи з перетину A ∩ B входять і в |A|, і в |B|, тому їх пораховано двічі; віднімання |A ∩ B| залишає кожен елемент рівно один раз.",
    sampleAnswerEn: "Elements in A ∩ B belong to both A and B and get counted twice; subtracting |A ∩ B| ensures each element is counted once.",
    explanationUk: "Принцип включення-виключення усуває подвійний підрахунок у множинах.",
    explanationEn: "Inclusion-exclusion eliminates double counting in set problems.",
  },
  "multi-step-deductions": {
    promptUk: "Поясніть принцип Діріхле (pigeonhole principle) і наведіть короткий приклад.",
    promptEn: "Explain the pigeonhole principle and give a short example.",
    keyIdeas: [
      { labelUk: "Більше об'єктів, ніж категорій/шухляд", labelEn: "More items than containers", anyOf: ["більш", "шухляд", "категор", "more", "boxes", "pigeon", "container", "n+1"] },
      { labelUk: "Гарантований збіг принаймні двох", labelEn: "Guaranteed collision of at least two", anyOf: ["принаймн", "дво", "пар", "збіг", "гарант", "least", "two", "pair", "match", "same"] },
    ],
    sampleAnswerUk: "Якщо розмістити n+1 об'єктів у n шухлядах, принаймні в одній шухляді опиниться щонайменше 2 об'єкти (наприклад, серед 13 людей двоє народилися в один місяць).",
    sampleAnswerEn: "Placing n+1 items into n boxes forces at least one box to hold at least 2 items (e.g., among 13 people, two share a birth month).",
    explanationUk: "Принцип Діріхле дає суворі гарантії без перебору всіх варіантів.",
    explanationEn: "The pigeonhole principle yields strict guarantees without enumerating every case.",
  },
  "invariants-debugging-logic": {
    promptUk: "Поясніть, як інваріант циклу допомагає знайти помилку на граничних значеннях.",
    promptEn: "Explain how a loop invariant helps catch boundary-case bugs.",
    keyIdeas: [
      { labelUk: "Властивість, що зберігається на кожному кроці", labelEn: "Property preserved on every step", anyOf: ["інваріант", "кожен", "крок", "зберіга", "invariant", "every", "step", "true"] },
      { labelUk: "Порушення на межі (0, порожній, останній) виявляє баг", labelEn: "Boundary violation pinpoints bug", anyOf: ["меж", "гранич", "поруш", "нуль", "порожн", "bound", "edge", "zero", "empty", "bug"] },
    ],
    sampleAnswerUk: "Інваріант має виконуватися до циклу і після кожної ітерації; якщо він порушується на порожньому масиві або останньому елементі, це точно вказує на баг у граничній умові.",
    sampleAnswerEn: "An invariant must hold before the loop and after every iteration; if it breaks on an empty array or the last element, it pinpoints the boundary bug.",
    explanationUk: "Перевірка інваріантів системно ловить off-by-one помилки.",
    explanationEn: "Checking invariants systematically catches off-by-one bugs.",
  },
  propositional: {
    promptUk: "Поясніть, чому контрапозиція (¬B → ¬A) еквівалентна A → B, а обернене (B → A) — ні.",
    promptEn: "Explain why the contrapositive (¬B → ¬A) is equivalent to A → B, while the converse (B → A) is not.",
    keyIdeas: [
      { labelUk: "Таблиця істинності / коли A → B хибна", labelEn: "Truth condition of A → B", anyOf: ["хибн", "істин", "таблиц", "false", "true", "truth", "only when"] },
      { labelUk: "Обернене має іншу умову хибності", labelEn: "Converse fails on different row", anyOf: ["оберн", "контрприклад", "інш", "converse", "counterexample", "different"] },
    ],
    sampleAnswerUk: "Обидві формули A → B і ¬B → ¬A хибні лише коли A істинне, а B хибне; натомість B → A хибна, коли B істинне, а A хибне.",
    sampleAnswerEn: "Both A → B and ¬B → ¬A are false only when A is true and B is false, whereas B → A is false when B is true and A is false.",
    explanationUk: "Перевірка єдиного хибного рядка таблиці істинності миттєво відрізняє контрапозицію від оберненого.",
    explanationEn: "Checking the single false truth-table row instantly separates contrapositive from converse.",
  },
  fallacies: {
    promptUk: "Поясніть різницю між кореляцією та причинно-наслідковим зв'язком.",
    promptEn: "Explain the difference between correlation and causation.",
    keyIdeas: [
      { labelUk: "Кореляція — спільна зміна без доказу причини", labelEn: "Correlation — co-movement without causal proof", anyOf: ["кореляц", "разом", "змін", "збіг", "correlat", "together", "co-"] },
      { labelUk: "Третя змінна або зворотний зв'язок", labelEn: "Confounder / third variable / reverse cause", anyOf: ["трет", "чинник", "причин", "confound", "third", "cause", "hidden"] },
    ],
    sampleAnswerUk: "Кореляція означає лише, що дві величини змінюються разом, але їх може спричиняти третій прихований чинник або випадковий збіг, а не прямий вплив A на B.",
    sampleAnswerEn: "Correlation only means two variables move together, which may be driven by a hidden third factor or coincidence rather than A causing B.",
    explanationUk: "Пошук третьої змінної — головний фільтр проти хибної причинності.",
    explanationEn: "Looking for a confounding third variable is the main defense against false causation.",
  },
  probability: {
    promptUk: "Чому в задачах на умовну ймовірність (Байєс) не можна ігнорувати базову частоту (base rate)?",
    promptEn: "Why can't you ignore the base rate in conditional probability (Bayes) problems?",
    keyIdeas: [
      { labelUk: "Рідкісна подія дає багато хибнопозитивних", labelEn: "Rare events create many false positives", anyOf: ["рідкіс", "хибн", "базов", "частот", "rare", "false positive", "base rate", "prior"] },
      { labelUk: "P(A|B) ≠ P(B|A)", labelEn: "P(A|B) differs from P(B|A)", anyOf: ["p(a|b)", "умов", "різн", "навпак", "condit", "differ", "bayes"] },
    ],
    sampleAnswerUk: "Навіть дуже точний тест на рідкісну подію дає багато хибнопозитивних спрацювань у великій групі без цієї події, тому P(A|B) сильно залежить від базової частоти P(A).",
    sampleAnswerEn: "Even a highly accurate test on a rare event produces many false positives across the large unaffected group, so P(A|B) depends heavily on the prior P(A).",
    explanationUk: "Урахування базової частоти — суть байєсівського мислення.",
    explanationEn: "Incorporating base rates is the essence of Bayesian reasoning.",
  },
  "graphs-invariants": {
    promptUk: "Як інваріант парності допомагає довести, що певний стан у головоломці недосяжний?",
    promptEn: "How does a parity invariant prove that a target state in a puzzle is unreachable?",
    keyIdeas: [
      { labelUk: "Інваріант не змінюється на жодному дозволеному ході", labelEn: "Invariant stays unchanged on every legal move", anyOf: ["не змін", "кожен хід", "інваріант", "парн", "unchanged", "every move", "invariant", "parity"] },
      { labelUk: "Різні значення у старті та цілі ⇒ недосяжно", labelEn: "Different start vs target values ⇒ impossible", anyOf: ["різн", "немож", "недосяж", "ціл", "differ", "impossible", "unreachable", "target"] },
    ],
    sampleAnswerUk: "Якщо кожен дозволений хід зберігає парність величини, а початковий і цільовий стани мають різну парність, то дійти до цілі неможливо.",
    sampleAnswerEn: "If every legal move preserves a quantity's parity and the start and target states have opposite parity, reaching the target is impossible.",
    explanationUk: "Один рядок з інваріантом замінює нескінченний перебір ходів.",
    explanationEn: "A one-line invariant replaces an impossible exhaustive search.",
  },
  quantifiers: {
    promptUk: "Поясніть різницю між «∀x ∃y: x < y» та «∃y ∀x: x < y» для натуральних чисел.",
    promptEn: "Explain the difference between '∀x ∃y: x < y' and '∃y ∀x: x < y' for natural numbers.",
    keyIdeas: [
      { labelUk: "∀x ∃y — для кожного x є своє більше y (істинно)", labelEn: "∀x ∃y — each x gets its own larger y (true)", anyOf: ["кожн", "сво", "істин", "each", "own", "true", "x+1"] },
      { labelUk: "∃y ∀x — одне спільне y більше за всі x (хибно)", labelEn: "∃y ∀x — one single y larger than all x (false)", anyOf: ["одн", "спільн", "хибн", "найбільш", "single", "one", "false", "largest"] },
    ],
    sampleAnswerUk: "∀x ∃y (x < y) істинно, бо для кожного x можна взяти y = x + 1; натомість ∃y ∀x (x < y) хибно, бо не існує одного найбільшого числа, більшого за всі натуральні.",
    sampleAnswerEn: "∀x ∃y (x < y) is true because each x has y = x + 1, whereas ∃y ∀x (x < y) is false because no single number exceeds every natural number.",
    explanationUk: "Порядок кванторів радикально змінює істинність висловлювання.",
    explanationEn: "Swapping quantifier order completely changes truth value.",
  },
  "necessary-sufficient": {
    promptUk: "Наведіть власний приклад умови, яка є достатньою, але не необхідною, і поясніть чому.",
    promptEn: "Give your own example of a condition that is sufficient but not necessary, and explain why.",
    keyIdeas: [
      { labelUk: "Умова гарантує результат (достатня)", labelEn: "Condition guarantees outcome (sufficient)", anyOf: ["гарант", "достат", "якщо", "завжди", "guarant", "suffic", "always"] },
      { labelUk: "Існують інші способи отримати результат (не необхідна)", labelEn: "Other ways exist (not necessary)", anyOf: ["інш", "не єдин", "не необхід", "без", "other", "not necessary", "alternative"] },
    ],
    sampleAnswerUk: "Число кратне 6 — достатня умова, щоб воно було парним (бо 6 = 2×3), але не необхідна, адже 4 теж парне, хоч не кратне 6.",
    sampleAnswerEn: "Being divisible by 6 is sufficient for being even (since 6 = 2×3), but not necessary because 4 is even without being divisible by 6.",
    explanationUk: "Приклад із власним контрприкладом закріплює межу між необхідним і достатнім.",
    explanationEn: "An example paired with a counterexample locks in the boundary between necessary and sufficient.",
  },
};

function buildPuzzleExplanation(ex: Exercise, unitSlug: string): { uk: string; en: string } {
  if (ex.explanationUk && ex.explanationEn) {
    return { uk: ex.explanationUk, en: ex.explanationEn };
  }
  const concept = LOGIC_CONCEPTS[unitSlug] ?? LOGIC_CONCEPTS.mixed!;
  if (ex.type === "logic_puzzle") {
    const ansUk = ex.options[ex.correctIndex] ?? "";
    const ansEn = (ex.optionsEn && ex.optionsEn[ex.correctIndex]) || ansUk;
    const hintUk = ex.hintUk ? " Правило: " + ex.hintUk + "." : "";
    const hintEn = ex.hintEn ? " Rule: " + ex.hintEn + "." : "";
    return {
      uk: "Правильна відповідь: «" + ansUk + "»." + hintUk + " " + concept.explanationUk,
      en: 'Correct answer: "' + ansEn + '".' + hintEn + " " + concept.explanationEn,
    };
  }
  return { uk: concept.explanationUk, en: concept.explanationEn };
}

function makeLogicUnitExam(unit: UnitContent, matchIdx: number): LessonContent {
  const num = UNIT_NUMERIC[unit.slug] ?? UNIT_NUMERIC.mixed!;
  const mcq = LOGIC_MCQS[unit.slug] ?? LOGIC_MCQS.mixed!;
  const mt = LOGIC_MATCH_TEMPLATES[matchIdx % LOGIC_MATCH_TEMPLATES.length]!;
  const ord = LOGIC_ORDER_TEMPLATES[matchIdx % LOGIC_ORDER_TEMPLATES.length]!;
  const slug = "logic-exam-" + unit.slug;
  return {
    slug,
    titleUk: "Контрольна: " + unit.titleUk,
    titleEn: "Unit exam: " + (unit.titleEn ?? unit.titleUk),
    baseXp: 40,
    difficulty: 3,
    isExam: true,
    passThreshold: 0.7,
    exercises: [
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
        id: slug + "-numeric",
        type: "numeric",
        promptUk: num.promptUk,
        promptEn: num.promptEn,
        target: num.target,
        absTolerance: 0.001,
        explanationUk: num.explanationUk,
        explanationEn: num.explanationEn,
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
      {
        id: slug + "-order",
        type: "code_order",
        promptUk: ord.promptUk,
        promptEn: ord.promptEn,
        lines: ord.lines,
        linesUk: ord.linesUk,
        correct: ord.correct,
        explanationUk: ord.explanationUk,
        explanationEn: ord.explanationEn,
      },
    ],
  };
}

function enrichLogicUnit(unit: UnitContent, unitIdx: number): UnitContent {
  const concept = LOGIC_CONCEPTS[unit.slug] ?? LOGIC_CONCEPTS.mixed!;
  const unitNumeric = UNIT_NUMERIC[unit.slug] ?? UNIT_NUMERIC.mixed!;
  const unitMcq = LOGIC_MCQS[unit.slug] ?? LOGIC_MCQS.mixed!;
  const unitExplain = LOGIC_EXPLAIN_BY_UNIT[unit.slug] ?? LOGIC_EXPLAIN_BY_UNIT.mixed!;

  const regularCount = unit.lessons.filter((l) => !l.isExam).length;
  let regularSeen = 0;

  const lessons = unit.lessons.map((lesson) => {
    const baseExercises: Exercise[] = lesson.exercises.map((ex) => {
      const expl = buildPuzzleExplanation(ex, unit.slug);
      return {
        ...ex,
        explanationUk: expl.uk,
        explanationEn: expl.en,
      };
    });

    if (lesson.isExam) {
      return { ...lesson, exercises: baseExercises };
    }

    const rIdx = regularSeen++;
    const exercises: Exercise[] = [];

    if (!baseExercises.some((e) => e.type === "concept")) {
      exercises.push({
        id: lesson.slug + "-concept",
        type: "concept",
        promptUk: concept.promptUk + " — " + lesson.titleUk,
        promptEn: concept.promptEn + " — " + (lesson.titleEn ?? lesson.titleUk),
        bodyUk: concept.bodyUk,
        bodyEn: concept.bodyEn,
        keyPointsUk: concept.keyPointsUk,
        keyPointsEn: concept.keyPointsEn,
        explanationUk: concept.explanationUk,
        explanationEn: concept.explanationEn,
      });
    }

    exercises.push(...baseExercises);

    const countAssessments = () =>
      exercises.filter((e) => e.type !== "concept" && e.type !== "rsvp" && e.type !== "video").length;

    // Guarantee 1 numeric artifact in the first regular lesson of every unit (fixes unitsWithoutArtifact -> 0)
    if (rIdx === 0) {
      exercises.push({
        id: lesson.slug + "-numeric",
        type: "numeric",
        promptUk: unitNumeric.promptUk,
        promptEn: unitNumeric.promptEn,
        target: unitNumeric.target,
        absTolerance: 0.001,
        explanationUk: unitNumeric.explanationUk,
        explanationEn: unitNumeric.explanationEn,
      });
    }

    // Guarantee 1 explain task in the last regular lesson of every unit
    if (rIdx === regularCount - 1) {
      exercises.push({
        id: lesson.slug + "-explain",
        type: "explain",
        promptUk: unitExplain.promptUk,
        promptEn: unitExplain.promptEn,
        keyIdeas: unitExplain.keyIdeas,
        minWords: 8,
        passRatio: 0.5,
        sampleAnswerUk: unitExplain.sampleAnswerUk,
        sampleAnswerEn: unitExplain.sampleAnswerEn,
        explanationUk: unitExplain.explanationUk,
        explanationEn: unitExplain.explanationEn,
      });
    }

    // Diversify remaining regular lessons (and ensure >= 3 assessments on every lesson!)
    if (countAssessments() < 3) {
      if (rIdx % 3 === 1) {
        const mt = LOGIC_MATCH_TEMPLATES[(unitIdx + rIdx) % LOGIC_MATCH_TEMPLATES.length]!;
        exercises.push({
          id: lesson.slug + "-match",
          type: "match",
          promptUk: mt.promptUk,
          promptEn: mt.promptEn,
          pairs: mt.pairs,
          pairsEn: mt.pairsEn,
          explanationUk: mt.explanationUk,
          explanationEn: mt.explanationEn,
        });
      } else if (rIdx % 3 === 2) {
        const ord = LOGIC_ORDER_TEMPLATES[(unitIdx + rIdx) % LOGIC_ORDER_TEMPLATES.length]!;
        exercises.push({
          id: lesson.slug + "-order",
          type: "code_order",
          promptUk: ord.promptUk,
          promptEn: ord.promptEn,
          lines: ord.lines,
          linesUk: ord.linesUk,
          correct: ord.correct,
          explanationUk: ord.explanationUk,
          explanationEn: ord.explanationEn,
        });
      } else {
        exercises.push({
          id: lesson.slug + "-mcq",
          type: "mcq",
          promptUk: unitMcq.promptUk,
          promptEn: unitMcq.promptEn,
          options: unitMcq.options,
          optionsEn: unitMcq.optionsEn,
          correctIndex: unitMcq.correctIndex,
          explanationUk: unitMcq.explanationUk,
          explanationEn: unitMcq.explanationEn,
        });
      }
    }

    // Also add 1 diversified exercise (mcq/match) on middle lessons that only had logic_puzzle
    if (rIdx === 1 && !exercises.some((e) => e.type === "mcq" || e.type === "match")) {
      exercises.push({
        id: lesson.slug + "-concept-mcq",
        type: "mcq",
        promptUk: unitMcq.promptUk,
        promptEn: unitMcq.promptEn,
        options: unitMcq.options,
        optionsEn: unitMcq.optionsEn,
        correctIndex: unitMcq.correctIndex,
        explanationUk: unitMcq.explanationUk,
        explanationEn: unitMcq.explanationEn,
      });
    }

    return { ...lesson, exercises };
  });

  const hasExam = lessons.some((l) => l.isExam);
  return {
    ...unit,
    lessons: hasExam ? lessons : [...lessons, makeLogicUnitExam(unit, unitIdx)],
  };
}

export function expandLogicDepth(course: CourseContent): CourseContent {
  return {
    ...course,
    units: course.units.map((u, idx) => enrichLogicUnit(u, idx)),
  };
}
