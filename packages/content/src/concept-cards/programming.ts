import { concept } from "../builders.js";
import type { Exercise } from "../types.js";

/**
 * Introductory concept cards for every regular lesson in `programming`
 * that did not already start with a concept exercise.
 */
export const programmingConceptCards: Record<string, Exercise> = {
  /* ——— HTML ——— */
  "html-links-images": concept(
    "prog-concept-html-links-images",
    "Посилання <a> та зображення <img>",
    "Links <a> and images <img>",
    {
      uk: "Тег <a> створює гіперпосилання, а адреса призначення задається атрибутом href (відносним, як /about, або абсолютним URL). Тег <img> є порожнім елементом: src вказує на файл зображення, а alt надає текстову альтернативу для скрінрідерів і на випадок, якщо картинка не завантажилась. Типова помилка — писати src замість href у <a> або залишати зображення без alt.",
      en: "The <a> tag creates a hyperlink whose destination is set via href (relative like /about or an absolute URL). The <img> tag is a void element: src points to the image file, while alt provides a text alternative for screen readers and broken images. A common mistake is writing src instead of href on <a> or omitting alt on informative images.",
    },
    {
      keyPointsUk: [
        "href визначає адресу посилання у <a>",
        "alt обов'язковий для доступності <img> (порожній alt=\"\" лише для декоративних)",
        "Типова помилка: плутати href і src або додавати зайвий закриваючий тег </img>",
      ],
      keyPointsEn: [
        "href sets the destination URL on <a>",
        "alt is required for <img> accessibility (empty alt=\"\" only for purely decorative images)",
        "Common mistake: swapping href and src, or writing a closing </img> tag",
      ],
      code: `<a href="/about">About EduForge</a>
<img src="/logo.png" alt="EduForge logo" />`,
      language: "html",
    },
  ),

  "html-forms": concept(
    "prog-concept-html-forms",
    "Структура HTML-форми",
    "HTML form structure",
    {
      uk: "Елемент <form> групує поля введення та визначає, куди (action) і яким HTTP-методом (method=\"get\" або \"post\") надсилати дані. Для однорядкових полів використовують <input> з відповідним type (email, password, text), а name задає ключ поля у запиті. Типова помилка — відправляти пароль методом GET (тоді дані потрапляють в URL) або забувати атрибут name.",
      en: "The <form> element groups input controls and specifies where (action) and with which HTTP method (method=\"get\" or \"post\") to submit data. Single-line inputs use <input> with an appropriate type (email, password, text) and a name attribute for the submitted key. A common mistake is submitting credentials with GET (exposing them in the URL) or forgetting name.",
    },
    {
      keyPointsUk: [
        "method=\"post\" передає дані в тілі запиту, а не в адресному рядку",
        "<input type=\"email\"> та type=\"password\" вмикають підказки й маскування",
        "Типова помилка: класти поля поза <form> або надсилати форму входу через GET",
      ],
      keyPointsEn: [
        "method=\"post\" sends form data in the request body rather than the URL",
        "<input type=\"email\"> and type=\"password\" enable browser hints and masking",
        "Common mistake: placing inputs outside <form> or using GET for login forms",
      ],
      code: `<form method="post" action="/api/login">
  <input type="email" name="email" />
  <input type="password" name="password" />
</form>`,
      language: "html",
    },
  ),

  "html-forms-polish": concept(
    "prog-concept-html-forms-polish",
    "Зв'язок label, required та type у button",
    "Linking label, required, and button type",
    {
      uk: "Атрибут for у <label> повинен точно збігатися з id відповідного <input>: тоді клік по підпису фокусує поле, а скрінрідер озвучує його назву. Атрибут required забороняє браузеру відправляти порожнє поле, а <button type=\"submit\"> запускає надсилання форми. Типова помилка — переплутати name і id у зв'язці for/id або забути type=\"button\" для допоміжних кнопок всередині форми.",
      en: "A <label>'s for attribute must match the target <input>'s id so clicking the label focuses the field and screen readers announce it. The required attribute prevents submitting an empty field, and <button type=\"submit\"> submits the form. A common mistake is matching for to name instead of id, or omitting type=\"button\" on non-submit buttons inside a form.",
    },
    {
      keyPointsUk: [
        "<label for=\"email\"> зв'язується саме з id=\"email\", а не з name",
        "required вмикає базову клієнтську перевірку заповнення",
        "Типова помилка: <button> без type усередині <form> за замовчуванням є submit",
      ],
      keyPointsEn: [
        "<label for=\"email\"> binds to id=\"email\", not name",
        "required enables built-in browser validation against empty submission",
        "Common mistake: a <button> without type inside <form> defaults to submit",
      ],
      code: `<label for="email">Email</label>
<input id="email" name="email" type="email" required />
<button type="submit">Send</button>`,
      language: "html",
    },
  ),

  "html-semantic": concept(
    "prog-concept-html-semantic",
    "Семантичні регіони сторінки",
    "Semantic page landmarks",
    {
      uk: "Семантичні теги (<header>, <nav>, <main>, <article>, <footer>) описують роль блоку, а не лише його вигляд. Це покращує навігацію для скрінрідерів, SEO та читабельність коду: <nav> містить основну навігацію, <main> — унікальний контент сторінки, а <article> — самостійну публікацію (пост, картку новини). Типова помилка — будувати весь каркас із безликих <div> або вставляти кілька <main>.",
      en: "Semantic tags (<header>, <nav>, <main>, <article>, <footer>) communicate a region's meaning, not just layout. They improve screen-reader navigation, SEO, and readability: <nav> holds primary navigation, <main> holds the unique page content, and <article> wraps a self-contained item such as a blog post. A common mistake is wrapping everything in <div> or having multiple visible <main> landmarks.",
    },
    {
      keyPointsUk: [
        "<nav> — головні посилання навігації; <article> — самостійний матеріал",
        "<main> має бути один на сторінці й не вкладатися в <header> чи <footer>",
        "Типова помилка: замінювати семантичні теги на <div class=\"nav\">",
      ],
      keyPointsEn: [
        "<nav> marks major navigation links; <article> marks a self-contained piece",
        "Use one visible <main> per page, outside <header> and <footer>",
        "Common mistake: using <div class=\"nav\"> instead of <nav>",
      ],
      code: `<header><nav><a href="/">Home</a></nav></header>
<main><article><h1>Post</h1></article></main>
<footer>© 2027 EduForge</footer>`,
      language: "html",
    },
  ),

  "html-depth-meta": concept(
    "prog-concept-html-depth-meta",
    "Метадані документа, мова та доступність (a11y)",
    "Document metadata, language, and accessibility (a11y)",
    {
      uk: "Атрибут lang на <html> підказує браузеру та скрінрідерам мову тексту й правила вимови. Метатег viewport налаштовує коректне масштабування на мобільних екранах, а aria-label дає текстову назву іконковим кнопкам без видимого тексту. Типова помилка — забувати viewport (сторінка стає мікроскопічною на телефоні) або ставити кнопку з одним символом «×» без aria-label.",
      en: "The lang attribute on <html> tells browsers and screen readers the document's language and pronunciation rules. The viewport meta tag ensures proper responsive scaling on mobile devices, and aria-label gives icon-only buttons an accessible name. A common mistake is omitting viewport (causing tiny desktop scaling on mobile) or leaving a \"×\" close button without aria-label.",
    },
    {
      keyPointsUk: [
        "<html lang=\"uk\"> або lang=\"en\" задає мову документа",
        "meta name=\"viewport\" відповідає за адаптивний масштаб на мобільних",
        "Типова помилка: іконкові кнопки без aria-label, які скрінрідер читає просто як «button»",
      ],
      keyPointsEn: [
        "<html lang=\"uk\"> or lang=\"en\" declares the document language",
        "meta name=\"viewport\" enables responsive mobile scaling",
        "Common mistake: icon-only buttons without aria-label that read only as \"button\"",
      ],
      code: `<html lang="uk">
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1" />
</head>
<body><button aria-label="Close">×</button></body>`,
      language: "html",
    },
  ),

  "prog-env-terminal-http": concept(
    "prog-concept-prog-env-terminal-http",
    "Термінал, веб-стек і цикл налагодження",
    "Terminal basics, web stack, and debugging loop",
    {
      uk: "Розробка починається з орієнтації в терміналі (pwd показує поточну папку, ls — список файлів) та розуміння ролей шарів: HTML задає структуру, CSS — вигляд, JavaScript — інтерактивність, а HTTP переносить запити й відповіді між браузером і сервером. Коли щось ламається, дійте відтворювано: відтворіть помилку, прочитайте повідомлення й стек, ізолюйте причину, виправте і перевірте знову. Типова помилка — змінювати код навмання, не прочитавши текст помилки.",
      en: "Development starts with basic terminal navigation (pwd prints the current directory, ls lists files) and knowing each web layer's role: HTML for structure, CSS for styling, JavaScript for interactivity, and HTTP for client-server requests and responses. When something breaks, debug reproducibly: reproduce the failure, read the error and stack trace, isolate the cause, fix, and re-verify. A common mistake is guessing edits without reading the error message.",
    },
    {
      keyPointsUk: [
        "pwd і ls (у CMD: cd / dir) допомагають орієнтуватися в проєкті",
        "HTML (структура) + CSS (стилі) + JS (поведінка) + HTTP (обмін даними)",
        "Типова помилка: змінювати кілька речей одразу без відтворення й читання логів",
      ],
      keyPointsEn: [
        "pwd and ls (in Windows CMD: cd / dir) orient you in a project",
        "HTML (structure) + CSS (styles) + JS (behavior) + HTTP (client-server exchange)",
        "Common mistake: changing multiple things blindly before reading the error output",
      ],
      code: `pwd
ls -la
# Reproduce -> Read error -> Isolate -> Fix -> Re-test`,
      language: "bash",
    },
  ),

  "html-mini-card": concept(
    "prog-concept-html-mini-card",
    "Розділення структури (HTML) та стилів (CSS)",
    "Separating structure (HTML) and styles (CSS)",
    {
      uk: "Навіть у невеликому компоненті на кшталт картки зручно тримати розмітку в index.html, а оформлення — в окремому styles.css, підключеному через <link rel=\"stylesheet\" href=\"styles.css\"> у <head>. Семантичний контейнер <article class=\"card\"> групує заголовок <h1>, опис <p class=\"lead\"> і дію <button>. Типова помилка — забути тег <link> у <head> або писати всі стилі в атрибутах style=\"...\".",
      en: "Even in a small component like a card, keeping markup in index.html and styles in styles.css linked via <link rel=\"stylesheet\" href=\"styles.css\"> in <head> keeps concerns clean. A semantic <article class=\"card\"> groups the <h1> heading, <p class=\"lead\"> copy, and <button>. A common mistake is forgetting the <link> tag in <head> or inlining every rule in style=\"...\".",
    },
    {
      keyPointsUk: [
        "Окремі файли HTML і CSS спрощують підтримку та повторне використання стилів",
        "Клас .card у CSS стилізує <article class=\"card\"> (padding, background)",
        "Типова помилка: вказати неправильний шлях у href або забути rel=\"stylesheet\"",
      ],
      keyPointsEn: [
        "Separate HTML and CSS files keep structure and presentation maintainable",
        "The .card class styles <article class=\"card\"> (padding, background)",
        "Common mistake: wrong href path or omitting rel=\"stylesheet\"",
      ],
      code: `<link rel="stylesheet" href="styles.css" />
<article class="card">
  <h1>EduForge</h1>
  <p class="lead">Learn step by step.</p>
  <button>Start</button>
</article>`,
      language: "html",
    },
  ),

  /* ——— CSS ——— */
  "css-box": concept(
    "prog-concept-css-box",
    "Блокова модель CSS (Box model)",
    "The CSS Box Model",
    {
      uk: "Кожен елемент у CSS складається з чотирьох шарів зсередини назовні: content → padding (внутрішній відступ) → border (рамка) → margin (зовнішній відступ між сусідами). Властивість box-sizing: border-box включає padding і border у задану width, що робить сітки передбачуваними. Типова помилка — плутати padding і margin: фон елемента видно під padding, але не під margin.",
      en: "Every CSS element has four nested layers from inside out: content → padding (inner space) → border → margin (outer space between siblings). Setting box-sizing: border-box includes padding and border inside width, making layouts predictable. A common mistake is confusing padding with margin: backgrounds cover padding, never margin.",
    },
    {
      keyPointsUk: [
        "Порядок зсередини назовні: content → padding → border → margin",
        "padding відсуває вміст від рамки; margin відсуває сусідні елементи",
        "Типова помилка: не враховувати, що за замовчуванням padding збільшує ширину (content-box)",
      ],
      keyPointsEn: [
        "Inside-out order: content → padding → border → margin",
        "padding adds inner breathing room; margin separates neighboring boxes",
        "Common mistake: forgetting that default content-box adds padding on top of width",
      ],
      code: `.card {
  box-sizing: border-box;
  padding: 16px;
  border: 1px solid #ddd;
  margin: 12px 0;
}`,
      language: "css",
    },
  ),

  "css-flex": concept(
    "prog-concept-css-flex",
    "Flexbox: головна та поперечна осі",
    "Flexbox: main and cross axes",
    {
      uk: "display: flex перетворює контейнер на flex-контейнер і розташовує прямих нащадків уздовж головної осі (за замовчуванням flex-direction: row — уздовж напрямку рядка тексту). justify-content вирівнює елементи вздовж головної осі, а align-items — уздовж поперечної. Типова помилка — намагатися центрувати по вертикалі через justify-content, коли flex-direction лишився row.",
      en: "display: flex turns a box into a flex container and lays out direct children along the main axis (flex-direction: row by default, following inline text direction). justify-content aligns items along the main axis, while align-items aligns them along the cross axis. A common mistake is using justify-content for vertical centering while flex-direction is still row.",
    },
    {
      keyPointsUk: [
        "display: flex вмикає flex-контекст для прямих дочірніх елементів",
        "justify-content керує головною віссю, align-items — поперечною",
        "Типова помилка: плутати осі після зміни flex-direction на column",
      ],
      keyPointsEn: [
        "display: flex establishes a flex formatting context for direct children",
        "justify-content aligns along the main axis; align-items along the cross axis",
        "Common mistake: forgetting that flex-direction: column swaps which axis is vertical",
      ],
      code: `.row {
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
}`,
      language: "css",
    },
  ),

  "css-colors": concept(
    "prog-concept-css-colors",
    "Кольори, HEX-коди та фон",
    "Colors, HEX codes, and backgrounds",
    {
      uk: "Властивість color задає колір тексту, а background-color (або скорочення background) — колір фону. У HEX-форматі #RRGGBB кожна пара шістнадцяткових цифр задає червоний, зелений і синій канали (#000000 або скорочено #000 — чорний, #fff — білий). Типова помилка — задати світлий текст на світлому фоні з низьким контрастом або забути символ # перед HEX-кодом.",
      en: "color sets the foreground text color, while background-color (or the background shorthand) sets the box fill. In #RRGGBB HEX notation, each pair encodes red, green, and blue channels (#000000 or #000 is black, #fff is white). A common mistake is picking low-contrast text/background pairs or omitting the leading # in a HEX value.",
    },
    {
      keyPointsUk: [
        "color — текст, background-color — фон елемента",
        "#000 / #000000 — чорний (мінімум усіх каналів), #fff — білий",
        "Типова помилка: забувати # перед HEX або ігнорувати контрастність тексту",
      ],
      keyPointsEn: [
        "color styles text; background-color fills the box background",
        "#000 / #000000 is black (all channels zero); #fff is white",
        "Common mistake: omitting # before HEX digits or ignoring text contrast",
      ],
      code: `.badge {
  color: #000000;
  background-color: #f3f4f6;
}`,
      language: "css",
    },
  ),

  "css-depth-responsive": concept(
    "prog-concept-css-depth-responsive",
    "Адаптивність, @media та mobile-first",
    "Responsive design, @media, and mobile-first",
    {
      uk: "Правило @media застосовує стилі лише за певних умов екрана (наприклад, max-width або min-width). Підхід mobile-first починає з базових стилів для вузьких екранів і додає розширення через min-width для планшетів і десктопів. Для зображень max-width: 100%; height: auto; не дає їм виходити за межі контейнера. Типова помилка — задавати фіксовані ширини в px, що спричиняє горизонтальний скрол на телефоні.",
      en: "An @media rule applies styles conditionally based on viewport dimensions (such as max-width or min-width). Mobile-first writes base styles for small screens first and layers larger layouts with min-width breakpoints. Setting max-width: 100%; height: auto; on images prevents them from overflowing their container. A common mistake is hard-coding wide fixed pixel widths that cause horizontal scrolling on phones.",
    },
    {
      keyPointsUk: [
        "@media (...) обмежує стилі за шириною екрана",
        "Mobile-first: базові правила для мобільних, далі @media (min-width: ...)",
        "Типова помилка: фіксована width: 900px на картці чи картинці без max-width: 100%",
      ],
      keyPointsEn: [
        "@media (...) scopes CSS rules to viewport conditions",
        "Mobile-first builds small-screen defaults first, then enhances with min-width",
        "Common mistake: fixed pixel widths without max-width: 100%, breaking mobile layouts",
      ],
      code: `img { max-width: 100%; height: auto; }
@media (max-width: 600px) {
  .nav { display: none; }
}`,
      language: "css",
    },
  ),

  "css-mini-hero": concept(
    "prog-concept-css-mini-hero",
    "Центрування Hero-секції через Flexbox",
    "Centering a Hero section with Flexbox",
    {
      uk: "Hero-секція — це перший видимий блок сторінки із заголовком <h1> та коротким описом <p>. Поєднання display: flex із justify-content: center та align-items: center центрує контент по обох осях, а min-height: 200px гарантує достатню висоту без обрізання тексту на вузьких екранах. Типова помилка — ставити жорстку height замість min-height, через що довгий текст вилазить за межі блоку.",
      en: "A hero section is the top focal banner with an <h1> headline and supporting <p>. Combining display: flex with justify-content: center and align-items: center centers content along both axes, while min-height: 200px guarantees vertical presence without clipping taller content. A common mistake is using a fixed height instead of min-height, causing text overflow on narrow screens.",
    },
    {
      keyPointsUk: [
        "display: flex + justify-content + align-items центрують вміст",
        "min-height безпечніше за height, бо блок може рости за текстом",
        "Типова помилка: забути flex-direction: column, коли h1 і p мають стояти один під одним",
      ],
      keyPointsEn: [
        "display: flex + justify-content + align-items centers content cleanly",
        "min-height is safer than fixed height because the box can grow with text",
        "Common mistake: forgetting flex-direction: column when stacking h1 above p",
      ],
      code: `.hero {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  min-height: 200px;
  background: #111827;
}`,
      language: "css",
    },
  ),

  /* ——— JavaScript ——— */
  "js-functions": concept(
    "prog-concept-js-functions",
    "Оголошення функцій та стрілкові функції",
    "Function declarations and arrow functions",
    {
      uk: "Функція інкапсулює повторну логіку, приймає параметри й повертає результат через return. Стрілкова функція const f = (n) => n * 2 — це лаконічний синтаксис із неявним return для одного виразу. Типова помилка — додати фігурні дужки { n * 2 } без слова return: тоді функція поверне undefined.",
      en: "A function encapsulates reusable logic, accepts parameters, and returns a value with return. An arrow function like const f = (n) => n * 2 provides concise syntax with an implicit return for a single expression. A common mistake is adding curly braces { n * 2 } without an explicit return, which makes the function return undefined.",
    },
    {
      keyPointsUk: [
        "function sum(a, b) { return a + b; } і (a, b) => a + b виконують одну задачу",
        "Стрілкова функція без фігурних дужок повертає вираз автоматично",
        "Типова помилка: забути return у тілі з фігурними дужками { ... }",
      ],
      keyPointsEn: [
        "function sum(a, b) { return a + b; } and (a, b) => a + b compute the same result",
        "An arrow function without braces implicitly returns its expression",
        "Common mistake: omitting return after adding { ... } braces",
      ],
      code: `function sum(a, b) { return a + b; }
const double = (n) => n * 2;
console.log(double(4)); // 8`,
      language: "javascript",
    },
  ),

  "js-arrays": concept(
    "prog-concept-js-arrays",
    "Масиви: length, push та map",
    "Arrays: length, push, and map",
    {
      uk: "Масив зберігає впорядкований список елементів з індексацією від 0, а властивість .length показує кількість елементів. Метод push() додає елемент у кінець і змінює масив на місці, тоді як map() створює новий масив перетворених значень, не мутуючи початковий. Типова помилка — плутати мутуючі методи (push, splice) з немутуючими (map, slice).",
      en: "An array stores an ordered zero-indexed list, and .length reports its element count. push() appends an element in place (mutating the array), whereas map() returns a brand-new transformed array without mutating the original. A common mistake is confusing mutating methods (push, splice) with non-mutating ones (map, slice).",
    },
    {
      keyPointsUk: [
        "a.length повертає кількість елементів (для [1, 2, 3] це 3)",
        "arr.push(x) додає в кінець; arr.map(fn) повертає новий масив",
        "Типова помилка: очікувати, що push() поверне новий масив (він повертає нову довжину)",
      ],
      keyPointsEn: [
        "a.length gives the item count (3 for [1, 2, 3])",
        "arr.push(x) appends in place; arr.map(fn) returns a new array",
        "Common mistake: assuming push() returns the array (it returns the new length)",
      ],
      code: `const nums = [1, 2, 3];
nums.push(4);
const doubled = nums.map((n) => n * 2);`,
      language: "javascript",
    },
  ),

  "js-map-filter": concept(
    "prog-concept-js-map-filter",
    "Перетворення через map та відбір через filter",
    "Transforming with map and selecting with filter",
    {
      uk: "map(fn) перетворює кожен елемент і повертає новий масив тієї самої довжини, а filter(predicate) залишає лише елементи, для яких функція повернула true. На відміну від forEach(), який завжди повертає undefined і служить для побічних ефектів, map і filter можна об'єднувати в ланцюжки. Типова помилка — використовувати map замість forEach, ігноруючи повернутий масив, або забувати return у callback.",
      en: "map(fn) transforms every element and returns a new array of the same length, while filter(predicate) keeps only items where the predicate returns true. Unlike forEach()—which returns undefined for side effects—map and filter compose cleanly in chains. A common mistake is using map only for side effects or forgetting to return a value from the callback.",
    },
    {
      keyPointsUk: [
        "map змінює значення елементів; filter відбирає за умовою",
        "forEach повертає undefined, тому не підходить для ланцюжків перетворень",
        "Типова помилка: передавати у filter функцію, що повертає число замість булевої умови",
      ],
      keyPointsEn: [
        "map transforms each item; filter keeps items matching a boolean predicate",
        "forEach returns undefined, so it cannot be chained like map/filter",
        "Common mistake: forgetting return inside a block callback, yielding all undefined",
      ],
      code: `const nums = [1, 2, 3, 4];
const doubled = nums.map((n) => n * 2);
const evens = nums.filter((n) => n % 2 === 0);`,
      language: "javascript",
    },
  ),

  "js-dom": concept(
    "prog-concept-js-dom",
    "Пошук вузлів DOM, textContent та події",
    "Querying DOM nodes, textContent, and events",
    {
      uk: "DOM подає HTML-сторінку як дерево об'єктів. document.getElementById('app') швидко знаходить елемент за id, textContent безпечно змінює його текст без парсингу HTML, а addEventListener('click', handler) підписує функцію на подію. Типова помилка — передавати '#' у getElementById('#app') (решітка потрібна лише у querySelector) або викликати handler() замість передачі посилання handler.",
      en: "The DOM exposes an HTML page as an object tree. document.getElementById('app') finds an element by id, textContent safely updates its plain text without parsing HTML, and addEventListener('click', handler) registers an event callback. A common mistake is passing '#app' to getElementById (the # is only for querySelector) or calling handler() immediately instead of passing handler.",
    },
    {
      keyPointsUk: [
        "getElementById('app') приймає ім'я id без символу #",
        "textContent безпечніший за innerHTML для звичайного тексту (захищає від XSS)",
        "Типова помилка: писати addEventListener('click', handler()) замість handler",
      ],
      keyPointsEn: [
        "getElementById('app') takes the bare id without a leading #",
        "textContent is safer than innerHTML for plain text (prevents XSS)",
        "Common mistake: writing addEventListener('click', handler()) instead of passing handler",
      ],
      code: `const app = document.getElementById("app");
app.textContent = "Ready";
app.addEventListener("click", () => console.log("Clicked"));`,
      language: "javascript",
    },
  ),

  "js-classlist-toggle": concept(
    "prog-concept-js-classlist-toggle",
    "Керування CSS-класами через classList",
    "Managing CSS classes with classList",
    {
      uk: "Властивість element.classList дає зручні методи для перемикання стану інтерфейсу без ручної роботи з рядками: add('c') додає клас, remove('c') прибирає, toggle('active') перемикає, а contains('open') повертає true або false. Типова помилка — перезаписувати element.className = 'active', що стирає всі інші класи елемента.",
      en: "element.classList offers clean methods to toggle UI state without manual string manipulation: add('c') adds a class, remove('c') removes it, toggle('active') flips it, and contains('open') returns a boolean. A common mistake is assigning element.className = 'active', which wipes out all other classes on the element.",
    },
    {
      keyPointsUk: [
        "add / remove / toggle змінюють конкретний клас, зберігаючи решту",
        "classList.contains('open') повертає boolean (true або false)",
        "Типова помилка: ставити крапку перед іменем класу (classList.add('.active'))",
      ],
      keyPointsEn: [
        "add / remove / toggle update one class while preserving existing classes",
        "classList.contains('open') returns a boolean (true or false)",
        "Common mistake: including a leading dot like classList.add('.active')",
      ],
      code: `btn.classList.toggle("active");
if (modal.classList.contains("open")) {
  modal.classList.remove("open");
}`,
      language: "javascript",
    },
  ),

  "js-event-delegation": concept(
    "prog-concept-js-event-delegation",
    "Спливання подій та делегування через closest()",
    "Event bubbling and delegation with closest()",
    {
      uk: "Більшість подій (наприклад, click) спливають від елемента-цілі вгору до батьків. Делегування вішає один слухач на спільний контейнер (ul) і знаходить потрібний елемент списку через e.target.closest('li') — це працює навіть для пунктів, доданих динамічно, і коли клік прийшовся на вкладений <span>. Типова помилка — перевіряти лише e.target.tagName === 'LI', ігноруючи кліки по дочірніх тегах всередині li.",
      en: "Most DOM events (such as click) bubble up from the target element to ancestors. Event delegation attaches one listener to a shared container (ul) and locates the matching item with e.target.closest('li')—handling dynamically added items and clicks on nested <span> elements alike. A common mistake is checking only e.target.tagName === 'LI', which misses clicks on children inside the li.",
    },
    {
      keyPointsUk: [
        "Один слухач на контейнері обслуговує всі поточні й майбутні дочірні елементи",
        "e.target.closest('li') піднімається від місця кліку до найближчого <li>",
        "Типова помилка: не перевіряти if (!item) перед роботою з результатом closest()",
      ],
      keyPointsEn: [
        "One container listener handles both existing and dynamically added children",
        "e.target.closest('li') walks upward from the clicked node to the nearest <li>",
        "Common mistake: forgetting to guard for null when closest() finds no match",
      ],
      code: `list.addEventListener("click", (e) => {
  const item = e.target.closest("li");
  if (item) item.classList.toggle("done");
});`,
      language: "javascript",
    },
  ),

  "js-fetch-json": concept(
    "prog-concept-js-fetch-json",
    "Запити fetch: перевірка res.ok та res.json()",
    "fetch requests: checking res.ok and res.json()",
    {
      uk: "Функція fetch(url) повертає Promise із об'єктом Response. Вона не кидає виняток на HTTP 404 або 500, тому завжди перевіряйте res.ok (статуси 200–299) перед викликом await res.json(), який асинхронно розбирає JSON-тіло. Типова помилка — забути await перед res.json() або пропустити перевірку if (!res.ok).",
      en: "fetch(url) returns a Promise resolving to a Response object. Because fetch does not reject on HTTP 404 or 500, always check res.ok (status 200–299) before calling await res.json() to parse the response body asynchronously. A common mistake is forgetting await on res.json() or skipping if (!res.ok).",
    },
    {
      keyPointsUk: [
        "res.ok === true лише для успішних HTTP-статусів 200–299",
        "res.json() повертає Promise, тому потрібен await",
        "Типова помилка: вважати, що try/catch сам зловить 404 без перевірки res.ok",
      ],
      keyPointsEn: [
        "res.ok is true only for HTTP 200–299 responses",
        "res.json() is asynchronous and requires await",
        "Common mistake: expecting try/catch alone to catch HTTP 404 without checking res.ok",
      ],
      code: `async function loadUser(id) {
  const res = await fetch("/api/user/" + id);
  if (!res.ok) throw new Error("HTTP " + res.status);
  return await res.json();
}`,
      language: "javascript",
    },
  ),

  "js-depth-async": concept(
    "prog-concept-js-depth-async",
    "Проміси, мікрозадачі та async/await",
    "Promises, microtasks, and async/await",
    {
      uk: "Promise перебуває в одному з трьох станів: pending, fulfilled або rejected. Колбеки .then() виконуються в черзі мікрозадач — після завершення поточного синхронного коду, тому синхронні console.log(1) і console.log(3) спрацюють раніше за Promise.resolve().then(() => console.log(2)). Ключове слово await призупиняє лише async-функцію до завершення промісу. Типова помилка — очікувати, що .then() виконається миттєво синхронно.",
      en: "A Promise has three states: pending, fulfilled, or rejected. .then() callbacks run in the microtask queue after the current synchronous stack finishes, so synchronous logs (1, 3) print before Promise.resolve().then(() => console.log(2)). The await keyword pauses only the enclosing async function until the Promise settles. A common mistake is assuming .then() runs synchronously.",
    },
    {
      keyPointsUk: [
        "Стани Promise: pending → fulfilled або rejected",
        "Мікрозадачі (.then / await) виконуються після синхронного коду",
        "Типова помилка: використовувати await поза async-функцією (не на верхньому рівні модуля)",
      ],
      keyPointsEn: [
        "Promise states: pending → fulfilled or rejected",
        "Microtasks (.then / await) run after the current synchronous call stack",
        "Common mistake: assuming Promise.resolve().then(...) runs before the next synchronous line",
      ],
      code: `console.log(1);
Promise.resolve().then(() => console.log(2));
console.log(3); // Output: 1, 3, 2`,
      language: "javascript",
    },
  ),

  "prog-form-handling": concept(
    "prog-concept-prog-form-handling",
    "Перехоплення submit форми в JavaScript",
    "Intercepting form submission in JavaScript",
    {
      uk: "За замовчуванням надсилання <form> перезавантажує сторінку й робить браузерний GET/POST перехід. Щоб обробити форму в JS (перевірити поля, відправити через fetch), повісьте слухач на подію 'submit' і викличте e.preventDefault() першим рядком. Типова помилка — вішати обробник на click кнопки замість submit форми (тоді натискання Enter у полі обходить вашу валідацію).",
      en: "By default, submitting a <form> reloads the page with a browser GET/POST navigation. To handle submission in JavaScript (validate fields, send via fetch), listen to the 'submit' event and call e.preventDefault() first. A common mistake is listening only to the button's click event instead of form submit, which bypasses validation when the user presses Enter.",
    },
    {
      keyPointsUk: [
        "e.preventDefault() зупиняє стандартне перезавантаження сторінки",
        "Слухайте 'submit' на <form>, щоб перехоплювати й клік, і клавішу Enter",
        "Типова помилка: забути preventDefault() і дивуватися, чому сторінка оновилася",
      ],
      keyPointsEn: [
        "e.preventDefault() stops the default full-page reload",
        "Listen to 'submit' on <form> so both button clicks and Enter key are handled",
        "Common mistake: omitting preventDefault() and losing JS state on page reload",
      ],
      code: `form.addEventListener("submit", (e) => {
  e.preventDefault();
  console.log("Validated and ready to send");
});`,
      language: "javascript",
    },
  ),

  "prog-fetch-flow": concept(
    "prog-concept-prog-fetch-flow",
    "POST-запит із JSON та обробка HTTP-помилок",
    "POST JSON requests and HTTP error handling",
    {
      uk: "Для надсилання JSON через fetch вкажіть method: 'POST', заголовок 'Content-Type': 'application/json' і перетворіть об'єкт на рядок через JSON.stringify(payload). Пам'ятайте: fetch відхиляє Promise лише при мережевому збої (відсутній інтернет, CORS, обрив), а HTTP 404/500 — це валідна відповідь сервера, яку треба перевіряти через res.ok. Типова помилка — передавати в body сирий JS-об'єкт без JSON.stringify().",
      en: "To send JSON with fetch, set method: 'POST', header 'Content-Type': 'application/json', and serialize the body with JSON.stringify(payload). Remember: fetch only rejects on network failures, while HTTP 404/500 are valid server responses that must be checked via res.ok. A common mistake is passing a raw JS object to body without JSON.stringify().",
    },
    {
      keyPointsUk: [
        "body приймає рядок: серіалізуйте об'єкт через JSON.stringify()",
        "fetch відхиляє Promise лише при мережевій помилці; 4xx/5xx перевіряйте через res.ok",
        "Типова помилка: забути заголовок Content-Type: application/json",
      ],
      keyPointsEn: [
        "body expects a string: serialize objects with JSON.stringify()",
        "fetch rejects only on network errors; inspect res.ok for 4xx/5xx responses",
        "Common mistake: omitting Content-Type: application/json so the server cannot parse JSON",
      ],
      code: `const res = await fetch("/api/feedback", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ message: "Great lesson" }),
});
if (!res.ok) throw new Error("HTTP " + res.status);`,
      language: "javascript",
    },
  ),

  "prog-form-fetch-combined": concept(
    "prog-concept-prog-form-fetch-combined",
    "Повний цикл форми: від submit до try/catch",
    "Full form flow: from submit to try/catch",
    {
      uk: "Надійний сценарій відправки форми має чітку послідовність: e.preventDefault() → зібрати payload → показати стан завантаження → надіслати fetch → перевірити res.ok. Обгортка try { ... } catch (err) { statusEl.textContent = err.message; } гарантує, що користувач побачить зрозуміле повідомлення при збої мережі чи сервера. Типова помилка — показувати «Успішно» ще до того, як await fetch(...) завершився.",
      en: "A reliable form submission follows a clear order: e.preventDefault() → build payload → show loading status → send fetch → check res.ok. Wrapping the call in try { ... } catch (err) { statusEl.textContent = err.message; } ensures the user sees a clear error if the network or server fails. A common mistake is showing a success message before awaiting the response.",
    },
    {
      keyPointsUk: [
        "Порядок: preventDefault → payload → статус → fetch → перевірка відповіді",
        "У блоці catch повідомлення помилки зберігається в err.message",
        "Типова помилка: не оновлювати статус у catch, залишаючи інтерфейс у вічному «Завантаження…»",
      ],
      keyPointsEn: [
        "Order: preventDefault → payload → loading status → fetch → check response",
        "Inside catch(err), the readable description is on err.message",
        "Common mistake: forgetting to clear the loading state on failure",
      ],
      code: `try {
  await sendForm(payload);
  statusEl.textContent = "Saved";
} catch (err) {
  statusEl.textContent = "Error: " + err.message;
}`,
      language: "javascript",
    },
  ),

  "js-mini-counter": concept(
    "prog-concept-js-mini-counter",
    "Стан інтерфейсу в міні-проєкті лічильника",
    "UI state in a mini counter project",
    {
      uk: "Інтерактивний віджет поєднує три шари: HTML дає елементи з id (#count, #inc), CSS задає типографіку, а JS зберігає змінну стану (let count = 0), реагує на клік через addEventListener('click', ...) і синхронізує DOM через textContent. Типова помилка — читати число щоразу з DOM як рядок і отримувати '0' + 1 === '01' замість 1.",
      en: "An interactive widget ties three layers together: HTML provides elements with ids (#count, #inc), CSS styles them, and JS holds the state variable (let count = 0), listens via addEventListener('click', ...), and updates the DOM with textContent. A common mistake is adding 1 to a DOM string and getting '01' instead of 1.",
    },
    {
      keyPointsUk: [
        "Зберігайте число в JS-змінній, а в DOM лише відображайте актуальне значення",
        "getElementById + addEventListener('click') + textContent — базовий цикл оновлення",
        "Типова помилка: забувати підключити скрипт наприкінці body або з defer",
      ],
      keyPointsEn: [
        "Keep the numeric counter in a JS variable and render it into the DOM",
        "getElementById + addEventListener('click') + textContent is the core update loop",
        "Common mistake: running the script before the DOM loads (missing defer)",
      ],
      code: `let count = 0;
const out = document.getElementById("count");
document.getElementById("inc").addEventListener("click", () => {
  count += 1;
  out.textContent = String(count);
});`,
      language: "javascript",
    },
  ),

  /* ——— TypeScript ——— */
  "ts-interfaces": concept(
    "prog-concept-ts-interfaces",
    "Інтерфейси, необов'язкові поля та масиви типів",
    "Interfaces, optional fields, and typed arrays",
    {
      uk: "interface описує форму об'єкта: які властивості та типи він має. Знак питання після імені поля (name?: string) позначає необов'язкову властивість, а string[] — масив рядків. Типова помилка — забувати перевірити необов'язкове поле перед викликом його методів (наприклад, user.name.toUpperCase() без перевірки).",
      en: "An interface describes an object's shape—its property names and types. A question mark after a property name (name?: string) marks it optional, and string[] types an array of strings. A common mistake is calling methods on an optional property without checking for undefined first.",
    },
    {
      keyPointsUk: [
        "interface User { id: number; name?: string; } задає контракт об'єкта",
        "Поле з ? може бути відсутнім (undefined)",
        "Типова помилка: писати const tags = [] без анотації типу, отримуючи never[] або any[]",
      ],
      keyPointsEn: [
        "interface User { id: number; name?: string; } defines an object contract",
        "The ? suffix marks a property optional (may be undefined)",
        "Common mistake: initializing const tags = [] without a type annotation",
      ],
      code: `interface User {
  id: number;
  name?: string;
}
const tags: string[] = ["ts", "web"];`,
      language: "typescript",
    },
  ),

  "ts-generics-intro": concept(
    "prog-concept-ts-generics-intro",
    "Дженерики (параметризовані типи)",
    "Generics (parameterized types)",
    {
      uk: "Дженерики (<T>) дозволяють писати функції та структури даних, які працюють із будь-яким типом і зберігають зв'язок між входом і виходом. У function id<T>(x: T): T компілятор автоматично виводить T із аргументу: для числа повернеться number, для рядка — string. Типова помилка — використовувати any замість <T>, втрачаючи автодоповнення й перевірку типів на виході.",
      en: "Generics (<T>) let you write functions and data structures that work across types while preserving the relationship between input and output. In function id<T>(x: T): T, the compiler infers T from the argument so a number returns number and a string returns string. A common mistake is falling back to any instead of <T>, losing type safety on the return value.",
    },
    {
      keyPointsUk: [
        "<T> — параметр типу, який підставляється під час виклику",
        "id(42) повертає тип number, а не any чи unknown",
        "Типова помилка: використовувати any, коли насправді потрібен дженерик",
      ],
      keyPointsEn: [
        "<T> is a type parameter resolved at the call site",
        "id(42) preserves number rather than widening to any or unknown",
        "Common mistake: reaching for any when a generic keeps full type safety",
      ],
      code: `function id<T>(x: T): T {
  return x;
}
const n = id(42); // number`,
      language: "typescript",
    },
  ),

  "ts-depth-union": concept(
    "prog-concept-ts-depth-union",
    "Об'єднання типів (Union) та звуження (Narrowing)",
    "Union types and type narrowing",
    {
      uk: "Union-тип через вертикальну риску (type Id = string | number) означає, що значення може бути одним із перелічених типів. Щоб безпечно викликати методи конкретного типу, використовуйте звуження (narrowing) — наприклад, if (typeof x === 'string'), усередині якого TypeScript точно знає, що x — це string. Типова помилка — викликати x.toUpperCase() на string | number без попередньої перевірки typeof.",
      en: "A union type using | (type Id = string | number) allows a value to be any of the listed types. To safely call type-specific methods, narrow the union—for instance with if (typeof x === 'string'), inside which TypeScript knows x is string. A common mistake is calling x.toUpperCase() on string | number without narrowing first.",
    },
    {
      keyPointsUk: [
        "string | number дозволяє значення будь-якого з двох типів",
        "typeof x === 'string' звужує union до string у гілці if",
        "Типова помилка: застосовувати жорстке приведення (x as string) замість перевірки typeof",
      ],
      keyPointsEn: [
        "string | number accepts either a string or a number",
        "typeof x === 'string' narrows the union to string inside the if block",
        "Common mistake: forcing (x as string) instead of narrowing safely at runtime",
      ],
      code: `type Id = string | number;
function formatId(id: Id): string {
  return typeof id === "string" ? id.toUpperCase() : "#" + id;
}`,
      language: "typescript",
    },
  ),

  "ts-mini-types": concept(
    "prog-concept-ts-mini-types",
    "Типізована утиліта з інтерфейсом",
    "Typing a utility with an interface",
    {
      uk: "Коли функція приймає об'єкт, опишіть його інтерфейсом (interface User { id: number; name: string }) і явно зазначте тип параметра й результату: function greet(u: User): string. Це фіксує контракт модуля та документує очікувані поля. Типова помилка — типізувати лише аргументи, але забути перевірити код компілятором tsc --noEmit.",
      en: "When a function takes an object, describe its shape with an interface (interface User { id: number; name: string }) and annotate both parameter and return type: function greet(u: User): string. This locks down the module contract. A common mistake is writing types without running tsc --noEmit to verify them.",
    },
    {
      keyPointsUk: [
        "Інтерфейс User гарантує наявність id: number і name: string",
        "Явний тип повернення : string ловить випадковий return іншого типу",
        "Типова помилка: покладатися на очима перевірений код без запуску tsc",
      ],
      keyPointsEn: [
        "interface User guarantees id: number and name: string are present",
        "An explicit : string return type catches accidental wrong returns",
        "Common mistake: skipping tsc --noEmit and missing type errors",
      ],
      code: `export interface User {
  id: number;
  name: string;
}
export function greet(u: User): string {
  return "Hello, " + u.name + " (#" + u.id + ")";
}`,
      language: "typescript",
    },
  ),

  /* ——— React ——— */
  "react-components": concept(
    "prog-concept-react-components",
    "Функціональні компоненти React та JSX",
    "React function components and JSX",
    {
      uk: "У React компонент — це звичайна JavaScript-функція з іменем з великої літери (Hi), яка повертає опис інтерфейсу у вигляді JSX (наприклад, <h1>Hello</h1>). Компоненти легко комбінувати, немов власні HTML-теги (<Hi />). Типова помилка — назвати компонент з малої літери (function hi()), через що React сприйме <hi /> як звичайний HTML-тег.",
      en: "In React, a component is a JavaScript function whose name starts with a capital letter (Hi) and returns UI described in JSX (such as <h1>Hello</h1>). Components compose like custom HTML tags (<Hi />). A common mistake is naming a component in lowercase (function hi()), causing React to treat <hi /> as a built-in HTML tag.",
    },
    {
      keyPointsUk: [
        "Компонент — це функція, що повертає JSX-розмітку",
        "Ім'я компонента завжди пишеться з великої літери (PascalCase)",
        "Типова помилка: повертати два сусідні теги без спільного батька або фрагмента <>...</>",
      ],
      keyPointsEn: [
        "A component is a function returning JSX markup",
        "Component names must be PascalCase so JSX distinguishes them from HTML tags",
        "Common mistake: returning sibling JSX elements without a wrapper or <>...</> fragment",
      ],
      code: `import React from "react";
export function Hi() {
  return <h1>Hello</h1>;
}`,
      language: "tsx",
    },
  ),

  "react-props": concept(
    "prog-concept-react-props",
    "Передача даних через Props",
    "Passing data with Props",
    {
      uk: "Props — це вхідні параметри, які батьківський компонент передає дочірньому (наприклад, <G name=\"Ada\" />). Усередині компонента їх зручно деструктурувати ({ name }), і вони завжди лише для читання (read-only). Типова помилка — намагатися змінити props напряму (props.name = 'Bob'), що порушує односторонній потік даних React.",
      en: "Props are inputs passed from a parent component to a child (for example, <G name=\"Ada\" />). Inside the child you typically destructure them ({ name }), and they are strictly read-only. A common mistake is mutating props directly (props.name = 'Bob'), which breaks React's one-way data flow.",
    },
    {
      keyPointsUk: [
        "Props передаються зверху вниз як атрибути JSX",
        "Props не можна мутувати всередині компонента (read-only)",
        "Типова помилка: забути фігурні дужки в ({ name }) і отримати об'єкт props замість рядка",
      ],
      keyPointsEn: [
        "Props flow top-down as JSX attributes",
        "Props are read-only and must never be mutated by the child",
        "Common mistake: omitting braces in ({ name }) and receiving the whole props object",
      ],
      code: `function Greeting({ name }) {
  return <p>Hello, {name}</p>;
}
// <Greeting name="Ada" /> -> Hello, Ada`,
      language: "jsx",
    },
  ),

  "react-capstone": concept(
    "prog-concept-react-capstone",
    "Шари фронтенду та порядок побудови інтерфейсу",
    "Frontend layers and UI build order",
    {
      uk: "Мінімальний сучасний фронтенд-стек складається з HTML (структура й семантика), CSS (макет і стилі), JavaScript (логіка та дані) і React (компонентна модель). Найчистіший порядок розробки екрана: спочатку семантична розмітка, потім стилі та адаптивність, і лише після цього інтерактивна поведінка й стан. Типова помилка — одразу писати складний стан React, не продумавши структуру й доступність розмітки.",
      en: "The core frontend stack combines HTML (structure and semantics), CSS (layout and visuals), JavaScript (logic and data), and React (component composition). The cleanest build order is markup first, then styles and responsiveness, and finally interactive behavior and state. A common mistake is jumping straight into complex React state before solidifying semantic markup.",
    },
    {
      keyPointsUk: [
        "Стек: HTML → CSS → JS → React, кожен шар має свою відповідальність",
        "Порядок створення UI: розмітка → стилі → інтерактивність",
        "Типова помилка: змішувати бізнес-логіку, запити та верстку в одному гігантському компоненті",
      ],
      keyPointsEn: [
        "Stack: HTML → CSS → JS → React, each layer owning a clear responsibility",
        "Build order: semantic markup → styles → interactive behavior",
        "Common mistake: tangling markup, styling, and data fetching in one monolithic component",
      ],
      code: `// 1. Markup: <section className="card"><h2>...</h2></section>
// 2. Styles: .card { padding: 16px; border-radius: 8px; }
// 3. Behavior: const [open, setOpen] = useState(false);`,
      language: "jsx",
    },
  ),

  "react-depth-effects": concept(
    "prog-concept-react-depth-effects",
    "Побічні ефекти useEffect та функція очищення",
    "useEffect side effects and cleanup",
    {
      uk: "Хук useEffect виконується після рендера компонента і синхронізує його із зовнішніми системами (таймерами, підписками, мережевими запитами). Другий аргумент — масив залежностей: [] запускає ефект після монтування (у dev Strict Mode React спеціально перевіряє цикл mount → cleanup → mount). Повернута функція очищення (return () => clearInterval(id)) зупиняє таймери й підписки при розмонтуванні. Типова помилка — забувати cleanup, що створює витоки пам'яті й подвійні інтервали.",
      en: "useEffect runs after rendering to synchronize a component with external systems (timers, subscriptions, network calls). Its second argument is the dependency array: [] runs on mount (in development Strict Mode, React intentionally runs mount → cleanup → mount to catch bugs). Returning a cleanup function (return () => clearInterval(id)) tears down timers and listeners on unmount or dependency changes. A common mistake is omitting cleanup, causing memory leaks and duplicate intervals.",
    },
    {
      keyPointsUk: [
        "useEffect виконується після рендера залежно від масиву залежностей",
        "Порожній масив [] — запуск при монтуванні; без масиву — після кожного рендера",
        "Типова помилка: створювати setInterval або addEventListener без return () => cleanup()",
      ],
      keyPointsEn: [
        "useEffect runs after render according to its dependency array",
        "An empty [] runs on mount; omitting the array runs after every render",
        "Common mistake: starting setInterval or listeners without returning a cleanup function",
      ],
      code: `useEffect(() => {
  const id = setInterval(() => tick(), 1000);
  return () => clearInterval(id);
}, []);`,
      language: "jsx",
    },
  ),

  "react-mini-toggle": concept(
    "prog-concept-react-mini-toggle",
    "Локальний стан кнопки-перемикача (useState)",
    "Local toggle state with useState",
    {
      uk: "Хук useState(false) повертає пару [on, setOn]: поточне значення та функцію для його оновлення. Обробник onClick={() => setOn((v) => !v)} безпечно інвертує стан, а JSX відображає 'On' або 'Off' залежно від on. Типова помилка — змінювати змінну on = !on напряму без setOn, через що React не перерендерить компонент.",
      en: "useState(false) returns a [on, setOn] tuple: the current state value and its setter. Calling onClick={() => setOn((v) => !v)} safely flips the boolean, and JSX renders 'On' or 'Off' from on. A common mistake is reassigning on = !on without setOn, so React never re-renders.",
    },
    {
      keyPointsUk: [
        "const [on, setOn] = useState(false) ініціалізує булевий стан",
        "Функціональне оновлення setOn((v) => !v) завжди бере актуальне значення",
        "Типова помилка: передавати onClick={setOn(!on)} замість функції () => setOn(...)",
      ],
      keyPointsEn: [
        "const [on, setOn] = useState(false) initializes boolean state",
        "Functional update setOn((v) => !v) always reads the latest state",
        "Common mistake: writing onClick={setOn(!on)} which executes during render",
      ],
      code: `export function Toggle() {
  const [on, setOn] = useState(false);
  return <button className="toggle" onClick={() => setOn((v) => !v)}>{on ? "On" : "Off"}</button>;
}`,
      language: "jsx",
    },
  ),

  /* ——— Git ——— */
  "git-branch": concept(
    "prog-concept-git-branch",
    "Гілки (branches) та злиття (merge)",
    "Branches and merging",
    {
      uk: "Гілка в Git — це легкий вказівник на комміт, що дозволяє ізолювати нову фічу від стабільної main. git branch feature створює гілку, git checkout / git switch перемикає на неї, а git merge об'єднує історію двох гілок. Типова помилка — розробляти все напряму в main, через що неможливо швидко відкласти або відкотити експеримент.",
      en: "A Git branch is a lightweight pointer to a commit that isolates feature work from main. git branch feature creates a branch, git switch / checkout moves to it, and git merge combines branch histories. A common mistake is committing unfinished experiments directly to main.",
    },
    {
      keyPointsUk: [
        "git branch feature створює гілку без перемикання; git switch -c створює й перемикає",
        "git merge об'єднує комміти іншої гілки в поточну",
        "Типова помилка: забути перевірити поточну гілку (git status) перед коммітом",
      ],
      keyPointsEn: [
        "git branch feature creates a branch; git switch -c creates and switches to it",
        "git merge integrates another branch's history into the current branch",
        "Common mistake: committing without checking which branch is currently active",
      ],
      code: `git branch feature
git switch feature
# ...work & commit...
git switch main && git merge feature`,
      language: "bash",
    },
  ),

  "git-collab": concept(
    "prog-concept-git-collab",
    "Pull Request та вирішення конфліктів злиття",
    "Pull Requests and resolving merge conflicts",
    {
      uk: "Pull Request (PR) — це запит на перегляд коду та перевірку CI перед злиттям гілки в основну. Коли дві гілки змінили ті самі рядки, Git зупиняє злиття і вставляє маркери <<<<<<< HEAD, ======= і >>>>>>> branch, щоб людина свідомо обрала правильний результат. Типова помилка — закоммітити файл разом із маркерами <<<<<<< усередині коду.",
      en: "A Pull Request (PR) proposes changes for code review and CI checks before merging into the target branch. When two branches edit the same lines, Git pauses and inserts <<<<<<< HEAD, =======, and >>>>>>> branch markers so a human chooses the right result. A common mistake is committing files with conflict markers still left inside.",
    },
    {
      keyPointsUk: [
        "PR дає команді простір для рев'ю, обговорення та автоперевірок до merge",
        "Маркери <<<<<<< / ======= / >>>>>>> показують конкуруючі версії рядків",
        "Типова помилка: видалити чужі зміни наосліп або лишити маркери конфлікту у файлі",
      ],
      keyPointsEn: [
        "PRs enable peer review and automated CI checks before merging",
        "<<<<<<< / ======= / >>>>>>> delimit the two competing versions of a conflict",
        "Common mistake: committing unresolved conflict markers or blindly discarding teammates' edits",
      ],
      code: `<<<<<<< HEAD
const title = "EduForge";
=======
const title = "EduForge 2027";
>>>>>>> feat/title`,
      language: "text",
    },
  ),

  "git-depth-rebase": concept(
    "prog-concept-git-depth-rebase",
    "Merge проти Rebase: коли що обирати",
    "Merge vs. Rebase: when to use each",
    {
      uk: "git merge зберігає розгалужену історію і створює комміт злиття, не змінюючи існуючі хеші. git rebase переносить ваші локальні комміти поверх свіжої бази, формуючи лінійну історію, але переписує хеші коммітів. Типова помилка — робити rebase вже опублікованої спільної гілки (main/dev), що ламає історію в колег.",
      en: "git merge preserves branching history with a merge commit without altering existing commit hashes. git rebase replays your local commits on top of a newer base for a linear history, rewriting commit hashes in the process. A common mistake is rebasing a shared public branch like main or dev, which diverges everyone else's clones.",
    },
    {
      keyPointsUk: [
        "merge не переписує історію й безпечний для спільних гілок",
        "rebase робить історію фічі лінійною, але змінює SHA-хеші коммітів",
        "Типова помилка: force-push після rebase у спільну гілку замість власної feature-гілки",
      ],
      keyPointsEn: [
        "merge never rewrites history and is safe on shared branches",
        "rebase produces a linear history on private feature branches by rewriting commit hashes",
        "Common mistake: rebasing and force-pushing a shared branch instead of only your own feature branch",
      ],
      code: `# Update private feature branch onto latest dev
git fetch origin
git rebase origin/dev`,
      language: "bash",
    },
  ),

  "git-early-debug": concept(
    "prog-concept-git-early-debug",
    "Щоденна гігієна Git: diff і малі комміти",
    "Daily Git hygiene: diff and small commits",
    {
      uk: "Перед git add завжди переглядайте незастейджені зміни командою git diff — це миттєво виявляє зайві console.log, випадкові правки чи секрети. Невеликі атомарні комміти на окремій гілці легко рев'юїти, відкочувати й ізолювати під час пошуку багів. Типова помилка — накопичувати тиждень роботи в одному гігантському комміті «fix».",
      en: "Always inspect unstaged edits with git diff before staging—it catches stray debug logs, accidental changes, and secrets immediately. Small, atomic commits on a feature branch are easy to review, revert, and bisect when debugging. A common mistake is bundling a week of unrelated changes into one huge \"fix\" commit.",
    },
    {
      keyPointsUk: [
        "git diff показує зміни у робочій директорії до git add",
        "Малі комміти спрощують рев'ю та безпечний відкат помилок",
        "Типова помилка: робити git add . наосліп, не перевіривши git status і git diff",
      ],
      keyPointsEn: [
        "git diff inspects unstaged working-tree edits before git add",
        "Small commits make code review and reverting mistakes straightforward",
        "Common mistake: running git add . blindly without checking git status and git diff",
      ],
      code: `git status
git diff
git add src/card.ts && git commit -m "feat: add card"`,
      language: "bash",
    },
  ),

  "git-mini-commit": concept(
    "prog-concept-git-mini-commit",
    "Базовий цикл комміту: status → add → commit",
    "Core commit cycle: status → add → commit",
    {
      uk: "Стандартний робочий цикл Git складається з трьох кроків: git status (перевірити змінені файли), git add (додати потрібні зміни в індекс/staging) та git commit -m \"feat: ...\" (зафіксувати знімок зі зрозумілим повідомленням). У команді ці комміти живуть на feature-гілці та потрапляють в основну гілку через PR. Типова помилка — запускати git commit без попереднього git add і дивуватися повідомленню «nothing added to commit».",
      en: "The core Git commit cycle has three steps: git status (inspect modified files), git add (stage intended changes), and git commit -m \"feat: ...\" (record a snapshot with a clear message). In team workflows, commits live on a branch and enter the main line via a PR. A common mistake is running git commit before git add and hitting \"nothing added to commit\".",
    },
    {
      keyPointsUk: [
        "git status → git add → git commit -m \"feat: card\"",
        "Зрозумілі повідомлення коммітів (Conventional Commits) полегшують пошук в історії",
        "Типова помилка: забути додати новий файл в індекс перед коммітом",
      ],
      keyPointsEn: [
        "git status → git add → git commit -m \"feat: card\"",
        "Clear commit messages (e.g. Conventional Commits) keep history searchable",
        "Common mistake: forgetting to stage new files before running git commit",
      ],
      code: `git status
git add .
git commit -m "feat: card"`,
      language: "bash",
    },
  ),

  /* ——— Node.js ——— */
  "node-modules": concept(
    "prog-concept-node-modules",
    "Модулі Node.js та package.json",
    "Node.js modules and package.json",
    {
      uk: "У Node.js код розбивають на модулі, щоб не тримати все в одному файлі. У класичному CommonJS імпорт виконується через require('x'), а експорт — через module.exports = handler (у сучасному ESM — import/export). Файл package.json описує метадані проєкту, скрипти та залежності. Типова помилка — змішувати require і module.exports у файлі, налаштованому як ESM (\"type\": \"module\"), без узгодження.",
      en: "Node.js splits code into modules so projects stay maintainable. Classic CommonJS imports with require('x') and exports with module.exports = handler (modern ESM uses import/export). package.json declares project metadata, scripts, and dependencies. A common mistake is mixing CommonJS require/module.exports in an ESM module (\"type\": \"module\").",
    },
    {
      keyPointsUk: [
        "CommonJS: require('./mod') для імпорту, module.exports для експорту",
        "package.json фіксує ім'я, скрипти та залежності проєкту",
        "Типова помилка: перезаписати exports = fn замість module.exports = fn",
      ],
      keyPointsEn: [
        "CommonJS uses require('./mod') to import and module.exports to export",
        "package.json tracks project metadata, scripts, and dependencies",
        "Common mistake: reassigning exports = fn instead of module.exports = fn",
      ],
      code: `// handler.js
function handler(req, res) { res.end("ok"); }
module.exports = handler;`,
      language: "javascript",
    },
  ),

  "node-async": concept(
    "prog-concept-node-async",
    "Асинхронність у Node.js: async і await",
    "Asynchronous Node.js with async and await",
    {
      uk: "Node.js працює в одному потоці подій (event loop), тому операції вводу-виводу (файли, мережа, БД) виконуються асинхронно. Будь-яка async-функція завжди повертає Promise, а await усередині неї чекає завершення операції без блокування event loop. Типова помилка — викликати async-функцію без await або .catch(), залишаючи необроблений Promise.",
      en: "Node.js runs on a single event loop, so I/O operations (files, network, database) are asynchronous. Any async function always returns a Promise, and await inside it suspends only that function without blocking the event loop. A common mistake is calling an async function without await or .catch(), leaving unhandled rejections.",
    },
    {
      keyPointsUk: [
        "async function завжди повертає Promise",
        "await спрощує послідовний асинхронний код і працює з try/catch",
        "Типова помилка: використовувати синхронний readFileSync усередині обробника HTTP-запиту",
      ],
      keyPointsEn: [
        "An async function always returns a Promise",
        "await keeps async code readable and compatible with try/catch",
        "Common mistake: using blocking Sync I/O inside an HTTP request handler",
      ],
      code: `async function loadConfig() {
  const text = await fs.promises.readFile("config.json", "utf8");
  return JSON.parse(text);
}`,
      language: "javascript",
    },
  ),

  "node-depth-env": concept(
    "prog-concept-node-depth-env",
    "Змінні середовища (process.env) та процес Node",
    "Environment variables (process.env) and Node process",
    {
      uk: "Конфігурацію, що залежить від середовища (PORT, DATABASE_URL, API-ключі), читають через process.env, задаючи безпечний дефолт на кшталт process.env.PORT || 3000. Справжній .env ніколи не коммітять у Git — у репозиторії зберігають лише шаблон .env.example без секретів. Метод process.cwd() повертає поточну робочу директорію запуску. Типова помилка — закоммітити .env із паролями або вважати, що process.env.PORT — це число (це завжди рядок або undefined).",
      en: "Environment-specific settings (PORT, DATABASE_URL, API keys) are read from process.env with safe defaults such as process.env.PORT || 3000. Never commit a real .env file to Git—commit only a secret-free .env.example template. process.cwd() returns the current working directory. A common mistake is committing secrets in .env or assuming process.env.PORT is a number (env values are always strings or undefined).",
    },
    {
      keyPointsUk: [
        "process.env.PORT читає змінну середовища (завжди рядок або undefined)",
        ".env тримайте в .gitignore, а в Git додавайте лише .env.example",
        "Типова помилка: покладатися на process.cwd() замість шляху відносно файлу при запуску з іншої папки",
      ],
      keyPointsEn: [
        "process.env.PORT reads an environment variable (always string or undefined)",
        "Keep .env in .gitignore and commit only .env.example without real secrets",
        "Common mistake: assuming process.cwd() is always the script's own directory",
      ],
      code: `const port = Number(process.env.PORT || 3000);
console.log("CWD:", process.cwd(), "PORT:", port);`,
      language: "javascript",
    },
  ),

  "node-mini-server": concept(
    "prog-concept-node-mini-server",
    "Мінімальний HTTP-сервер на Node.js",
    "Minimal HTTP server in Node.js",
    {
      uk: "Вбудований модуль http дозволяє підняти сервер без зовнішніх фреймворків: http.createServer((req, res) => ...) обробляє кожен запит, а server.listen(port) починає приймати з'єднання на порту з process.env.PORT. Скрипт \"start\": \"node server.js\" у package.json стандартизує запуск. Типова помилка — забути викликати res.end(), через що клієнт зависає в очікуванні відповіді.",
      en: "Node's built-in http module creates a server with zero dependencies: http.createServer((req, res) => ...) handles incoming requests, and server.listen(port) binds to process.env.PORT. Adding \"start\": \"node server.js\" in package.json standardizes startup. A common mistake is forgetting res.end(), leaving the client hanging forever.",
    },
    {
      keyPointsUk: [
        "createServer приймає обробник (req, res); listen відкриває порт",
        "Порт краще читати з process.env.PORT || 3000",
        "Типова помилка: не завершити відповідь викликом res.end()",
      ],
      keyPointsEn: [
        "createServer registers the (req, res) handler; listen binds the port",
        "Read the port from process.env.PORT || 3000 for deploy flexibility",
        "Common mistake: forgetting res.end(), causing requests to hang until timeout",
      ],
      code: `const http = require("node:http");
const port = process.env.PORT || 3000;
http.createServer((req, res) => res.end("OK")).listen(port);`,
      language: "javascript",
    },
  ),

  /* ——— Express ——— */
  "express-middleware": concept(
    "prog-concept-express-middleware",
    "Middleware та JSON-відповіді в Express",
    "Express middleware and JSON responses",
    {
      uk: "Middleware в Express — це функція (req, res, next), яка виконується в ланцюжку обробки запиту. Вбудований app.use(express.json()) парсить JSON-тіло в req.body. Якщо middleware не завершує відповідь, воно має викликати next(), інакше запит зависне. Для створення ресурсу повертайте статус 201: res.status(201).json(...). Типова помилка — викликати res.json() і після нього ще й next(), отримуючи помилку «Cannot set headers after they are sent».",
      en: "Express middleware is a (req, res, next) function in the request pipeline. app.use(express.json()) parses JSON request bodies into req.body. If a middleware does not send a response, it must call next() or the request will hang. Use res.status(201).json(...) when creating a resource. A common mistake is calling both res.json() and next(), triggering \"Cannot set headers after they are sent\".",
    },
    {
      keyPointsUk: [
        "next() передає керування наступному middleware або роуту",
        "app.use(express.json()) заповнює req.body для JSON-запитів",
        "Типова помилка: забути return перед res.status(400).json(...) і виконати код далі",
      ],
      keyPointsEn: [
        "next() passes control to the next middleware or route handler",
        "app.use(express.json()) populates req.body for JSON payloads",
        "Common mistake: omitting return before an early res.status(400).json(...)",
      ],
      code: `app.use(express.json());
app.post("/items", (req, res) => {
  res.status(201).json({ ok: true, item: req.body });
});`,
      language: "javascript",
    },
  ),

  "express-rest": concept(
    "prog-concept-express-rest",
    "Основи REST: ресурси та HTTP-методи",
    "REST basics: resources and HTTP methods",
    {
      uk: "У REST URL позначає ресурс у множині (наприклад, /users або /users/:id), а дію задає HTTP-метод: GET читає, POST створює, PUT/PATCH оновлює, DELETE видаляє. Такий контракт передбачуваний для клієнтів і документації. Типова помилка — класти дієслова в URL на кшталт GET /deleteUser замість DELETE /users/:id.",
      en: "In REST, URLs identify plural resources (like /users or /users/:id), while the HTTP method expresses the action: GET reads, POST creates, PUT/PATCH updates, and DELETE removes. This keeps APIs predictable. A common mistake is putting verbs in URLs such as GET /deleteUser instead of DELETE /users/:id.",
    },
    {
      keyPointsUk: [
        "Ресурси називайте іменниками у множині: /users, /orders",
        "Дії виражайте HTTP-методами: GET, POST, PATCH/PUT, DELETE",
        "Типова помилка: змінювати дані через GET-запит (GET має бути безпечним)",
      ],
      keyPointsEn: [
        "Name endpoints with plural nouns: /users, /orders",
        "Express actions via HTTP verbs: GET, POST, PATCH/PUT, DELETE",
        "Common mistake: mutating server state on a GET request",
      ],
      code: `app.get("/users", listUsers);
app.post("/users", createUser);
app.delete("/users/:id", deleteUser);`,
      language: "javascript",
    },
  ),

  "express-capstone": concept(
    "prog-concept-express-capstone",
    "Архітектура бекенду: Node + Express + SQL + тести",
    "Backend architecture: Node + Express + SQL + tests",
    {
      uk: "Мінімальний продакшн-бекенд об'єднує середовище Node.js, HTTP-шар Express (роути, валідація, статуси), реляційну БД SQL для надійного зберігання та автотести. Новий ендпоінт проєктують покроково: контракт і валідація → бізнес-логіка й запит до БД → HTTP-відповідь і тести. Типова помилка — писати сирі SQL-запити просто всередині роута без валідації вхідних даних.",
      en: "A minimal backend stack combines Node.js, Express (routing, validation, status codes), SQL for durable storage, and automated tests. Build each endpoint in order: contract & input validation → business logic & DB query → HTTP response & tests. A common mistake is running unvalidated request payloads directly against SQL inside a route.",
    },
    {
      keyPointsUk: [
        "Шар HTTP (Express) приймає запит і повертає статус; шар даних (SQL) зберігає стан",
        "Завжди перевіряйте вхідні дані перед зверненням до БД",
        "Типова помилка: відкладати тести на потім і ловити регресії вже в продакшні",
      ],
      keyPointsEn: [
        "Express owns HTTP routing/status; SQL owns durable data; tests guard contracts",
        "Validate inputs before touching the database",
        "Common mistake: skipping automated tests until regressions reach production",
      ],
      code: `// Route -> Validate -> Service/SQL -> Status & JSON -> Test`,
      language: "javascript",
    },
  ),

  "express-depth-errors": concept(
    "prog-concept-express-depth-errors",
    "Централізована обробка помилок в Express",
    "Centralized error handling in Express",
    {
      uk: "Обробник помилок в Express вирізняється рівно 4 параметрами: (err, req, res, next). Щоб передати перехоплену помилку в нього, викликайте next(err). У відповіді клієнту повертайте статус 500 і безпечне повідомлення ({ error: 'internal' }), не розкриваючи стек-трейси чи секрети. Типова помилка — опустити 4-й параметр next у сигнатурі: тоді Express не розпізнає функцію як error-middleware.",
      en: "Express recognizes error-handling middleware strictly by its 4-parameter signature: (err, req, res, next). Forward caught errors to it with next(err). Respond with HTTP 500 and a safe payload ({ error: 'internal' }) without leaking stack traces or secrets. A common mistake is omitting the unused 4th parameter next, causing Express to treat it as regular middleware.",
    },
    {
      keyPointsUk: [
        "Error-middleware завжди має арність 4: (err, req, res, next)",
        "next(err) перенаправляє помилку напряму в обробник помилок",
        "Типова помилка: реєструвати error-middleware до роутів (його ставлять останнім)",
      ],
      keyPointsEn: [
        "Error middleware must declare all 4 parameters: (err, req, res, next)",
        "next(err) skips remaining normal handlers and jumps to error middleware",
        "Common mistake: registering error middleware before routes instead of last",
      ],
      code: `app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "internal" });
});`,
      language: "javascript",
    },
  ),

  "express-mini-api": concept(
    "prog-concept-express-mini-api",
    "Health-check ендпоінт та запуск Express-сервера",
    "Health-check endpoint and Express server startup",
    {
      uk: "Ендпоінт GET /health — стандартна точка перевірки для Docker, Kubernetes і балансувальників: він швидко відповідає 200 OK ({ ok: true }), підтверджуючи, що процес живий. Документування прикладу curl у README допомагає будь-кому миттєво перевірити сервіс. Типова помилка — забути app.listen(port) або заблокувати /health важким запитом.",
      en: "A GET /health endpoint is the standard liveness probe for Docker, Kubernetes, and load balancers: it returns 200 OK ({ ok: true }) quickly to confirm the process is up. Documenting a curl example in README lets anyone verify it immediately. A common mistake is omitting app.listen(port) or making /health slow.",
    },
    {
      keyPointsUk: [
        "app.get('/health', ...) повертає 200 OK для моніторингу",
        "app.listen(port) запускає прослуховування вхідних HTTP-з'єднань",
        "Типова помилка: тестувати API лише вручну в браузері без перевірки curl / автотестом",
      ],
      keyPointsEn: [
        "app.get('/health', ...) provides a fast 200 OK liveness endpoint",
        "app.listen(port) binds the Express app to a port",
        "Common mistake: omitting startup logs or a quick curl verification command",
      ],
      code: `const express = require("express");
const app = express();
app.get("/health", (_req, res) => res.json({ ok: true }));
app.listen(3000);`,
      language: "javascript",
    },
  ),

  /* ——— SQL ——— */
  "sql-filter": concept(
    "prog-concept-sql-filter",
    "Фільтрація WHERE, сортування ORDER BY та LIMIT",
    "Filtering with WHERE, sorting with ORDER BY, and LIMIT",
    {
      uk: "WHERE відбирає рядки за умовою, ORDER BY сортує результат за зростанням (ASC, за замовчуванням) або спаданням (DESC), а LIMIT обмежує максимальну кількість повернутих рядків (LIMIT 10 — не більше десяти). Типова помилка — використовувати LIMIT без ORDER BY, отримуючи непередбачуваний порядок рядків.",
      en: "WHERE filters rows by condition, ORDER BY sorts results ascending (ASC, default) or descending (DESC), and LIMIT caps the maximum rows returned (LIMIT 10 returns at most ten rows). A common mistake is using LIMIT without ORDER BY, which yields non-deterministic row order.",
    },
    {
      keyPointsUk: [
        "ORDER BY name ASC (А→Я) або DESC (Я→А)",
        "LIMIT 10 обмежує видачу щонайбільше 10 рядками",
        "Типова помилка: писати LIMIT до ORDER BY (порядок: SELECT → FROM → WHERE → ORDER BY → LIMIT)",
      ],
      keyPointsEn: [
        "ORDER BY name ASC (ascending) or DESC (descending)",
        "LIMIT 10 returns at most ten rows",
        "Common mistake: using LIMIT without ORDER BY or putting clauses out of order",
      ],
      code: `SELECT id, name
FROM users
WHERE active = true
ORDER BY name ASC
LIMIT 10;`,
      language: "sql",
    },
  ),

  "sql-join": concept(
    "prog-concept-sql-join",
    "Об'єднання таблиць через INNER JOIN",
    "Combining tables with INNER JOIN",
    {
      uk: "INNER JOIN поєднує рядки з двох таблиць за умовою ON (зазвичай первинний ключ id дорівнює зовнішньому ключу user_id) і повертає лише ті комбінації, для яких знайдено збіг в обох таблицях. Агрегатні функції (COUNT, SUM, AVG) підсумовують значення по групах. Типова помилка — забути умову ON і отримати декартовий добуток (кожен рядок із кожним).",
      en: "INNER JOIN combines rows from two tables matching an ON condition (usually primary key id = foreign key user_id), returning only matching pairs from both tables. Aggregate functions (COUNT, SUM, AVG) summarize values across rows. A common mistake is omitting ON or joining on the wrong column, causing row multiplication.",
    },
    {
      keyPointsUk: [
        "INNER JOIN повертає лише рядки зі збігами в обох таблицях",
        "ON a.id = b.a_id задає правило зв'язку між таблицями",
        "Типова помилка: використовувати INNER JOIN, коли потрібно зберегти рядки без пари (для цього є LEFT JOIN)",
      ],
      keyPointsEn: [
        "INNER JOIN returns only rows that match in both tables",
        "ON a.id = b.a_id defines how rows are linked",
        "Common mistake: using INNER JOIN when unmatched left rows are needed (use LEFT JOIN instead)",
      ],
      code: `SELECT u.name, o.total
FROM users u
INNER JOIN orders o ON o.user_id = u.id;`,
      language: "sql",
    },
  ),

  "sql-depth-group": concept(
    "prog-concept-sql-depth-group",
    "Групування GROUP BY та фільтрація HAVING",
    "Grouping with GROUP BY and filtering with HAVING",
    {
      uk: "GROUP BY об'єднує рядки зі спільним ключем для обчислення агрегатів (COUNT, SUM). WHERE фільтрує окремі рядки ДО групування, тоді як HAVING фільтрує вже сформовані групи ПІСЛЯ агрегації (наприклад, HAVING COUNT(*) > 1). Типова помилка — писати WHERE COUNT(*) > 1, що викликає синтаксичну помилку SQL.",
      en: "GROUP BY collapses rows sharing a key so aggregates (COUNT, SUM) can be computed per group. WHERE filters individual rows BEFORE grouping, whereas HAVING filters aggregated groups AFTER grouping (e.g., HAVING COUNT(*) > 1). A common mistake is writing WHERE COUNT(*) > 1, which is invalid SQL.",
    },
    {
      keyPointsUk: [
        "Порядок: SELECT → FROM → WHERE → GROUP BY → HAVING → ORDER BY",
        "WHERE фільтрує рядки; HAVING фільтрує агреговані групи",
        "Типова помилка: вибирати в SELECT неагреговану колонку, якої немає в GROUP BY",
      ],
      keyPointsEn: [
        "Clause order: SELECT → FROM → WHERE → GROUP BY → HAVING → ORDER BY",
        "WHERE filters raw rows; HAVING filters aggregated groups",
        "Common mistake: putting an aggregate like COUNT(*) in WHERE instead of HAVING",
      ],
      code: `SELECT user_id, COUNT(*) AS order_count
FROM orders
GROUP BY user_id
HAVING COUNT(*) > 1;`,
      language: "sql",
    },
  ),

  "sql-mini-join": concept(
    "prog-concept-sql-mini-join",
    "Практичний JOIN-запит із документацією",
    "Practical JOIN query with documentation",
    {
      uk: "У реальному проєкті запит із JOIN завжди спирається на явні імена колонок (users.id, orders.user_id) і коротке пояснення в README: чому обрано саме INNER JOIN, які індекси потрібні та які рядки можуть не потрапити у вибірку. Типова помилка — писати SELECT * у JOIN, через що виникають колізії однакових імен колонок (наприклад, id з обох таблиць).",
      en: "In real projects, a JOIN query uses explicit column names (users.id, orders.user_id) and a brief README note explaining why INNER JOIN was chosen and which rows are included. A common mistake is using SELECT * in a JOIN, causing ambiguous duplicate column names like id.",
    },
    {
      keyPointsUk: [
        "Вказуйте аліаси таблиць (u, o) та конкретні колонки в SELECT",
        "Поєднуйте первинний ключ users.id із зовнішнім ключем orders.user_id",
        "Типова помилка: SELECT * при JOIN двох таблиць із колонкою id",
      ],
      keyPointsEn: [
        "Use table aliases (u, o) and explicit columns in SELECT",
        "Join primary key users.id to foreign key orders.user_id",
        "Common mistake: SELECT * across joined tables with overlapping column names",
      ],
      code: `SELECT u.id, u.name, o.id AS order_id
FROM users u
INNER JOIN orders o ON o.user_id = u.id;`,
      language: "sql",
    },
  ),

  /* ——— QA ——— */
  "qa-cases": concept(
    "prog-concept-qa-cases",
    "Структура тест-кейса та граничні значення",
    "Test case structure and boundary value testing",
    {
      uk: "Якісний тест-кейс містить три обов'язкові частини: передумови (Preconditions), кроки відтворення (Steps) та очікуваний результат (Expected result). Аналіз граничних значень (Boundary Value Testing) перевіряє краї діапазону (наприклад, 0, 1, max, max+1), де найчастіше трапляються помилки на кшталт < замість <=. Типова помилка — тестувати лише «щасливий шлях» у середині діапазону.",
      en: "A good test case specifies three essentials: Preconditions, Steps, and Expected result. Boundary value testing checks the edges of valid ranges (such as 0, 1, max, max+1), where off-by-one bugs (< vs <=) hide most often. A common mistake is testing only the happy path in the middle of a range.",
    },
    {
      keyPointsUk: [
        "Тест-кейс = Передумови + Кроки + Очікуваний результат",
        "Граничні значення ловлять помилки off-by-one (< проти <=)",
        "Типова помилка: писати розмитий очікуваний результат «працює нормально»",
      ],
      keyPointsEn: [
        "Test case = Preconditions + Steps + Expected result",
        "Boundary values catch off-by-one errors (< vs <=)",
        "Common mistake: writing vague expected results like \"works properly\"",
      ],
      code: `expect(sum(2, 2)).toBe(4);
expect(isValidAge(0)).toBe(false);
expect(isValidAge(18)).toBe(true);`,
      language: "typescript",
    },
  ),

  "qa-bugs-api": concept(
    "prog-concept-qa-bugs-api",
    "Критичність багів та перевірка REST API",
    "Bug severity and REST API checks",
    {
      uk: "Severity описує технічний вплив дефекту на систему (від Blocker/Critical до Minor), що допомагає команді визначати порядок виправлень. Автоматична перевірка REST API має контролювати не лише HTTP-статус (200, 201, 400, 404), а й структуру тіла відповіді та негативні сценарії. Типова помилка — перевіряти тільки res.status === 200, не дивлячись, що повернуло тіло JSON.",
      en: "Severity classifies a bug's technical impact on the system (from Blocker/Critical to Minor), guiding triage. Thorough REST API tests verify HTTP status codes (200, 201, 400, 404), response body schema, and error cases. A common mistake is asserting only res.status === 200 without validating the response payload or error paths.",
    },
    {
      keyPointsUk: [
        "Перевіряйте статус-код, схему JSON-відповіді та обробку помилок (400/401/404)",
        "Severity відображає вплив на продукт; чіткі кроки відтворення прискорюють фікс",
        "Типова помилка: ігнорувати негативні тести (невалідний JSON, відсутній токен)",
      ],
      keyPointsEn: [
        "Verify status code, response body schema, and error cases (400/401/404)",
        "Severity measures impact; clear reproduction steps speed up fixes",
        "Common mistake: testing only 200 OK and skipping invalid-input error paths",
      ],
      code: `const res = await fetch("/api/health");
expect(res.status).toBe(200);
const body = await res.json();
expect(body.ok).toBe(true);`,
      language: "typescript",
    },
  ),

  "qa-mini-case": concept(
    "prog-concept-qa-mini-case",
    "Пакет тест-кейсів та Smoke-чекліст",
    "Test case pack and Smoke checklist",
    {
      uk: "Smoke-чекліст — це короткий набір критичних перевірок після збірки або деплою (вхід у систему, базовий CRUD, ключова навігація), який швидко відповідає, чи білд придатний до подальшого тестування. Поруч із ним зберігають детальні тест-кейси зі структурою Preconditions / Steps / Expected. Типова помилка — перетворювати smoke-чекліст на стосторінкову регресію, яку ніхто не встигає прогнати.",
      en: "A smoke checklist is a short set of critical post-build checks (login, core CRUD, primary navigation) that quickly confirms whether a build is stable enough for deeper testing. Detailed test cases alongside it follow Preconditions / Steps / Expected. A common mistake is bloating the smoke suite into a slow full regression.",
    },
    {
      keyPointsUk: [
        "Smoke-тести перевіряють критичний шлях (login, CRUD) за лічені хвилини",
        "Детальні кейси оформлюйте з розділами Preconditions, Steps, Expected",
        "Типова помилка: не оновлювати smoke-чекліст після додавання нових критичних фіч",
      ],
      keyPointsEn: [
        "Smoke tests verify critical paths (login, CRUD) in minutes",
        "Structure detailed cases with Preconditions, Steps, and Expected sections",
        "Common mistake: letting the smoke checklist go stale after major feature changes",
      ],
      code: `# Smoke checklist
- [ ] User login succeeds
- [ ] CRUD: create, read, update, delete item`,
      language: "markdown",
    },
  ),
};
