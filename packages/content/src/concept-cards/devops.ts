import { concept } from "../builders.js";
import type { Exercise } from "../types.js";

/**
 * Introductory concept cards for every regular lesson in `devops`
 * that did not already start with a concept exercise.
 */
export const devopsConceptCards: Record<string, Exercise> = {
  "do-ssh": concept(
    "dev-concept-do-ssh",
    "Ключі SSH та конфіг ~/.ssh/config",
    "SSH keys and ~/.ssh/config",
    {
      uk: "ssh-keygen створює пару ключів: приватний ключ зберігається у захищеному приватному сховищі поза Git (права 600), а публічний додається на сервер або в GitHub. Блок Host у ~/.ssh/config збирає аліас, користувача, ключ і порт в одному місці. Типова помилка — закоммітити приватний ключ у репозиторій або не обмежувати його права доступу.",
      en: "ssh-keygen generates an asymmetric key pair: keep the private key in protected local storage outside Git (mode 0600) and deploy only the public key. A Host block in ~/.ssh/config centralizes alias, user, key path, and port. A common mistake is committing private keys into Git.",
    },
    {
      keyPointsUk: ["Приватний ключ ніколи не потрапляє в Git; на хости йде лише .pub","~/.ssh/config спрощує підключення (Host, User, IdentityFile, Port)","Типова помилка: давати на приватний ключ права 644 замість 600"],
      keyPointsEn: ["Keep private keys outside Git with mode 0600; share only .pub keys","~/.ssh/config centralizes host alias, user, port, and IdentityFile","Common mistake: committing an SSH private key or leaving it world-readable"],
      code: "ssh-keygen -t ed25519 -C \"ops@forge\"\n# ~/.ssh/config:\n# Host forge\n#   HostName 10.0.0.10\n#   User forge\n#   IdentityFile ~/.ssh/id_ed25519",
      language: "bash",
    },
  ),

  "do-git-objects": concept(
    "dev-concept-do-git-objects",
    "Об'єкти Git (DAG) та порятунок через git reflog",
    "Git object graph (DAG) and recovery with reflog",
    {
      uk: "Історія Git — це орієнтований ациклічний граф (DAG): комміти посилаються на своїх батьків, а дерева й блоби зберігають знімки файлів. Якщо гілку випадково пересунули через reset і комміт зник із git log, команда git reflog покаже попередні позиції HEAD для відновлення. Типова помилка — панікувати після git reset --hard, не знаючи про reflog.",
      en: "Git history is a DAG where commits point to parent commits, referencing trees and blobs. When a branch moves and an old commit disappears from git log, git reflog reveals previous HEAD targets so you can recover it. A common mistake is assuming a reset commit is lost forever without checking reflog.",
    },
    {
      keyPointsUk: ["Комміти утворюють DAG і вказують на батьків, а не на нащадків","git reflog рятує «загублені» комміти після reset або rebase","Типова помилка: запускати git gc --prune=now до відновлення втраченого комміту"],
      keyPointsEn: ["Git history is a DAG of commits referencing parent commits, trees, and blobs","git reflog lets you recover commits no longer reachable from git log","Common mistake: panicking after reset instead of recovering via git reflog"],
      code: "git reflog -n 10\ngit checkout -b rescue HEAD@{2}",
      language: "bash",
    },
  ),

  "do-git-branch": concept(
    "dev-concept-do-git-branch",
    "Короткі feature-гілки, Pull Request та rebase",
    "Short feature branches, Pull Requests, and rebase",
    {
      uk: "Типовий цикл зміни: коротка feature-гілка → комміти → Pull Request із рев'ю та CI → злиття в main. Команда git rebase origin/main переносить ваші локальні комміти поверх свіжої main, переписуючи їхні хеші. Типова помилка — робити rebase спільної гілки main або тримати feature-гілку відкритою тижнями, накопичуючи конфлікти.",
      en: "Healthy delivery uses short-lived feature branches, Pull Requests with review and CI, and merges into main. git rebase origin/main replays your local commits onto updated main, creating new commit hashes. A common mistake is rebasing shared public branches or letting feature branches diverge for weeks.",
    },
    {
      keyPointsUk: ["Цикл: гілка → комміт → PR + CI → рев'ю → merge у main","rebase робить історію фічі лінійною, але переписує хеші коммітів","Типова помилка: робити force-push без --force-with-lease або в спільну гілку"],
      keyPointsEn: ["Cycle: short feature branch → PR + review + CI → merge to main","git rebase replays feature commits onto fresh main with new hashes","Common mistake: rebasing shared main or force-pushing without --force-with-lease"],
      code: "git switch -c feat/health-check\ngit fetch origin && git rebase origin/main",
      language: "bash",
    },
  ),

  "do-git-hooks": concept(
    "dev-concept-do-git-hooks",
    "Pre-commit хуки та захист гілки main",
    "Pre-commit hooks and main branch protection",
    {
      uk: "Локальний pre-commit хук ловить помилки форматування, лінту й випадкові секрети ще до комміту. Оскільки локальні хуки можна обійти (--no-verify), серверний branch protection на main обов'язково вимагає код-рев'ю та зелені перевірки CI, забороняючи прямий push. Типова помилка — покладатися лише на локальні хуки без серверного захисту гілки.",
      en: "Pre-commit hooks catch formatting, lint issues, and accidental secrets before a commit is created. Because local hooks can be bypassed, main branch protection enforces reviews and passing CI checks while blocking direct pushes. A common mistake is relying solely on local hooks without server-side branch protection.",
    },
    {
      keyPointsUk: ["Pre-commit перевіряє формат, лінт і секрети локально","Branch protection на main гарантує рев'ю та проходження CI перед злиттям","Типова помилка: вимикати захист main «на хвилинку» для швидкого пушу"],
      keyPointsEn: ["Pre-commit runs formatting, linting, and secret checks locally","Branch protection enforces reviews and CI checks and blocks direct pushes to main","Common mistake: relying only on client-side hooks without branch protection"],
      code: "# Local fast feedback: pre-commit (fmt + lint + gitleaks)\n# Server gate: Branch protection (PR + review + CI green)",
      language: "text",
    },
  ),

  "do-distro": concept(
    "dev-concept-do-distro",
    "Ubuntu Server, FHS та символічні проти жорстких посилань",
    "Ubuntu Server, FHS, and symlinks vs. hard links",
    {
      uk: "Ubuntu Server дає передбачувані LTS-релізи та знайомий apt. Стандарт FHS визначає ролі каталогів (/etc — конфіги, /var — змінні дані й логи, /usr — програми). Символічне посилання (symlink, ln -s) зберігає шлях і може вказувати на іншу файлову систему, на відміну від жорсткого посилання (hard link) на той самий inode. Типова помилка — видалити цільовий файл symlink і залишити «бите» посилання.",
      en: "Ubuntu Server provides predictable LTS releases and familiar apt tooling, following the FHS (/etc configs, /var logs/data, /usr binaries). A symlink (ln -s) stores a path and can cross filesystems, unlike a hard link pointing directly to an inode on the same filesystem. A common mistake is breaking symlinks by moving relative targets.",
    },
    {
      keyPointsUk: ["FHS: /etc (конфіги), /var (логи/дані), /opt (сторонні сервіси)","Symlink зберігає шлях і працює між різними ФС; hard link — лише в межах однієї ФС","Типова помилка: створювати жорстке посилання на каталог або між різними дисками"],
      keyPointsEn: ["FHS organizes /etc (configs), /var (variable data/logs), and /usr (programs)","Symlinks store paths and span filesystems; hard links share an inode on one filesystem","Common mistake: confusing symlink targets with hard links"],
      code: "ln -s /etc/nginx/sites-available/app /etc/nginx/sites-enabled/app",
      language: "bash",
    },
  ),

  "do-users": concept(
    "dev-concept-do-users",
    "Сервісні користувачі, visudo та ризики setuid",
    "Service users, visudo, and setuid risks",
    {
      uk: "Кожен демон на кшталт forge-status має працювати під виділеним системним користувачем із мінімальними правами (не під root). Права sudo редагують виключно через visudo. Біт setuid запускає виконуваний файл із правами його власника (часто root), що збільшує ризик ескалації привілеїв. Типова помилка — запускати вебсервіс від root або ставити setuid на власні скрипти.",
      en: "Host services like forge-status should run under a dedicated least-privileged service user, never root. Edit sudoers strictly via visudo. The setuid bit executes a binary with its file owner's effective UID, creating privilege-escalation risk if abused. A common mistake is running app services as root.",
    },
    {
      keyPointsUk: ["Виділений сервісний користувач обмежує наслідки компрометації застосунку","visudo валідує синтаксис sudoers до збереження","Типова помилка: встановлювати setuid на самописні утиліти"],
      keyPointsEn: ["Run services under dedicated least-privileged users","Always edit sudoers with visudo to prevent lockouts","Common mistake: running web daemons as root or misusing setuid binaries"],
      code: "sudo useradd --system --no-create-home --shell /usr/sbin/nologin forge\nsudo visudo",
      language: "bash",
    },
  ),

  "do-systemd": concept(
    "dev-concept-do-systemd",
    "Власний systemd unit: User, Restart, enable і start",
    "Custom systemd unit: User, Restart, enable, and start",
    {
      uk: "Власний unit-файл у /etc/systemd/system/ описує, під яким користувачем (User=forge) запускати сервіс і як його автоматично піднімати після збою (Restart=on-failure). Після створення unit виконайте daemon-reload, потім enable (автозапуск) і start (запуск зараз). При падінні одразу дивіться journalctl -u forge-status. Типова помилка — забути systemctl daemon-reload після правки unit-файлу.",
      en: "A custom unit in /etc/systemd/system/ configures User=forge, ExecStart, and automatic recovery (Restart=on-failure). After editing units, run systemctl daemon-reload, then enable (boot startup) and start (run now). Inspect failures with journalctl -u. A common mistake is forgetting daemon-reload after modifying a unit file.",
    },
    {
      keyPointsUk: ["User=forge + Restart=on-failure підвищують безпеку й відмовостійкість","enable налаштовує автозапуск; start запускає службу негайно","Типова помилка: забути daemon-reload після редагування .service файлу"],
      keyPointsEn: ["Configure User=forge and Restart=on-failure in [Service]","enable configures boot activation; start launches immediately","Common mistake: forgetting systemctl daemon-reload after editing a unit file"],
      code: "[Service]\nUser=forge\nExecStart=/opt/forge/bin/server\nRestart=on-failure",
      language: "ini",
    },
  ),

  "do-lvm": concept(
    "dev-concept-do-lvm",
    "Репозиторії apt із підписом та розширення томів LVM",
    "Signed apt repositories and extending LVM volumes",
    {
      uk: "Сторонні apt-репозиторії додають через перевірене джерело й окремий файл ключа підпису (signed-by) у /etc/apt/sources.list.d/, без застарілого apt-key. LVM (PV → VG → LV) дозволяє гнучко розширювати логічний том (lvextend -r), коли у volume group з'являється місце. Типова помилка — розширити логічний том без прапорця -r (resize2fs/xfs_growfs), через що ФС не бачить нового обсягу.",
      en: "Add third-party apt repos with a verified source and scoped keyring (signed-by) in /etc/apt/sources.list.d/. LVM (PV → VG → LV) lets you extend a logical volume online once space is available in its volume group. A common mistake is extending an LV without resizing the filesystem (-r).",
    },
    {
      keyPointsUk: ["Окремий keyring (signed-by) ізолює довіру до кожного apt-репозиторію","LVM: pvcreate → vgextend → lvextend -r (разом із файловою системою)","Типова помилка: забути розширити ФС після lvextend"],
      keyPointsEn: ["Scope apt signing keys per repository via signed-by","LVM flow: PV → VG → LV; use lvextend -r to grow LV and filesystem together","Common mistake: running lvextend without growing the underlying filesystem"],
      code: "sudo pvcreate /dev/sdb1\nsudo vgextend vg0 /dev/sdb1\nsudo lvextend -r -l +100%FREE /dev/vg0/data",
      language: "bash",
    },
  ),

  "do-strict": concept(
    "dev-concept-do-strict",
    "Суворий режим Bash: set -euo pipefail та коди повернення",
    "Strict Bash mode: set -euo pipefail and exit codes",
    {
      uk: "Рядок set -euo pipefail зупиняє скрипт на помилці команди (-e), неініціалізованій змінній (-u) та збої всередині конвеєра (-o pipefail), з відомими винятками Bash (умови if/||). Функція повертає статус через return N або код останньої команди. Типова помилка — запускати скрипт деплою без set -euo pipefail, через що він тихо продовжує роботу після збою збірки.",
      en: "set -euo pipefail exits on command failure (-e), treats unset variables as errors (-u), and catches failures inside pipelines (-o pipefail), subject to Bash's conditional exceptions. Functions report status via return N or their last command's exit code. A common mistake is omitting strict mode in deploy scripts so failures cascade silently.",
    },
    {
      keyPointsUk: ["set -euo pipefail зупиняє скрипт на збої (наприклад, false завершить скрипт із кодом 1)","Функція повертає код через return N або статус останньої команди","Типова помилка: покладатися на set -e усередині умови if або після || true"],
      keyPointsEn: ["set -euo pipefail catches failed commands, unset variables, and pipeline errors","Functions report status with return N or the last executed command's exit status","Common mistake: running deployment scripts without strict mode, ignoring silent failures"],
      code: "#!/usr/bin/env bash\nset -euo pipefail\nfalse\necho \"never printed\"",
      language: "bash",
    },
  ),

  "do-text": concept(
    "dev-concept-do-text",
    "Обробка тексту й JSON: jq, grep -E, sed та awk",
    "Text and JSON processing: jq, grep -E, sed, and awk",
    {
      uk: "Для розбору JSON (наприклад, поля .status із /health) використовуйте jq, а не регулярні вирази. У текстових потоках інструменти чітко поділяють ролі: grep -E відбирає рядки, sed перетворює їх, а awk витягує колонки (наприклад, 9-те поле HTTP-статусу в access.log) для підрахунку через sort | uniq -c. Типова помилка — парсити JSON через grep/sed, що ламається від пробілів чи порядку ключів.",
      en: "Parse JSON responses (like .status from /health) with jq rather than regexes. For log pipelines, grep -E selects lines, sed transforms text, and awk extracts columns (such as field 9 HTTP status codes) before sort | uniq -c. A common mistake is parsing JSON with grep/sed.",
    },
    {
      keyPointsUk: ["jq -r '.status' безпечно дістає поля з JSON","grep відбирає рядки; sed трансформує; awk працює з колонками","Типова помилка: викликати uniq без попереднього sort"],
      keyPointsEn: ["Use jq to query JSON fields safely","grep selects lines, sed transforms them, and awk extracts fields","Common mistake: piping to uniq without sorting first"],
      code: "curl -s http://localhost:8080/health | jq -r '.status'\nawk '{print $9}' access.log | sort | uniq -c",
      language: "bash",
    },
  ),

  "do-cron": concept(
    "dev-concept-do-cron",
    "Cron-розклади (*/5), середовище та ротація логів",
    "Cron schedules (*/5), environment, and log rotation",
    {
      uk: "Вираз */5 * * * * у crontab користувача запускає задачу кожні 5 хвилин. Cron працює з мінімальним PATH і не друкує в термінал, тому помилки здаються «тихими», якщо не перенаправити вивід у лог або журнал. Щоб логи не з'їли диск, налаштовуйте logrotate. Типова помилка — писати cron-скрипт без повних шляхів і без логування stderr.",
      en: "*/5 * * * * runs a job every 5 minutes in that user's minimal cron environment. Because cron has a stripped PATH and no interactive terminal, failures go unnoticed unless stdout/stderr are logged. Pair recurring logs with logrotate. A common mistake is omitting full paths or stderr redirection in crontabs.",
    },
    {
      keyPointsUk: ["*/5 * * * * = кожні 5 хвилин у середовищі cron цього користувача","Логуйте stdout і stderr (>> /var/log/... 2>&1) та вказуйте повні шляхи","Типова помилка: забути ротацію логів, через що cron-скрипт забиває диск"],
      keyPointsEn: ["*/5 * * * * triggers every five minutes under a minimal cron environment","Always redirect stdout/stderr and use absolute paths in cron jobs","Common mistake: skipping logrotate and letting scheduled job logs fill the disk"],
      code: "*/5 * * * * /usr/local/bin/check-health.sh >> /var/log/health.log 2>&1",
      language: "bash",
    },
  ),

  "do-metrics": concept(
    "dev-concept-do-metrics",
    "Скрипт збору метрик та безпечне зберігання токенів",
    "Metrics collection script and safe token handling",
    {
      uk: "Скрипт моніторингу (CPU, RAM, диск) часто шле алерти через Telegram або webhook. Токен бота ніколи не зашивають у сам скрипт чи Git — його передають через змінну середовища або захищений файл із правами 600 поза репозиторієм. Типова помилка — захардкодити TELEGRAM_TOKEN прямо в metrics.sh і запушити на GitHub.",
      en: "A host metrics script (CPU, RAM, disk) often sends alerts via Telegram or webhooks. Never hard-code tokens in the script or Git—load them from environment variables or a mode-0600 file outside the repo. A common mistake is hard-coding webhook/bot tokens in shell scripts committed to Git.",
    },
    {
      keyPointsUk: ["Секрети й токени приходять із env або захищеного файлу (chmod 600) поза Git","Перевіряйте наявність токена через ${BOT_TOKEN:?missing}","Типова помилка: друкувати значення секретних змінних у логи (set -x)"],
      keyPointsEn: ["Load tokens from environment variables or protected 0600 files outside Git","Fail fast when required secrets are missing: ${BOT_TOKEN:?missing}","Common mistake: enabling set -x while secrets are in variables, leaking them to logs"],
      code: ": \"${TELEGRAM_TOKEN:?must be set outside Git}\"\ndf -h / | awk 'NR==2 {print $5}'",
      language: "bash",
    },
  ),

  "do-tcp": concept(
    "dev-concept-do-tcp",
    "TCP handshake (SYN, SYN-ACK, ACK) та RFC 1918",
    "TCP 3-way handshake and RFC 1918 private ranges",
    {
      uk: "З'єднання TCP відкривається тристороннім рукостисканням: SYN → SYN-ACK → ACK. Мережі RFC 1918 (10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16) є приватними й не маршрутизуються в публічному інтернеті. Типова помилка — очікувати, що зовнішній клієнт напряму підключиться до приватної адреси 10.x.x.x без VPN або балансувальника.",
      en: "TCP opens a connection with a 3-way handshake: SYN → SYN-ACK → ACK. RFC 1918 blocks (10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16) are private and not routable on the public internet. A common mistake is assuming public clients can reach 10.0.0.0/8 directly without NAT, a load balancer, or a VPN.",
    },
    {
      keyPointsUk: ["TCP handshake: SYN → SYN-ACK → ACK","10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16 — приватні діапазони RFC 1918","Типова помилка: плутати таймаут фаєрволу (DROP) із миттєвим RST (Connection refused)"],
      keyPointsEn: ["TCP opens via SYN, SYN-ACK, ACK","10.0.0.0/8 is an RFC 1918 private range not routed on the public internet","Common mistake: confusing silent firewall drops (timeout) with TCP RST (connection refused)"],
      code: "# TCP open: Client --SYN--> Server --SYN-ACK--> Client --ACK--> Server",
      language: "text",
    },
  ),

  "do-dns": concept(
    "dev-concept-do-dns",
    "Записи DNS (A, AAAA, CNAME, TXT) та авторитетний сервер",
    "DNS records (A, AAAA, CNAME, TXT) and authoritative vs. recursive",
    {
      uk: "Записи A/AAAA зіставляють ім'я з IPv4/IPv6, CNAME створює аліас, а TXT зберігає верифікацію та SPF/DKIM. Авторитетний DNS-сервер відповідає за власні зони, тоді як рекурсивний резолвер (наприклад, 1.1.1.1) шукає відповідь по ланцюжку й кешує її згідно з TTL. Типова помилка — забути про TTL під час міграції сервера і дивуватися, чому частина клієнтів ще йде на старий IP.",
      en: "A/AAAA records map names to IPv4/IPv6, CNAME creates an alias, and TXT holds verification/SPF records. An authoritative server answers for its own zones, whereas a recursive resolver queries upstream and caches results per TTL. A common mistake is forgetting to lower TTL ahead of a DNS cutover.",
    },
    {
      keyPointsUk: ["A (IPv4), AAAA (IPv6), CNAME (аліас), MX (пошта), TXT (метадані)","Авторитетний сервер володіє зоною; рекурсивний шукає й кешує за TTL","Типова помилка: ставити CNAME на корінь зони (apex) поруч із NS/SOA"],
      keyPointsEn: ["A/AAAA map IPs, CNAME aliases names, TXT stores verification metadata","Authoritative servers own zones; recursive resolvers look up and cache per TTL","Common mistake: forgetting DNS TTL caching during server migrations"],
      code: "dig +short A status.example.com\ndig +trace status.example.com",
      language: "bash",
    },
  ),

  "do-tls": concept(
    "dev-concept-do-tls",
    "TLS, довіра до сертифікатів та діагностика",
    "TLS, certificate trust, and diagnostics",
    {
      uk: "Самопідписаний сертифікат шифрує трафік, але клієнт не довіряє йому за замовчуванням — довіру треба встановити явно (додати CA) або випустити сертифікат від публічного CA (Let's Encrypt). Для діагностики ланцюжка й дати закінчення сертифіката використовуйте openssl s_client та curl -v. Типова помилка — вимикати перевірку сертифікатів (curl -k / NODE_TLS_REJECT_UNAUTHORIZED=0) у продакшні.",
      en: "A self-signed certificate encrypts traffic, but clients must explicitly trust it (or use a public CA like Let's Encrypt). Diagnose cert chains and expiry with openssl s_client and curl -v. A common mistake is disabling TLS verification (curl -k) in production scripts.",
    },
    {
      keyPointsUk: ["Шифрування != автентифікація без довіреного CA","Перевіряйте термін дії та ланцюжок сертифікатів через openssl s_client","Типова помилка: залишати curl -k або прострочені сертифікати без автооновлення"],
      keyPointsEn: ["Self-signed certs encrypt but require explicit client trust","Inspect certificate chains and expiry with openssl s_client","Common mistake: bypassing TLS verification (-k) in production automation"],
      code: "openssl s_client -connect example.com:443 -servername example.com </dev/null 2>/dev/null | openssl x509 -noout -dates",
      language: "bash",
    },
  ),

  "do-nginx": concept(
    "dev-concept-do-nginx",
    "Зворотний проксі Nginx, TLS termination та фаєрвол",
    "Nginx reverse proxy, TLS termination, and firewall",
    {
      uk: "Nginx приймає зовнішній HTTPS (TLS termination), балансує запити між upstream-бекендами (proxy_pass) і передає заголовки клієнта, а самі бекенди закриті від інтернету фаєрволом (ufw дозволяє лише 22/80/443). Типова помилка — відкривати порт бекенда (наприклад, 3000) назовні в обхід Nginx.",
      en: "Nginx terminates TLS on 443 and reverse-proxies requests via proxy_pass to internal upstream backends, while ufw exposes only required edge ports (22, 80, 443). A common mistake is leaving internal backend ports (like 3000) exposed publicly, bypassing Nginx.",
    },
    {
      keyPointsUk: ["Nginx термінує TLS і проксує / на upstream-бекенди","Фаєрвол відкриває лише edge-порти (443/80/SSH), ховаючи внутрішні порти","Типова помилка: перезавантажувати Nginx без попереднього nginx -t"],
      keyPointsEn: ["Nginx terminates TLS and balances requests across upstream backends","Firewall rules expose edge ports while blocking direct access to backend ports","Common mistake: reloading Nginx without running nginx -t first"],
      code: "upstream api { server 127.0.0.1:8081; server 127.0.0.1:8082; }\nserver { listen 443 ssl; location / { proxy_pass http://api; } }",
      language: "nginx",
    },
  ),

  "do-yaml": concept(
    "dev-concept-do-yaml",
    "Python для автоматизації: pathlib та YAML-конфіги",
    "Python ops scripting: pathlib and YAML configs",
    {
      uk: "Модуль pathlib.Path дає зручні об'єкти шляхів і кросплатформні операції без ручного склеювання рядків. Для читання YAML-конфігів завжди викликайте yaml.safe_load(), а не небезпечний yaml.load(). Типова помилка — використовувати yaml.load() на неперевіреному файлі, що відкриває виконання довільного коду.",
      en: "pathlib.Path provides clean path objects and cross-platform filesystem methods without brittle string concatenation. Always parse YAML with yaml.safe_load() instead of unsafe yaml.load(). A common mistake is calling yaml.load() without a safe loader, risking arbitrary code execution.",
    },
    {
      keyPointsUk: ["pathlib.Path робить роботу зі шляхами читабельною та незалежною від ОС","Завжди використовуйте yaml.safe_load() для розбору конфігів","Типова помилка: склеювати шляхи через path + '/' + name"],
      keyPointsEn: ["pathlib.Path provides platform-aware path objects without manual string joins","Always parse YAML configs with yaml.safe_load()","Common mistake: using yaml.load() on untrusted YAML input"],
      code: "from pathlib import Path\nimport yaml\ncfg = yaml.safe_load(Path(\"targets.yml\").read_text())",
      language: "python",
    },
  ),

  "do-retry": concept(
    "dev-concept-do-retry",
    "HTTP-клієнт із повторами (retry + backoff) і таймаутом",
    "HTTP retries with exponential backoff and timeouts",
    {
      uk: "Повторювати HTTP-запит має сенс лише при тимчасових збоях (обрив мережі, таймаут, HTTP 503/429) і обов'язково з експоненційною паузою (backoff) та лімітом спроб — але НЕ на 400/401/404. Завжди ставте явний timeout=. Типова помилка — робити нескінченні миттєві ретраї без паузи (retry storm), добиваючи перевантажений сервіс.",
      en: "Retry HTTP requests only on transient errors (network glitches, timeouts, 503/429) using exponential backoff and a strict retry cap—never on 400/401/404. Always set an explicit timeout=. A common mistake is tight retry loops with no backoff, creating a retry storm.",
    },
    {
      keyPointsUk: ["Ретраї лише для тимчасових помилок (мережа, 503) з backoff і max_attempts","Завжди задавайте timeout= у кожному мережевому виклику","Типова помилка: повторювати 400 Bad Request або ретраїти без затримки"],
      keyPointsEn: ["Retry only transient failures (network, 503) with backoff and a cap","Always specify timeout= on outbound HTTP calls","Common mistake: tight unthrottled retry loops causing retry storms"],
      code: "for attempt in range(3):\n    r = requests.get(url, timeout=3)\n    if r.status_code != 503: break\n    time.sleep(0.5 * (2 ** attempt))",
      language: "python",
    },
  ),

  "do-subprocess": concept(
    "dev-concept-do-subprocess",
    "Безпечний subprocess.run та ізоляція у venv",
    "Safe subprocess.run and Python venv isolation",
    {
      uk: "Викликайте зовнішні команди через subprocess.run(['df', '-h'], check=True, timeout=10, capture_output=True, text=True): список аргументів без shell=True захищає від ін'єкції команд, а check=True і timeout не дають скрипту зависнути чи проігнорувати помилку. Залежності Python ізолюйте в окремому venv. Типова помилка — передавати shell=True з інтерпольованим рядком користувача.",
      en: "Invoke CLI tools via subprocess.run(['df', '-h'], check=True, timeout=10, capture_output=True, text=True): argument lists avoid shell injection, while check=True and timeout prevent silent errors and hangs. Isolate Python dependencies in a venv. A common mistake is passing shell=True with user-supplied strings.",
    },
    {
      keyPointsUk: ["Список аргументів (без shell=True) + timeout + check=True","venv ізолює пакети проєкту від системного Python","Типова помилка: забути check=True і не помітити ненульовий код виходу"],
      keyPointsEn: ["Pass an argument list (no shell=True), timeout, and check=True","Use venv to isolate project dependencies from system Python","Common mistake: using shell=True with dynamic input or ignoring return codes"],
      code: "import subprocess\nres = subprocess.run([\"df\", \"-h\"], check=True, timeout=5, capture_output=True, text=True)",
      language: "python",
    },
  ),

  "do-pytest": concept(
    "dev-concept-do-pytest",
    "Тестування ops-CLI через pytest (tmp_path і capsys)",
    "Testing ops CLIs with pytest (tmp_path and capsys)",
    {
      uk: "Юніт-тести для CLI-інструментів мають бути швидкими й автономними: не звертатися до реального AWS чи продакшн-дисків, а використовувати фікстури pytest tmp_path (тимчасова директорія) і capsys (перехоплення stdout/stderr). Типова помилка — тестувати ops-скрипт лише вручну на живому сервері.",
      en: "CLI unit tests should run fast and offline—never hitting live AWS or production hosts—using pytest fixtures like tmp_path (isolated temp folder) and capsys (captured stdout/stderr). A common mistake is skipping automated tests for ops scripts because they feel \"small\".",
    },
    {
      keyPointsUk: ["tmp_path створює чисту тимчасову папку для кожного тесту","capsys перевіряє таблицю або JSON, виведені CLI в stdout","Типова помилка: зав'язувати unit-тести на реальні хмарні API"],
      keyPointsEn: ["tmp_path provides a clean isolated directory per test","capsys captures stdout/stderr to assert CLI output","Common mistake: coupling unit tests to live AWS APIs or host paths"],
      code: "def test_inventory(tmp_path, capsys):\n    (tmp_path / \"a.conf\").write_text(\"ok\")\n    run_inventory(tmp_path)\n    assert \"a.conf\" in capsys.readouterr().out",
      language: "python",
    },
  ),

  "do-image": concept(
    "dev-concept-do-image",
    "Контейнер проти ВМ: спільне ядро, namespaces і cgroups",
    "Containers vs. VMs: shared kernel, namespaces, and cgroups",
    {
      uk: "На відміну від віртуальної машини зі своїм ядром ОС, контейнер — це звичайний процес Linux, що ділить ядро хоста, але ізольований через namespaces (PID, мережа, файлова система) й обмежений ресурсами через cgroups. Тому контейнери стартують за секунду й майже не витрачають зайву RAM. Типова помилка — вважати контейнер повноцінною межею безпеки як ВМ або запускати всередині повний init/systemd без потреби.",
      en: "Unlike a VM with its own guest kernel, a container is a Linux process sharing the host kernel, isolated by namespaces (PID, net, mount) and resource-capped by cgroups. That is why containers start in seconds with minimal overhead. A common mistake is treating containers as full VM-grade security boundaries.",
    },
    {
      keyPointsUk: ["Контейнер ділить ядро хоста; ізоляція = namespaces + cgroups","Один контейнер — один основний процес на передньому плані","Типова помилка: зберігати стан БД всередині ефемерного шару контейнера без volume"],
      keyPointsEn: ["Containers share the host kernel using namespaces and cgroups","Run one primary foreground process per container","Common mistake: storing persistent data inside the writable container layer instead of a volume"],
      code: "docker run --rm --memory=256m --cpus=0.5 nginx:alpine",
      language: "bash",
    },
  ),

  "do-dockerfile": concept(
    "dev-concept-do-dockerfile",
    "Multi-stage Dockerfile: мінімальний фінальний образ",
    "Multi-stage Dockerfile: lean production images",
    {
      uk: "У multi-stage збірці перший етап (AS builder) містить компілятор і dev-залежності, а фінальний етап бере легкий runtime-образ (наприклад, nginx:alpine) і копіює лише готовий артефакт (COPY --from=builder). Так у фінальний образ не потрапляють вихідний код, компілятори й зайві вразливості. Типова помилка — копіювати весь репозиторій без .dockerignore або лишати build-інструменти в продовому образі.",
      en: "A multi-stage Dockerfile compiles in an AS builder stage and copies only the built output into a minimal runtime stage (COPY --from=builder). Compilers, dev dependencies, and source trees stay out of the final image, cutting size and CVEs. A common mistake is shipping build toolchains in production or omitting .dockerignore.",
    },
    {
      keyPointsUk: ["COPY --from=builder переносить лише зібраний артефакт у чистий фінальний образ","Менший образ = швидший pull і менша поверхня атаки","Типова помилка: забути .dockerignore і закинути .git або .env у контекст збірки"],
      keyPointsEn: ["COPY --from=builder ships only compiled artifacts into the runtime stage","Smaller images pull faster and carry fewer CVEs","Common mistake: omitting .dockerignore and copying .git or .env into the image"],
      code: "FROM node:26-alpine AS builder\nWORKDIR /app\nCOPY . .\nRUN npm run build\n\nFROM nginx:alpine\nCOPY --from=builder /app/dist /usr/share/nginx/html",
      language: "dockerfile",
    },
  ),

  "do-compose": concept(
    "dev-concept-do-compose",
    "Docker Compose: depends_on та healthcheck",
    "Docker Compose: depends_on and healthcheck",
    {
      uk: "У Docker Compose простий depends_on гарантує лише порядок ЗАПУСКУ контейнера, але не означає, що сервіс або БД усередині вже готові приймати запити. Додайте healthcheck (наприклад, перевірку /health або pg_isready) та condition: service_healthy. Типова помилка — покладатися на голий depends_on і отримувати ECONNREFUSED при старті API.",
      en: "Plain depends_on in Docker Compose only orders container startup—it does not guarantee that /health or Postgres is ready for connections. Add a healthcheck and depends_on condition: service_healthy. A common mistake is assuming plain depends_on waits for the database to finish initializing.",
    },
    {
      keyPointsUk: ["depends_on без healthcheck не перевіряє готовність /health","healthcheck + condition: service_healthy чекає реальної готовності залежності","Типова помилка: забувати про ретраї підключення в самому застосунку"],
      keyPointsEn: ["Plain depends_on orders container start, not service readiness","Pair healthcheck with condition: service_healthy","Common mistake: expecting depends_on alone to prevent startup ECONNREFUSED"],
      code: "healthcheck:\n  test: [\"CMD\", \"curl\", \"-f\", \"http://localhost:8080/health\"]\n  interval: 10s\n  retries: 3",
      language: "yaml",
    },
  ),

  "do-scan": concept(
    "dev-concept-do-scan",
    "Непривілейований USER у контейнері та сканування образів (Trivy)",
    "Non-root USER in containers and image scanning (Trivy)",
    {
      uk: "Директива USER nginx (або інший non-root) запускає процес у контейнері без прав root, але потребує прав запису лише там, де сервісу реально потрібно (кеш/tmp). Сканери на кшталт Trivy перевіряють ОС-пакети й бібліотеки в образі на відомі CVE до деплою. Типова помилка — запускати контейнери під root за замовчуванням або сканувати образи лише раз на рік.",
      en: "Setting USER nginx (or another non-root user) drops root privileges inside the container while granting write access only to required paths. Image scanners like Trivy detect known CVEs in OS packages and app dependencies before deploy. A common mistake is running containers as root or skipping CI image scans.",
    },
    {
      keyPointsUk: ["USER <non-root> зменшує шкоду при прориві застосунку в контейнері","Trivy виявляє критичні CVE у базовому образі й залежностях у CI","Типова помилка: перемкнути USER без перевірки прав на каталоги запису (/tmp, cache)"],
      keyPointsEn: ["USER <non-root> limits blast radius; ensure required writable paths are owned accordingly","Trivy scans container layers for known OS and library CVEs in CI","Common mistake: running containers as root by default"],
      code: "USER nginx\n# In CI:\ntrivy image --severity HIGH,CRITICAL --exit-code 1 forge-status:sha",
      language: "bash",
    },
  ),

  "do-iam": concept(
    "dev-concept-do-iam",
    "AWS IAM: найменші привілеї, ролі замість статичних ключів",
    "AWS IAM: least privilege and roles over static keys",
    {
      uk: "Людина входить в AWS через workforce identity (SSO/IAM Identity Center із MFA), а застосунок на EC2 отримує тимчасові облікові дані через IAM Instance Role — без статичних Access Key у файлах. Політики будують за принципом найменших привілеїв (мінімальні Action і конкретний Resource). Типова помилка — роздавати AdministratorAccess сервісам або зберігати AWS_SECRET_ACCESS_KEY на EC2.",
      en: "Humans sign into AWS via workforce identity (SSO + MFA), whereas EC2 workloads obtain temporary credentials through an IAM role—never static access keys on disk. Scope IAM policies to least privilege. A common mistake is attaching AdministratorAccess or baking static keys into servers.",
    },
    {
      keyPointsUk: ["Людина → workforce identity + MFA; EC2 workload → IAM Role","Тимчасові токени ролі автоматично ротуються","Типова помилка: використовувати root-акаунт AWS для щоденної роботи"],
      keyPointsEn: ["Humans use workforce identity; EC2 workloads use IAM roles","Role credentials rotate automatically with no static keys on disk","Common mistake: embedding static AWS keys in code or using the AWS root account daily"],
      code: "{\n  \"Effect\": \"Allow\",\n  \"Action\": [\"s3:GetObject\"],\n  \"Resource\": \"arn:aws:s3:::forge-artifacts/*\"\n}",
      language: "json",
    },
  ),

  "do-vpc": concept(
    "dev-concept-do-vpc",
    "AWS VPC: публічні та приватні підмережі й Security Groups",
    "AWS VPC: public vs. private subnets and Security Groups",
    {
      uk: "Публічна підмережа відрізняється від приватної наявністю маршруту 0.0.0.0/0 до Internet Gateway (IGW) у своїй таблиці маршрутизації. Бази даних і внутрішні API тримають у приватних підмережах. Security Group — stateful-фаєрвол на рівні інстансу, де дозволяють лише потрібні порти й джерела (наприклад, трафік до БД лише з SG застосунку). Типова помилка — відкривати порт 22 або 5432 для 0.0.0.0/0.",
      en: "A public subnet has a route table entry pointing 0.0.0.0/0 to an Internet Gateway (IGW); a private subnet does not. Keep databases and internal services in private subnets. Security Groups are stateful instance firewalls that can reference other Security Groups as sources. A common mistake is opening SSH (22) or Postgres (5432) to 0.0.0.0/0.",
    },
    {
      keyPointsUk: ["Публічна підмережа = маршрут до IGW у route table","Security Group може дозволяти вхід лише з іншої Security Group","Типова помилка: відкривати 0.0.0.0/0 на SSH або бази даних"],
      keyPointsEn: ["A public subnet's route table routes default traffic to an Internet Gateway","Security Groups are stateful and can allow traffic strictly from another SG","Common mistake: allowing 0.0.0.0/0 on port 22 or 5432"],
      code: "# Public subnet route:  0.0.0.0/0 -> igw-xxxx\n# DB Security Group:    TCP 5432  <- sg-app-only",
      language: "text",
    },
  ),

  "do-s3": concept(
    "dev-concept-do-s3",
    "EC2 для лаб-хосту та S3 для артефактів і бекапів",
    "EC2 lab hosts and S3 for artifacts and backups",
    {
      uk: "Один EC2-інстанс із IAM-роллю, вузькою Security Group і user-data скриптом чудово підходить для навчального стенду, але не є відмовостійкою продакшн-архітектурою. S3 зберігає статичні артефакти й бекапи з блокуванням публічного доступу (Block Public Access) і шифруванням. Типова помилка — зробити S3-бакет із бекапами публічним.",
      en: "A single EC2 instance with an IAM role, tight Security Group, and user data works well for a lab host, not as a permanent resilient production architecture. S3 stores artifacts and backups with Block Public Access and encryption enabled. A common mistake is leaving an S3 bucket publicly readable.",
    },
    {
      keyPointsUk: ["EC2 + IAM Role + SG + user data = відтворюваний лаб-хост","S3: Block Public Access, шифрування та lifecycle-політики за замовчуванням","Типова помилка: зберігати критичні бекапи лише на локальному диску одного EC2"],
      keyPointsEn: ["Single EC2 with role, SG, and user data is a lab host, not high-availability prod","Enable S3 Block Public Access and encryption by default","Common mistake: making an S3 backup bucket public"],
      code: "aws s3 cp backup.sql.gz s3://forge-backups-private/daily/",
      language: "bash",
    },
  ),

  "do-budget": concept(
    "dev-concept-do-budget",
    "Контроль витрат в AWS: бюджетні алерти та чистий teardown",
    "AWS cost control: budget alerts and clean teardown",
    {
      uk: "Перший крок у будь-якому хмарному акаунті — налаштувати AWS Budgets alert (наприклад, на $5–$10) і вести інвентар усіх створених ресурсів. Після лабораторної знищуйте ресурси в правильному порядку (і не забувайте про NAT Gateway, Elastic IP та EBS volumes, що тарифікуються окремо). Типова помилка — зупинити EC2, але залишити працювати NAT Gateway або невідв'язаний EBS-диск.",
      en: "Day one in AWS means creating a budget alert and tracking every lab resource and its expected cost. Tear down lab stacks completely when finished, checking hidden billers like NAT Gateways, unattached Elastic IPs, and leftover EBS volumes. A common mistake is stopping EC2 while leaving a NAT Gateway billing 24/7.",
    },
    {
      keyPointsUk: ["Налаштуйте AWS Budget alert ще до запуску першого інстансу","Тегуйте ресурси (env=lab) і перевіряйте NAT/EIP/EBS після teardown","Типова помилка: думати, що зупинений EC2 не платить за приєднаний EBS-диск"],
      keyPointsEn: ["Set a budget alert and resource inventory on day one","Audit NAT Gateways, Elastic IPs, and EBS volumes during teardown","Common mistake: forgetting that stopped EC2 instances still incur EBS volume charges"],
      code: "# Teardown checklist: terraform destroy -> verify EC2, NAT, EIP, EBS, S3",
      language: "text",
    },
  ),

  "do-hcl": concept(
    "dev-concept-do-hcl",
    "Terraform: декларативний HCL, plan і apply",
    "Terraform: declarative HCL, plan, and apply",
    {
      uk: "Terraform описує бажаний стан інфраструктури мовою HCL. Команда terraform plan звіряє код із поточним state і реальними ресурсами в хмарі, показуючи точний diff (+ створити, ~ змінити, -/+ перестворити) ДО внесення змін. Типова помилка — виконувати terraform apply -auto-approve без перегляду плану і випадково перестворити продакшн-БД.",
      en: "Terraform declares desired infrastructure in HCL. terraform plan diffs your configuration against state and refreshed cloud resources (+ create, ~ update, -/+ replace) BEFORE changing anything. A common mistake is running terraform apply -auto-approve blindly and accidentally replacing a stateful resource.",
    },
    {
      keyPointsUk: ["HCL описує «що має бути», а не імперативні кроки","Завжди читайте вивід terraform plan (особливо -/+ destroy & recreate)","Типова помилка: правити ресурси руками в консолі AWS в обхід Terraform (drift)"],
      keyPointsEn: ["HCL declares desired state; terraform plan previews exact create/update/replace actions","Inspect -/+ replacements carefully before running apply","Common mistake: using -auto-approve blindly or creating drift via console click-ops"],
      code: "terraform init\nterraform plan -out=tfplan\nterraform apply tfplan",
      language: "bash",
    },
  ),

  "do-modules": concept(
    "dev-concept-do-modules",
    "Модулі Terraform: входи (variables) та виходи (outputs)",
    "Terraform modules: inputs and outputs",
    {
      uk: "Модуль (наприклад, modules/vpc) інкапсулює повторювану групу ресурсів і відкриває чіткий інтерфейс через variable (входи для підмереж, CIDR) та output (виходи на кшталт vpc_id, subnet_ids), які викликає кореневий модуль. Типова помилка — копіпастити сотні рядків VPC для dev/stage/prod замість параметризованого модуля.",
      en: "A Terraform module (such as modules/vpc) encapsulates reusable resources behind explicit variable inputs (CIDRs, subnets) and output values (vpc_id, subnet_ids) consumed by the root module. A common mistake is copy-pasting raw VPC definitions across environments instead of reusing one module.",
    },
    {
      keyPointsUk: ["Кореневий модуль передає параметри в дочірній і читає його outputs","Закріплюйте версії зовнішніх модулів для відтворюваності","Типова помилка: робити модуль надто жорстким із захардкодженими іменами ресурсів"],
      keyPointsEn: ["Root modules compose child modules via typed variables and outputs","Pin module versions so plans stay reproducible","Common mistake: copy-pasting resource blocks across environments instead of parameterizing a module"],
      code: "module \"vpc\" {\n  source   = \"./modules/vpc\"\n  cidr     = \"10.20.0.0/16\"\n  env      = \"staging\"\n}",
      language: "hcl",
    },
  ),

  "do-state": concept(
    "dev-concept-do-state",
    "Terraform State: віддалене зберігання, шифрування й блокування",
    "Terraform state: remote backend, encryption, and locking",
    {
      uk: "Файл terraform.tfstate зіставляє ресурси в коді з їхніми реальними ID у хмарі й може містити чутливі атрибути. У команді state тримають у віддаленому зашифрованому бекенді (наприклад, S3) із блокуванням (lock), щоб два apply одночасно не пошкодили інфраструктуру. Типова помилка — закоммітити terraform.tfstate у Git.",
      en: "terraform.tfstate maps HCL resources to real cloud IDs and can contain sensitive attributes. Teams store state in an encrypted remote backend (such as S3) with state locking so concurrent runs cannot corrupt resources. A common mistake is committing terraform.tfstate to Git.",
    },
    {
      keyPointsUk: ["Ніколи не коммітьте terraform.tfstate у Git (секрети + конфлікти)","Remote backend + locking запобігають одночасному terraform apply","Типова помилка: редагувати tfstate руками замість команд terraform state"],
      keyPointsEn: ["Never commit terraform.tfstate to Git—it can hold sensitive values","Use an encrypted remote backend with state locking for team safety","Common mistake: running concurrent applies without state locking"],
      code: "terraform {\n  backend \"s3\" {\n    bucket       = \"forge-tfstate\"\n    key          = \"prod/terraform.tfstate\"\n    encrypt      = true\n    use_lockfile = true\n  }\n}",
      language: "hcl",
    },
  ),

  "do-ansible": concept(
    "dev-concept-do-ansible",
    "Ansible після Terraform: ідемопотентна конфігурація хостів",
    "Ansible after Terraform: idempotent host configuration",
    {
      uk: "Terraform створює хмарну інфраструктуру (VPC, EC2, SG), а Ansible налаштовує ОС усередині вже створеного хоста: встановлює пакети, розкладає конфіги й запускає systemd-служби по SSH. Ключова властивість Ansible-модулів — ідемпотентність: повторний запуск playbook не ламає й не дублює вже застосовані зміни. Типова помилка — писати всю логіку через ansible.builtin.shell замість ідемпотентних модулів apt/template/service.",
      en: "Terraform provisions cloud infrastructure (VPC, EC2, SG), while Ansible configures the OS inside those hosts over SSH—installing packages, templating configs, and managing systemd units. Ansible modules are idempotent: re-running a playbook converges safely. A common mistake is using raw shell tasks instead of idempotent modules.",
    },
    {
      keyPointsUk: ["Terraform = інфраструктура; Ansible = конфігурація ОС і сервісів","Ідемпотентність дозволяє безпечно проганяти playbook повторно","Типова помилка: зловживати модулем shell замість спеціалізованих модулів"],
      keyPointsEn: ["Terraform provisions infrastructure; Ansible configures OS packages and services","Idempotent modules make repeated playbook runs safe","Common mistake: wrapping everything in shell commands instead of idempotent Ansible modules"],
      code: "- name: Ensure nginx is installed and running\n  ansible.builtin.apt:\n    name: nginx\n    state: present",
      language: "yaml",
    },
  ),

  "do-cicd": concept(
    "dev-concept-do-cicd",
    "CI, Continuous Delivery та Continuous Deployment",
    "CI, Continuous Delivery, and Continuous Deployment",
    {
      uk: "Continuous Integration (CI) автоматично збирає, тестує й сканує кожен комміт. Continuous Delivery доводить перевірений артефакт (наприклад, зібраний і просканований образ у реєстрі) до повної готовності до релізу за кліком людини. Continuous Deployment автоматично викатує кожну зелену зміну в прод. Типова помилка — називати «CI/CD» простий скрипт деплою без автотестів і сканування.",
      en: "Continuous Integration builds, tests, and scans every commit. Continuous Delivery produces a verified, scanned artifact ready for release on human approval. Continuous Deployment rolls every passing change to production automatically. A common mistake is deploying automatically without tests or image scans.",
    },
    {
      keyPointsUk: ["CI = збірка + тести + скан; CD (Delivery) = готовий артефакт; Deployment = автодеплой","Кінець CI-конвеєра: образ зібрано, перевірено й опубліковано в registry","Типова помилка: змішувати збірку образу й деплой у прод в один неконтрольований крок"],
      keyPointsEn: ["CI tests/scans commits; Delivery publishes deploy-ready artifacts; Deployment releases automatically","A solid CI pipeline builds, scans, and pushes an immutable image","Common mistake: skipping tests or vulnerability scans before pushing to the registry"],
      code: "# CI: lint -> test -> docker build -> trivy scan -> push registry",
      language: "text",
    },
  ),

  "do-gha": concept(
    "dev-concept-do-gha",
    "GitHub Actions: тригери, джоби та публікація образу",
    "GitHub Actions: triggers, jobs, and pushing images",
    {
      uk: "Workflow у .github/workflows/*.yml описує події (on: pull_request, push), послідовність кроків (steps) та залежності між джобами (needs:). Для PR запускають лише перевірки (тести/скан), а публікацію образу в registry виконують лише після злиття в main і проходження всіх тестів. Типова помилка — пушити Docker-образ у registry прямо на події pull_request із неперевіреного коду.",
      en: "Workflows in .github/workflows/*.yml define triggers (on: pull_request, push), steps, and job dependencies (needs:). Run tests and scans on PRs, and gate registry pushes to main only after verification passes. A common mistake is pushing production tags from unmerged PRs.",
    },
    {
      keyPointsUk: ["needs: гарантує, що push образу не піде, якщо тести впали","Обмежуйте permissions: на рівні workflow/job за принципом найменших прав","Типова помилка: забути закріпити версії зовнішніх Actions (uses: actions/checkout@v4)"],
      keyPointsEn: ["Use needs: so image publish never runs if tests fail","Set minimal explicit permissions: per job","Common mistake: pushing release images on pull_request events"],
      code: "jobs:\n  test: { runs-on: ubuntu-latest, steps: [...] }\n  push:\n    needs: test\n    if: github.ref == 'refs/heads/main'",
      language: "yaml",
    },
  ),

  "do-oidc": concept(
    "dev-concept-do-oidc",
    "OIDC у GitHub Actions замість довгоживучих хмарних ключів",
    "OIDC in GitHub Actions vs. long-lived cloud keys",
    {
      uk: "Замість збереження статичного AWS_SECRET_ACCESS_KEY у GitHub Secrets (який може витекти і діє роками), OIDC дозволяє раннеру обміняти короткоживучий підписаний JWT-токен (id-token: write) на тимчасову роль у хмарі, прив'язану до конкретного репозиторію й гілки. Типова помилка — залишати довіру OIDC відкритою для всіх репозиторіїв або всіх гілок без фільтра sub.",
      en: "Instead of storing long-lived AWS keys in GitHub Secrets, OIDC exchanges a short-lived signed JWT (id-token: write) for temporary cloud role credentials scoped to a specific repo and branch. A common mistake is configuring an overly broad OIDC trust policy without restricting the sub claim.",
    },
    {
      keyPointsUk: ["OIDC видає короткоживучі токени — жодних статичних ключів у Secrets","Політика довіри хмари перевіряє точний repo і гілку (sub claim)","Типова помилка: дозволити assume-role для будь-якого repo через wildcard *"],
      keyPointsEn: ["OIDC issues short-lived credentials with zero static cloud keys in Secrets","Scope cloud trust policies to the exact repository and branch sub claim","Common mistake: wildcarding the OIDC sub claim to allow any branch or repo"],
      code: "permissions:\n  id-token: write\n  contents: read",
      language: "yaml",
    },
  ),

  "do-jenkins": concept(
    "dev-concept-do-jenkins",
    "Огляд GitLab CI (.gitlab-ci.yml) та Jenkins (Jenkinsfile)",
    "Survey of GitLab CI (.gitlab-ci.yml) and Jenkins (Jenkinsfile)",
    {
      uk: "Незалежно від платформи принципи CI однакові: конвеєр описується кодом у репозиторії. У GitLab CI це .gitlab-ci.yml зі стадіями stages:, а в Jenkins — декларативний Jenkinsfile (pipeline { stages { ... } }). Типова помилка — налаштовувати кроки збірки лише кліками в UI Jenkins без збереження Jenkinsfile у Git.",
      en: "CI fundamentals transfer across platforms through pipeline-as-code: GitLab CI uses .gitlab-ci.yml with stages:, while Jenkins uses a declarative Jenkinsfile committed alongside source code. A common mistake is configuring builds manually in the Jenkins web UI without versioning a Jenkinsfile.",
    },
    {
      keyPointsUk: ["GitLab CI розпізнають за .gitlab-ci.yml; Jenkins — за Jenkinsfile","Pipeline-as-code забезпечує рев'ю та історію змін самого CI","Типова помилка: тримати конфігурацію білда лише в UI без версіонування в Git"],
      keyPointsEn: ["GitLab CI uses .gitlab-ci.yml; Jenkins uses Jenkinsfile","Pipeline-as-code keeps CI changes reviewed and versioned in Git","Common mistake: click-ops Jenkins jobs that are not backed by a Jenkinsfile"],
      code: "# .gitlab-ci.yml\nstages: [test, build]\ntest_job:\n  stage: test\n  script: [\"pytest\"]",
      language: "yaml",
    },
  ),

  "do-cp": concept(
    "dev-concept-do-cp",
    "Control plane Kubernetes та локальний кластер",
    "Kubernetes control plane and local clusters",
    {
      uk: "Control plane керує кластером: kube-apiserver приймає всі запити, etcd зберігає стан кластера, kube-scheduler підбирає вузли для подів, а controller-manager підтримує бажаний стан. На воркер-вузлах працює kubelet. Для локальної розробки використовують легкі кластери на кшталт kind або k3d. Типова помилка — плутати kubelet (агент на вузлі) з kube-scheduler (вибір вузла).",
      en: "The Kubernetes control plane coordinates the cluster: kube-apiserver handles API requests, etcd stores cluster state, kube-scheduler assigns Pods to nodes, and controller-manager reconciles desired state, while kubelet runs on every worker node. Local labs use kind or k3d. A common mistake is confusing kube-scheduler with kubelet.",
    },
    {
      keyPointsUk: ["apiserver (вхід), etcd (стан), scheduler (розміщення), controller-manager (цикл узгодження)","kubelet запускає контейнери на вузлі та звітує в apiserver","Типова помилка: втратити бекап etcd — без нього стан кластера не відновити"],
      keyPointsEn: ["apiserver (API), etcd (state), scheduler (placement), controller-manager (reconciliation)","kubelet runs on each node to manage Pods","Common mistake: confusing control-plane scheduling with node-level kubelet execution"],
      code: "kubectl get nodes\nkubectl get pods -n kube-system",
      language: "bash",
    },
  ),

  "do-probes": concept(
    "dev-concept-do-probes",
    "Pod, livenessProbe та readinessProbe",
    "Pods, livenessProbe, and readinessProbe",
    {
      uk: "Liveness probe відповідає на питання «чи процес завис і його треба перезапустити?», а readiness probe — «чи Pod готовий приймати трафік Service прямо зараз?». Якщо БД тимчасово недоступна, readiness прибирає Pod із балансування, не вбиваючи його в нескінченному циклі перезапусків. Типова помилка — перевіряти зовнішню БД у livenessProbe, що спричиняє каскадний рестарт усіх подів при збої БД.",
      en: "A livenessProbe detects deadlocked processes that need a container restart, whereas a readinessProbe controls whether a Pod receives Service traffic right now. When a dependency blips, failing readiness pulls the Pod from routing without crash-looping it. A common mistake is checking external DB connectivity in livenessProbe, causing cascading restarts.",
    },
    {
      keyPointsUk: ["readinessProbe керує трафіком Service; livenessProbe керує перезапуском контейнера","Ніколи не перевіряйте зовнішню БД у livenessProbe","Типова помилка: використовувати однаковий ендпоінт і таймаути для обох проб без розмежування"],
      keyPointsEn: ["readinessProbe gates Service traffic; livenessProbe triggers container restarts","Never check external dependencies like Postgres inside livenessProbe","Common mistake: omitting readinessProbe so traffic hits warming-up containers"],
      code: "readinessProbe:\n  httpGet: { path: /ready, port: 8080 }\n  periodSeconds: 5",
      language: "yaml",
    },
  ),

  "do-ingress": concept(
    "dev-concept-do-ingress",
    "Service (ClusterIP), Ingress та шаблони Helm",
    "Service (ClusterIP), Ingress, and Helm charts",
    {
      uk: "IP-адреси подів ефемерні, тому ClusterIP Service надає стабільну внутрішню віртуальну адресу та DNS-ім'я всередині кластера. Ingress маршрутизує зовнішній HTTP/HTTPS-трафік за хостом і шляхом до потрібних Service. Helm пакує маніфести в параметризований чарт із values.yaml. Типова помилка — хардкодити IP окремого Pod замість DNS-імені Service.",
      en: "Pod IPs are ephemeral, so a ClusterIP Service gives a stable internal virtual IP and DNS name. Ingress routes external HTTP/HTTPS traffic by host and path to Services. Helm packages manifests into reusable charts parameterized by values.yaml. A common mistake is hard-coding Pod IPs instead of Service DNS names.",
    },
    {
      keyPointsUk: ["ClusterIP — стабільна внутрішня точка входу для подів у кластері","Ingress керує зовнішнім HTTP/HTTPS-маршрутизуванням за host/path","Типова помилка: створювати окремий LoadBalancer на кожен мікросервіс замість одного Ingress"],
      keyPointsEn: ["ClusterIP provides a stable internal virtual IP/DNS for ephemeral Pods","Ingress routes external HTTP/HTTPS traffic by host and path","Common mistake: addressing Pods by IP instead of Service name"],
      code: "apiVersion: v1\nkind: Service\nspec:\n  type: ClusterIP\n  ports: [{ port: 80, targetPort: 8080 }]",
      language: "yaml",
    },
  ),

  "do-rbac": concept(
    "dev-concept-do-rbac",
    "RBAC, requests/limits та обслуговування вузлів",
    "RBAC, resource requests/limits, and node maintenance",
    {
      uk: "RBAC видає кожному сервісу мінімальні права через Role/RoleBinding. У контейнерах requests підказують планувальнику (scheduler), скільки CPU/RAM гарантувати, а limits задають стелю (при перевищенні RAM контейнер отримує OOMKilled). Для планового обслуговування вузла виконують kubectl drain. Типова помилка — не задавати requests/limits, через що один «ненажерливий» Pod може покласти весь вузол.",
      en: "RBAC grants minimal cluster permissions via Role/RoleBinding. Container requests guide kube-scheduler placement, while limits enforce upper bounds (exceeding memory triggers OOMKilled). Drain nodes gracefully before maintenance with kubectl drain. A common mistake is leaving Pods without requests/limits, letting one runaway Pod starve neighbors.",
    },
    {
      keyPointsUk: ["requests впливають на планування; limits обмежують споживання (RAM limit → OOMKill)","RBAC застосовує принцип найменших прав у кластері","Типова помилка: перезавантажувати вузол без попереднього kubectl drain"],
      keyPointsEn: ["requests drive scheduling; limits cap usage (memory limit → OOMKilled)","RBAC scopes API permissions per Role/ServiceAccount","Common mistake: running workloads with no requests or limits"],
      code: "resources:\n  requests: { cpu: \"100m\", memory: \"128Mi\" }\n  limits:   { cpu: \"500m\", memory: \"256Mi\" }",
      language: "yaml",
    },
  ),

  "do-golden": concept(
    "dev-concept-do-golden",
    "Чотири золоті сигнали, SLI та моделі RED / USE",
    "Four Golden Signals, SLIs, and RED vs. USE",
    {
      uk: "Чотири золоті сигнали SRE: затримка (Latency), трафік (Traffic), помилки (Errors) і насичення (Saturation). SLI — кількісна метрика якості сервісу (наприклад, частка успішних запитів). Метод RED (Rate, Errors, Duration) застосовують до запитів API, а USE (Utilization, Saturation, Errors) — до інфраструктурних ресурсів (CPU, диск, мережа). Типова помилка — дивитися лише на CPU вузла (USE), ігноруючи 5xx і затримку користувача (RED).",
      en: "The Four Golden Signals are Latency, Traffic, Errors, and Saturation. An SLI is a quantitative measure of service behavior (such as successful request ratio). RED (Rate, Errors, Duration) monitors request-driven services; USE (Utilization, Saturation, Errors) monitors host resources. A common mistake is watching only CPU while users hit 5xx errors.",
    },
    {
      keyPointsUk: ["4 золоті сигнали: Latency, Traffic, Errors, Saturation","RED — для сервісів/API; USE — для ресурсів вузла","Типова помилка: вимірювати лише середню затримку (avg) замість перцентилів p95/p99"],
      keyPointsEn: ["Golden signals: Latency, Traffic, Errors, Saturation","RED measures services (Rate/Errors/Duration); USE measures resources (Utilization/Saturation/Errors)","Common mistake: tracking only average latency instead of p95/p99 tail latency"],
      code: "# SLI = good_requests / total_eligible_requests",
      language: "text",
    },
  ),

  "do-prom": concept(
    "dev-concept-do-prom",
    "Prometheus (scrape + PromQL) та Alertmanager",
    "Prometheus (scraping + PromQL) and Alertmanager",
    {
      uk: "Prometheus періодично опитує (scrape) /metrics таргетів і зберігає ряди в TSDB. Запит sum(rate(http_requests_total{status=~\"5..\"}[5m])) рахує сумарну середню швидкість 5xx-помилок за секунду за останні 5 хвилин. Alertmanager групує, дедуплікує, ставить на паузу (silence) та маршрутизує алерти. Типова помилка — використовувати лічильник (counter) напряму без rate() або додавати висококардинальні лейбли на кшталт user_id.",
      en: "Prometheus scrapes /metrics endpoints into a time-series database. PromQL like sum(rate(http_requests_total{status=~\"5..\"}[5m])) computes the summed per-second rate of 5xx errors over 5 minutes. Alertmanager groups, deduplicates, silences, and routes alerts. A common mistake is adding unbounded high-cardinality labels like user_id or request_id to metrics.",
    },
    {
      keyPointsUk: ["Prometheus працює за pull-моделлю (scrape /metrics)","Для counter-метрик завжди використовуйте rate() або increase()","Типова помилка: класти user_id або request_id у лейбли Prometheus (вибух кардинальності)"],
      keyPointsEn: ["Prometheus scrapes targets into its TSDB; Alertmanager groups, dedupes, and routes alerts","Wrap monotonic counters in rate() or increase()","Common mistake: high-cardinality labels (user_id, trace_id) blowing up Prometheus memory"],
      code: "sum(rate(http_requests_total{status=~\"5..\"}[5m]))",
      language: "promql",
    },
  ),

  "do-loki": concept(
    "dev-concept-do-loki",
    "Структуровані JSON-логи, Loki проти Elasticsearch",
    "Structured JSON logs: Loki vs. Elasticsearch",
    {
      uk: "Сервісні логи мають бути структурованими JSON-рядками з часом, рівнем (level), сервісом і request_id/trace_id. Loki індексує лише лейбли (дешевше й легше в експлуатації), а Elasticsearch індексує весь текст — його обирають, коли критичний повнотекстовий пошук і виправдана вища вартість підтримки. Типова помилка — додавати request_id як лейбл у Loki замість поля в JSON-тілі.",
      en: "Emit structured JSON log lines with timestamp, level, service, and request/trace ID. Loki indexes only coarse labels for lower operational cost, whereas Elasticsearch full-text indexes everything when rich search justifies the overhead. A common mistake is putting request_id into a Loki label instead of the log body.",
    },
    {
      keyPointsUk: ["Структурований JSON (time, level, msg, request_id) спрощує парсинг і кореляцію","Loki — індекс лише по лейблах; Elasticsearch — повнотекстовий пошук за вищу ціну","Типова помилка: логувати паролі/токени або робити висококардинальні лейбли в Loki"],
      keyPointsEn: ["Emit structured JSON logs containing time, level, and request/trace ID","Choose Loki for low-cost label-indexed logs; Elasticsearch when full-text search is worth the cost","Common mistake: using high-cardinality fields like request_id as Loki labels"],
      code: "{\"ts\":\"2027-01-10T10:00:00Z\",\"level\":\"error\",\"svc\":\"api\",\"req_id\":\"r-42\",\"msg\":\"db timeout\"}",
      language: "json",
    },
  ),

  "do-otel": concept(
    "dev-concept-do-otel",
    "Розподілений трейсинг та OpenTelemetry",
    "Distributed tracing and OpenTelemetry",
    {
      uk: "Трейс (trace) — це дерево пов'язаних операцій (spans) одного запиту крізь сервіси, об'єднаних спільним trace_id. OpenTelemetry (OTel) надає вендор-незалежний SDK і протокол експорту, а бекенди на кшталт Jaeger чи Tempo візуалізують таймлайн, показуючи, який саме крок (API чи БД) гальмує. Типова помилка — забувати прокидати контекст traceparent у вихідні HTTP-запити, розриваючи трейс.",
      en: "A trace links spans across components using a shared trace ID. OpenTelemetry provides vendor-neutral instrumentation and export, while backends like Jaeger or Tempo visualize where latency lives. A common mistake is failing to propagate traceparent headers on outbound calls, breaking the trace.",
    },
    {
      keyPointsUk: ["Trace = набір spans із єдиним trace_id крізь усі сервіси","OpenTelemetry стандартизує збір і експорт метрик, логів і трейсів","Типова помилка: не передавати traceparent між сервісами й отримувати розірвані спани"],
      keyPointsEn: ["A trace links related spans across services via a shared trace ID","OpenTelemetry instruments and exports telemetry to backends like Jaeger or Tempo","Common mistake: dropping trace context propagation across service boundaries"],
      code: "# Correlate: Metric spike -> Trace ID -> Slow DB span -> Log line",
      language: "text",
    },
  ),

  "do-shift": concept(
    "dev-concept-do-shift",
    "Shift-left безпека: SAST, DAST та ротація витеклих секретів",
    "Shift-left security: SAST, DAST, and rotating leaked secrets",
    {
      uk: "Безпеку зсувають вліво — у PR до злиття: SAST аналізує вихідний код/артефакти статично, а DAST тестує вже запущений застосунок. Хук pre-commit допомагає не пропустити новий секрет, але якщо секрет уже потрапив у main/Git, самого видалення комміту замало — ключ ОБОВ'ЯЗКОВО треба відкликати й перевипустити (ротувати). Типова помилка — видалити секрет новим коммітом і вважати, що він у безпеці.",
      en: "Shift-left security runs checks before merge: SAST analyzes source code or artifacts statically, while DAST tests a running application. Pre-commit hooks help block new leaks, but any secret that already reached Git must be revoked and rotated immediately. A common mistake is deleting a leaked secret in a follow-up commit without rotating it.",
    },
    {
      keyPointsUk: ["SAST = статичний аналіз коду; DAST = тестування живого застосунку","Витеклий у Git секрет завжди підлягає негайному відкликанню й ротації","Типова помилка: просто затерти секрет у наступному комміті без ротації"],
      keyPointsEn: ["SAST analyzes code/artifacts; DAST probes a running application","Any secret exposed in Git must be revoked and rotated immediately","Common mistake: removing a leaked key in a later commit without rotating it"],
      code: "# Exposed secret checklist: 1) Revoke/rotate immediately  2) Purge history if needed  3) Add gitleaks gate",
      language: "text",
    },
  ),

  "do-cosign": concept(
    "dev-concept-do-cosign",
    "Підпис образів (Cosign) та SBOM",
    "Container signing (Cosign) and SBOM",
    {
      uk: "Підпис образу через Cosign дозволяє admission-контролеру в кластері перевірити, що образ дійсно зібраний вашим CI і не підмінений. SBOM (Software Bill of Materials) — машиночитаний перелік усіх пакетів усередині образу, що дає змогу за секунди знайти, де використовується нова критична CVE. Типова помилка — підписувати образ за змінним тегом :latest замість незмінного digest (@sha256:...).",
      en: "Signing container images with Cosign lets cluster admission policies verify that an image came from your trusted CI pipeline untampered. An SBOM lists every component inside the image so you can answer CVE impact queries in seconds. A common mistake is signing mutable tags like :latest instead of immutable digests (@sha256:...).",
    },
    {
      keyPointsUk: ["Cosign криптографічно підтверджує походження образу перед запуском у кластері","SBOM дає повну інвентаризацію залежностей для швидкої реакції на CVE","Типова помилка: підписувати mutable тег замість sha256 digest"],
      keyPointsEn: ["Cosign lets admission policies verify image provenance before deployment","An SBOM inventories every dependency for fast CVE triage","Common mistake: signing mutable tags instead of immutable sha256 digests"],
      code: "cosign sign ghcr.io/org/app@sha256:<digest>\nsyft ghcr.io/org/app@sha256:<digest> -o cyclonedx-json > sbom.json",
      language: "bash",
    },
  ),

  "do-vault": concept(
    "dev-concept-do-vault",
    "Зовнішнє керування секретами (Vault / External Secrets)",
    "External secret management (Vault / External Secrets)",
    {
      uk: "Паролі БД і API-ключі ніколи не зберігають у відкритому вигляді в values.yaml чи Git. Їх тримають у захищеному зовнішньому сховищі (HashiCorp Vault, AWS Secrets Manager) або шифрують через SOPS, синхронізуючи в Kubernetes Secret через External Secrets Operator. Типова помилка — вважати base64 у Kubernetes Secret шифруванням (base64 декодується однією командою).",
      en: "Database passwords and keys must never live in plaintext values.yaml or Git. Store them in an external secret manager (Vault, AWS Secrets Manager) or encrypt with SOPS and sync into Kubernetes via External Secrets Operator. A common mistake is treating Kubernetes Secret base64 encoding as encryption.",
    },
    {
      keyPointsUk: ["Ніяких plaintext-паролів у values.yaml або Git","Vault / Secrets Manager + External Secrets синхронізують і ротують секрети","Типова помилка: плутати base64-кодування Kubernetes Secret із шифруванням"],
      keyPointsEn: ["Keep plaintext secrets out of values.yaml and Git","Use Vault/Secrets Manager + External Secrets or SOPS","Common mistake: assuming Kubernetes Secret base64 encoding is encryption"],
      code: "# Store in Vault/Secrets Manager -> sync via ExternalSecret -> mount in Pod",
      language: "text",
    },
  ),

  "do-argo": concept(
    "dev-concept-do-argo",
    "GitOps з Argo CD: pull-модель і декларативний відкат",
    "GitOps with Argo CD: pull-based sync and rollbacks",
    {
      uk: "На відміну від CI-push (де раннеру треба видавати права cluster-admin), Argo CD працює всередині кластера за pull-моделлю: стежить за Git-репозиторієм конфігів і безперервно приводить кластер у відповідність до Git. Відкат у GitOps — це git revert комміту маніфестів. Типова помилка — правити живий Deployment через kubectl edit, коли ввімкнено Argo CD (зміна або затреться, або створить drift).",
      en: "Unlike CI-push scripts requiring broad cluster credentials, Argo CD runs inside the cluster on a pull model, continuously reconciling live state to Git. Rollbacks become clean git reverts of manifests. A common mistake is hand-editing live manifests with kubectl edit under Argo CD.",
    },
    {
      keyPointsUk: ["Argo CD тягне (pull) стан із Git — CI не потребує прямих прав до прод-кластера","Git є єдиним джерелом істини; відкат = git revert","Типова помилка: робити ручні kubectl apply поверх кластера під керуванням Argo CD"],
      keyPointsEn: ["Argo CD pulls desired state from Git so CI never needs prod cluster-admin","Git is the single source of truth; roll back via git revert","Common mistake: mutating live objects with kubectl edit instead of Git"],
      code: "argocd app sync forge-status\nargocd app diff forge-status",
      language: "bash",
    },
  ),

  "do-w-config": concept(
    "dev-concept-do-w-config",
    "Конфігурація поза образом: ConfigMap та Secret",
    "Configuration outside the image: ConfigMap and Secret",
    {
      uk: "Один і той самий незмінний контейнерний образ має працювати в dev, staging і prod — змінюється лише зовнішня конфігурація, підключена через ConfigMap (нечутливі налаштування) та Secret (паролі/ключі) як змінні env або примонтовані файли. Типова помилка — перезбирати окремий Docker-образ для кожного середовища з зашитими URL.",
      en: "One immutable image should run unchanged across dev, staging, and prod by injecting environment-specific settings via ConfigMaps (non-sensitive config) and Secrets (credentials). A common mistake is baking environment URLs into images and rebuilding per environment.",
    },
    {
      keyPointsUk: ["Один артефакт (образ) + зовнішні ConfigMap/Secret для кожного середовища","ConfigMap — нечутливі налаштування; Secret — облікові дані","Типова помилка: зашивати prod/staging конфіг усередину Docker-образу"],
      keyPointsEn: ["Keep images immutable; inject per-environment settings via ConfigMap and Secret","Never rebuild images just to change an env variable or URL","Common mistake: putting sensitive passwords inside a ConfigMap instead of a Secret"],
      code: "envFrom:\n  - configMapRef: { name: api-config }\n  - secretRef:    { name: api-secrets }",
      language: "yaml",
    },
  ),

  "do-w-roll": concept(
    "dev-concept-do-w-roll",
    "RollingUpdate: maxUnavailable, maxSurge та перевірка rollout",
    "RollingUpdate bounds: maxUnavailable, maxSurge, and verification",
    {
      uk: "Стратегія RollingUpdate керує темпом оновлення через maxUnavailable (скільки реплік можуть бути недоступні під час оновлення) і maxSurge (скільки додаткових подів дозволено створити поверх replicas). Завжди чекайте завершення через kubectl rollout status, а не лише факту apply. Типова помилка — ставити maxUnavailable: 100% на 1–2 репліках, отримуючи повний даунтайм при кожному деплої.",
      en: "RollingUpdate controls update safety with maxUnavailable (how many replicas may be down) and maxSurge (how many extra Pods may spin up temporarily). Always verify completion with kubectl rollout status. A common mistake is allowing maxUnavailable high enough to cause downtime during deploys.",
    },
    {
      keyPointsUk: ["maxUnavailable: 0 + maxSurge: 1 забезпечує оновлення без втрати ємності","kubectl rollout status підтверджує, що нові поди пройшли readiness","Типова помилка: не задавати readinessProbe — тоді RollingUpdate сліпо замінює поди без перевірки"],
      keyPointsEn: ["maxUnavailable and maxSurge bound capacity during rolling updates","Verify deployments with kubectl rollout status, not just kubectl apply","Common mistake: rolling out without a readinessProbe so broken Pods replace healthy ones"],
      code: "strategy:\n  type: RollingUpdate\n  rollingUpdate: { maxUnavailable: 0, maxSurge: 1 }",
      language: "yaml",
    },
  ),

  "do-w-probes": concept(
    "dev-concept-do-w-probes",
    "Три проби Kubernetes: startupProbe, readinessProbe, livenessProbe",
    "Three Kubernetes probes: startup, readiness, and liveness",
    {
      uk: "startupProbe дає повільному застосунку час на холодний старт, блокуючи liveness/readiness до першого успіху. readinessProbe (/ready) вирішує, чи пускати трафік (якщо БД лежить, Pod стає NotReady, але не вбивається). livenessProbe (/live) перезапускає лише справді завислий процес. Типова помилка — ставити жорсткий livenessProbe без startupProbe, через що Kubernetes вбиває контейнер ще до завершення ініціалізації.",
      en: "startupProbe gives slow-starting apps time to boot before liveness and readiness run. readinessProbe (/ready) gates Service traffic without killing the Pod when a dependency fails. livenessProbe (/live) restarts genuinely deadlocked processes. A common mistake is omitting startupProbe on slow apps, triggering CrashLoopBackOff during startup.",
    },
    {
      keyPointsUk: ["startupProbe захищає повільний старт; readiness — трафік; liveness — рестарт при зависанні","Проблеми із зовнішньою БД мають впливати на readiness, але НЕ на liveness","Типова помилка: робити /live залежним від Postgres або Redis"],
      keyPointsEn: ["startupProbe guards slow boot; readiness gates traffic; liveness restarts hung processes","Dependency outages should fail readiness, never liveness","Common mistake: lacking startupProbe so liveness kills a Pod mid-boot"],
      code: "startupProbe:   { httpGet: { path: /live,  port: 8080 }, failureThreshold: 30 }\nreadinessProbe: { httpGet: { path: /ready, port: 8080 }, periodSeconds: 5 }\nlivenessProbe:  { httpGet: { path: /live,  port: 8080 }, periodSeconds: 10 }",
      language: "yaml",
    },
  ),

  "do-w-qos": concept(
    "dev-concept-do-w-qos",
    "Requests, Limits та класи QoS (Guaranteed, Burstable, BestEffort)",
    "Requests, limits, and Pod QoS classes",
    {
      uk: "Kubernetes призначає кожному Pod клас QoS: Guaranteed (усі контейнери мають requests == limits для CPU і RAM — витісняються останніми), Burstable (requests < limits або задано частково) та BestEffort (без requests і limits — витісняються першими при нестачі пам'яті). Типова помилка — залишати критичні продакшн-поди в класі BestEffort.",
      en: "Kubernetes assigns Pods a QoS class: Guaranteed (requests == limits for both CPU and memory on every container—evicted last), Burstable (partial or requests < limits), and BestEffort (no requests/limits—evicted first under memory pressure). A common mistake is leaving critical workloads BestEffort.",
    },
    {
      keyPointsUk: ["Guaranteed: requests == limits для CPU та memory у кожному контейнері","При нестачі RAM kubelet витісняє BestEffort → Burstable → Guaranteed","Типова помилка: ставити занадто низький CPU limit, що спричиняє CFS throttling і спайки латентності"],
      keyPointsEn: ["Guaranteed requires requests == limits for CPU and memory on every container","Eviction order under pressure: BestEffort → Burstable → Guaranteed","Common mistake: leaving production Pods BestEffort with no resource specs"],
      code: "# Guaranteed QoS:\nresources:\n  requests: { cpu: \"250m\", memory: \"256Mi\" }\n  limits:   { cpu: \"250m\", memory: \"256Mi\" }",
      language: "yaml",
    },
  ),

  "do-w-hpa": concept(
    "dev-concept-do-w-hpa",
    "Горизонтальне масштабування (HPA): ціль CPU та межі min/max",
    "HorizontalPodAutoscaler (HPA): CPU target and min/max bounds",
    {
      uk: "HPA масштабує кількість реплік на основі відношення поточного споживання CPU до resources.requests.cpu (саме request є знаменником відсотка утилізації!). Завжди задавайте minReplicas (мінімум 2 для HA) та maxReplicas (запобіжник для бюджету й пулу БД). Типова помилка — створити CPU HPA без заданого requests.cpu у Deployment (тоді HPA показує <unknown> і не масштабує).",
      en: "HPA scales replicas by comparing current CPU usage against resources.requests.cpu (the request is the denominator!). Always set minReplicas (at least 2 for HA) and maxReplicas (to protect budgets and downstream DB connections). A common mistake is creating a CPU HPA on a Pod with no CPU request.",
    },
    {
      keyPointsUk: ["Знаменник відсотка CPU в HPA — це requests.cpu контейнера","minReplicas забезпечує відмовостійкість; maxReplicas захищає бюджет і БД","Типова помилка: забути requests.cpu або поставити maxReplicas більше, ніж витримає пул БД"],
      keyPointsEn: ["HPA CPU utilization divides actual usage by resources.requests.cpu","minReplicas keeps HA; maxReplicas caps cost and downstream DB load","Common mistake: omitting requests.cpu so HPA cannot compute utilization"],
      code: "minReplicas: 2\nmaxReplicas: 8\nmetrics:\n  - type: Resource\n    resource: { name: cpu, target: { type: Utilization, averageUtilization: 70 } }",
      language: "yaml",
    },
  ),

  "do-w-pdb": concept(
    "dev-concept-do-w-pdb",
    "PodDisruptionBudget (PDB), kubectl drain та діагностика",
    "PodDisruptionBudget (PDB), node drain, and diagnosis",
    {
      uk: "PodDisruptionBudget (minAvailable або maxUnavailable) захищає сервіс під час добровільних переривань (kubectl drain, оновлення вузлів кластера), не даючи витіснити всі репліки одночасно. Для 2 реплік і minAvailable: 1 дозволено витіснити щонайбільше 1 Pod за раз. Типова помилка — поставити minAvailable: 1 для Deployment з replicas: 1, чим назавжди заблокувати drain вузла.",
      en: "A PodDisruptionBudget (minAvailable or maxUnavailable) protects service availability during voluntary disruptions (kubectl drain, node upgrades). With 2 healthy replicas and minAvailable: 1, at most 1 Pod can be evicted at a time. A common mistake is setting minAvailable: 1 on a 1-replica Deployment, blocking node drains forever.",
    },
    {
      keyPointsUk: ["PDB захищає лише від добровільних переривань (drain/upgrade), не від апаратного збою","minAvailable має бути меншим за кількість реплік, інакше drain зависне","Типова помилка: блокувати обслуговування вузлів через PDB з 0 дозволених переривань"],
      keyPointsEn: ["PDB guards against voluntary disruptions like kubectl drain and cluster upgrades","Keep minAvailable strictly below replica count so drains can make progress","Common mistake: setting minAvailable == replicas, deadlocking node maintenance"],
      code: "apiVersion: policy/v1\nkind: PodDisruptionBudget\nspec:\n  minAvailable: 1\n  selector: { matchLabels: { app: forge-status } }",
      language: "yaml",
    },
  ),

  "do-edge-svc": concept(
    "dev-concept-do-edge-svc",
    "Типи Service: ClusterIP, NodePort та вартість LoadBalancer",
    "Service types: ClusterIP, NodePort, and LoadBalancer costs",
    {
      uk: "Для внутрішньої взаємодії між подами в кластері використовуйте ClusterIP — він безкоштовний і доступний за DNS-іменем <svc>.<ns>.svc.cluster.local. Тип LoadBalancer у хмарі створює окремий платний балансувальник (ALB/NLB), тому зовнішній HTTP-трафік краще заводити через один спільний Ingress. Типова помилка — ставити type: LoadBalancer для кожного внутрішнього сервісу й переплачувати за десятки балансувальників.",
      en: "Use ClusterIP for in-cluster traffic—it is free and reachable via <svc>.<ns>.svc.cluster.local. Each LoadBalancer Service provisions a billed cloud LB, so route external HTTP traffic through a shared Ingress instead. A common mistake is creating a separate LoadBalancer for every internal microservice.",
    },
    {
      keyPointsUk: ["ClusterIP — стандарт для внутрішнього зв'язку в кластері","Один Ingress перед ClusterIP-сервісами економить бюджет порівняно з багатьма LoadBalancer","Типова помилка: плутати port (порт Service) і targetPort (порт контейнера)"],
      keyPointsEn: ["ClusterIP is the default for internal cluster traffic","One Ingress routing to ClusterIP Services avoids per-service cloud LB bills","Common mistake: mixing up Service port vs. container targetPort"],
      code: "# In-cluster DNS: http://forge-status-api.prod.svc.cluster.local",
      language: "text",
    },
  ),

  "do-edge-ingress": concept(
    "dev-concept-do-edge-ingress",
    "Маршрутизація Ingress: правила Host і Path",
    "Ingress routing: Host and Path rules",
    {
      uk: "Ingress зіставляє вхідний запит за заголовком Host (наприклад, status.example.com) та шляхом (pathType: Prefix або Exact) і спрямовує його на відповідний backend Service. Точні правила Exact збігаються лише зі строго тим самим шляхом, а Prefix — із префіксом сегмента. Типова помилка — забувати, що без анотації rewrite-target Ingress передає бекенду повний вихідний шлях.",
      en: "Ingress matches inbound requests by Host header (e.g., status.example.com) and path (pathType: Prefix or Exact) to route to backend Services. Exact matches only the literal path, while Prefix matches path segments. A common mistake is assuming Ingress strips the matched path prefix automatically without a rewrite rule.",
    },
    {
      keyPointsUk: ["Правила Ingress перевіряють і Host, і Path","pathType: Prefix vs Exact визначає точність збігу URL","Типова помилка: очікувати обрізання префікса /api без явної конфігурації rewrite"],
      keyPointsEn: ["Ingress matches both Host header and Path rules","Distinguish pathType: Exact from pathType: Prefix carefully","Common mistake: assuming Ingress rewrites/strips path prefixes by default"],
      code: "rules:\n  - host: status.example.com\n    http:\n      paths:\n        - path: /api\n          pathType: Prefix\n          backend: { service: { name: api, port: { number: 80 } } }",
      language: "yaml",
    },
  ),

  "do-edge-netpol": concept(
    "dev-concept-do-edge-netpol",
    "NetworkPolicy: default deny та явний дозвіл ingress",
    "NetworkPolicy: default deny with explicit ingress allow",
    {
      uk: "За замовчуванням у Kubernetes усі поди можуть говорити з усіма. Щойно на Pod діє NetworkPolicy з policyTypes: [Ingress] без правил from, вхідний трафік блокується (default deny), і далі відкривають лише явно дозволені джерела (за podSelector/namespaceSelector і портом). Для роботи NetworkPolicy потрібен CNI-плагін із їхньою підтримкою (Calico, Cilium). Типова помилка — забути дозволити вихідний DNS (UDP/TCP 53) при ввімкненні Egress default deny.",
      en: "By default, all Pods can talk to all Pods. Applying an Ingress NetworkPolicy with no allow rules enforces default deny, after which you explicitly allow only required pod/namespace selectors and ports (requires a supporting CNI like Calico/Cilium). A common mistake is enabling Egress default deny without allowing DNS (port 53).",
    },
    {
      keyPointsUk: ["Default deny + явний allow за podSelector/namespaceSelector зменшує lateral movement","Вимагає CNI із підтримкою NetworkPolicy (Calico/Cilium)","Типова помилка: заблокувати DNS-трафік до CoreDNS при додаванні Egress-політики"],
      keyPointsEn: ["Combine default-deny NetworkPolicies with narrow explicit ingress/egress rules","Requires a NetworkPolicy-capable CNI (Calico, Cilium)","Common mistake: blocking UDP/TCP 53 DNS when applying an Egress default-deny policy"],
      code: "spec:\n  podSelector: { matchLabels: { app: api } }\n  policyTypes: [Ingress]\n  ingress:\n    - from: [{ podSelector: { matchLabels: { app: ingress } } }]",
      language: "yaml",
    },
  ),

  "do-edge-sa": concept(
    "dev-concept-do-edge-sa",
    "Окремий ServiceAccount та automountServiceAccountToken: false",
    "Dedicated ServiceAccount and disabling unused token mounts",
    {
      uk: "Кожному застосунку варто призначити власний ServiceAccount замість спільного default. Якщо API взагалі не звертається до Kubernetes API, вимкніть монтування токена через automountServiceAccountToken: false — так у контейнері не буде зайвого JWT, який може використати зловмисник. Типова помилка — запускати всі сервіси під default ServiceAccount з автоматично примонтованим токеном.",
      en: "Assign each workload a dedicated ServiceAccount rather than sharing default. If the app never calls the Kubernetes API, set automountServiceAccountToken: false so no unnecessary API token is mounted inside the Pod. A common mistake is leaving every workload on the default ServiceAccount with mounted tokens.",
    },
    {
      keyPointsUk: ["Окремий ServiceAccount ізолює ідентичність і RBAC сервісу","automountServiceAccountToken: false прибирає непотрібний токен із контейнера","Типова помилка: видавати права default ServiceAccount у namespace"],
      keyPointsEn: ["Give each workload a dedicated ServiceAccount","Set automountServiceAccountToken: false when the app does not call the K8s API","Common mistake: granting RBAC permissions to the shared default ServiceAccount"],
      code: "apiVersion: v1\nkind: ServiceAccount\nmetadata: { name: forge-api }\nautomountServiceAccountToken: false",
      language: "yaml",
    },
  ),

  "do-edge-tls": concept(
    "dev-concept-do-edge-tls",
    "Автоматичний TLS у Kubernetes через cert-manager",
    "Automated TLS in Kubernetes with cert-manager",
    {
      uk: "cert-manager автоматично випускає та поновлює TLS-сертифікати (Let's Encrypt через ACME HTTP-01 або DNS-01) і зберігає їх у Kubernetes Secret, який підключає Ingress. Якщо виникли проблеми з лімітами (rate limits) під час тестування, спершу перевіряйте конфіг на staging-issuer, а не на production. Типова помилка — забути налаштувати моніторинг закінчення сертифіката або вичерпати rate limit Let's Encrypt через зламаний HTTP-01.",
      en: "cert-manager automates TLS certificate issuance and renewal (via ACME HTTP-01 or DNS-01) and stores the cert in a Secret referenced by Ingress. Test new setups against a staging Issuer first to avoid Let's Encrypt production rate limits. A common mistake is ignoring failed renewals until the cert expires.",
    },
    {
      keyPointsUk: ["cert-manager + ClusterIssuer автоматизують випуск і поновлення TLS","Для перевірки налаштувань спочатку використовуйте staging Issuer","Типова помилка: не ставити алерт на наближення дати закінчення сертифіката"],
      keyPointsEn: ["cert-manager automates issuance and renewal into Ingress TLS Secrets","Validate ACME challenges on a staging Issuer before switching to prod","Common mistake: omitting expiry alerts so a failed renewal causes a silent outage"],
      code: "metadata:\n  annotations:\n    cert-manager.io/cluster-issuer: letsencrypt-prod",
      language: "yaml",
    },
  ),

  "do-edge-quota": concept(
    "dev-concept-do-edge-quota",
    "ResourceQuota та LimitRange у namespace",
    "ResourceQuota and LimitRange in namespaces",
    {
      uk: "ResourceQuota обмежує сумарне споживання CPU, RAM і кількість об'єктів у namespace, щоб dev або staging не з'їли ресурси всього кластера. Якщо в namespace діє ResourceQuota на CPU/RAM, Kubernetes відхилить створення Pod без явно заданих requests/limits (якщо не налаштовано LimitRange із дефолтами). Типова помилка — увімкнути ResourceQuota без перевірки, що всі Deployment мають requests і limits.",
      en: "ResourceQuota caps total CPU, memory, and object counts per namespace so one environment cannot starve others. Once a CPU/memory quota is active, Kubernetes rejects any Pod missing explicit requests/limits unless a LimitRange supplies defaults. A common mistake is adding a ResourceQuota without ensuring Pods declare resources.",
    },
    {
      keyPointsUk: ["ResourceQuota задає стелю ресурсів на рівні namespace","LimitRange підставляє дефолтні requests/limits, якщо вони не вказані в Pod","Типова помилка: застосувати ResourceQuota і зламати деплой подів без поля resources"],
      keyPointsEn: ["ResourceQuota caps aggregate namespace CPU, memory, and object counts","Pods without requests/limits are rejected under a quota unless LimitRange provides defaults","Common mistake: enabling ResourceQuota before auditing Pod resource specs"],
      code: "apiVersion: v1\nkind: ResourceQuota\nspec:\n  hard: { requests.cpu: \"4\", requests.memory: 4Gi, pods: \"20\" }",
      language: "yaml",
    },
  ),

  "do-del-env": concept(
    "dev-concept-do-del-env",
    "Три середовища (dev/stage/prod) — один незмінний артефакт",
    "Three environments, one immutable artifact",
    {
      uk: "Принцип build once, deploy many означає, що dev, staging і prod запускають ОДИН І ТОЙ САМИЙ зібраний образ; між середовищами відрізняються лише оверлеї конфігурації (репліки, ресурси, домени, підключення до БД). Типова помилка — перезбирати образ окремо для prod після тестування на staging, ризикуючи підтягнути інші версії залежностей.",
      en: "Build once, deploy many: dev, staging, and prod all run the exact same built image while differing only in environment overlays (replicas, hostnames, resource bounds, secret references). A common mistake is rebuilding a new image for prod after testing on staging.",
    },
    {
      keyPointsUk: ["Образ збирається один раз і просувається по середовищах без перезбірки","Між dev/stage/prod відрізняються лише конфіг-оверлеї (Kustomize / Helm values)","Типова помилка: мати різний код або залежності між staging і prod"],
      keyPointsEn: ["Build once and promote the exact same image across dev, staging, and prod","Only environment overlays (replicas, ingress hosts, configs) differ","Common mistake: rebuilding images per environment and introducing dependency drift"],
      code: "# overlays/dev, overlays/staging, overlays/prod -> same image digest",
      language: "text",
    },
  ),

  "do-del-digest": concept(
    "dev-concept-do-del-digest",
    "Просування за sha256 digest замість мутабельних тегів",
    "Promoting immutable sha256 digests instead of mutable tags",
    {
      uk: "Теги на кшталт :latest або :main мутабельні — завтра під тим самим тегом може опинитися інший образ. Посилання з дайджестом (image@sha256:...) криптографічно фіксує точний вміст шарів, тому просування між staging і prod через digest гарантує, що в прод їде рівно те, що перевірено. Типова помилка — деплоїти :latest у Kubernetes із imagePullPolicy: Always і отримувати різні версії на різних вузлах.",
      en: "Tags like :latest or :main are mutable and can silently point to different bytes later. Pinning by digest (image@sha256:...) cryptographically locks the exact image layers promoted from staging to prod. A common mistake is deploying :latest so different nodes pull mismatched versions.",
    },
    {
      keyPointsUk: ["image@sha256:... незмінно фіксує точні байти образу","Просування = оновлення digest у Git-маніфесті наступного середовища","Типова помилка: використовувати :latest або :stable у прод-маніфестах"],
      keyPointsEn: ["image@sha256:... pins exact immutable image contents","Promote across environments by updating the pinned digest in Git","Common mistake: deploying mutable tags like :latest into production"],
      code: "image: ghcr.io/org/forge-status@sha256:8f9c2a1b...",
      language: "yaml",
    },
  ),

  "do-del-app": concept(
    "dev-concept-do-del-app",
    "Argo CD Application: зв'язок Git-репозиторію і живого кластера",
    "Argo CD Application: linking Git desired state to the cluster",
    {
      uk: "Ресурс Argo CD Application поєднує джерело (source: repoURL, targetRevision, path у Git) і призначення (destination: кластер і namespace). Argo CD постійно порівнює бажаний стан із Git із фактичним станом у кластері та показує статус Synced/OutOfSync і Healthy/Degraded. Типова помилка — вказувати targetRevision: HEAD на гілці без захисту або плутати статус Synced (маніфести застосовані) із Healthy (поди реально працюють).",
      en: "An Argo CD Application links a Git source (repoURL, targetRevision, path) to a cluster destination (server, namespace). Argo CD continuously diffs live state against Git and reports Synced/OutOfSync and Healthy/Degraded. A common mistake is confusing Synced (applied) with Healthy (Pods actually ready).",
    },
    {
      keyPointsUk: ["Application зв'язує source (Git repo + path + revision) із destination (cluster + ns)","Synced != Healthy: перевіряйте обидва статуси після релізу","Типова помилка: деплоїти прод без перегляду diff в Argo CD"],
      keyPointsEn: ["Application maps a Git source path/revision to a target cluster and namespace","Synced means manifests applied; Healthy means workloads are actually running","Common mistake: stopping verification once Synced without checking Healthy"],
      code: "source:\n  repoURL: https://github.com/org/gitops.git\n  targetRevision: main\n  path: overlays/prod",
      language: "yaml",
    },
  ),

  "do-del-drift": concept(
    "dev-concept-do-del-drift",
    "Дрейф конфігурації (drift), self-heal та prune",
    "Configuration drift, self-heal, and prune",
    {
      uk: "Коли хтось змінює replicas руками в кластері, виникає drift між живим кластером і Git. З увімкненим selfHeal: true Argo CD автоматично повертає кластер до стану з Git. Опція prune: true автоматично видаляє ресурси, прибрані з Git — використовуйте її обережно, щоб випадкове видалення файлу не стерло важливий ресурс. Типова помилка — «тимчасово» підкручувати replicas через kubectl scale при активному selfHeal.",
      en: "Manual cluster edits create drift between live state and Git. With selfHeal: true, Argo CD automatically reverts manual changes back to Git. prune: true deletes live resources removed from Git—handle carefully so accidental file removals don't wipe stateful objects. A common mistake is running kubectl scale while selfHeal is enabled.",
    },
    {
      keyPointsUk: ["selfHeal: true автоматично відкочує ручні правки назад до Git","prune: true видаляє в кластері об'єкти, які зникли з Git","Типова помилка: робити ручні хотфікси в кластері замість PR у GitOps-репозиторій"],
      keyPointsEn: ["selfHeal: true reverts manual live edits back to Git automatically","prune: true removes live resources deleted from Git","Common mistake: scaling manually with kubectl while selfHeal is active"],
      code: "syncPolicy:\n  automated: { selfHeal: true, prune: true }",
      language: "yaml",
    },
  ),

  "do-del-undo": concept(
    "dev-concept-do-del-undo",
    "Відкат у GitOps: чому git revert переважає ручний rollback",
    "GitOps rollback: why git revert beats live rollback",
    {
      uk: "Якщо відкотити живий кластер командою в UI/CLI без зміни Git, при увімкненому auto-sync / self-heal Argo CD просто знову накотить зламану версію з Git! Справжній GitOps-відкат — це git revert комміту в репозиторії конфігів: він зберігає аудит, працює з self-heal і закріплює повернення до робочого digest. Типова помилка — натискати Rollback в інтерфейсі при активному auto-sync.",
      en: "Rolling back live cluster state without updating Git causes auto-sync/self-heal to immediately re-apply the broken commit! A true GitOps rollback is a git revert in the config repo, preserving audit history and keeping self-heal aligned. A common mistake is clicking UI rollback while auto-sync is enabled.",
    },
    {
      keyPointsUk: ["git revert у GitOps-репо — єдиний стійкий відкат при auto-sync/self-heal","Зберігається повна історія, хто і коли відкотив реліз","Типова помилка: робити kubectl rollout undo поверх Argo CD"],
      keyPointsEn: ["git revert in the GitOps repo is the durable rollback under auto-sync/self-heal","Preserves full audit trail of the rollback","Common mistake: running kubectl rollout undo when Argo CD controls the Deployment"],
      code: "git revert HEAD\ngit push origin main   # Argo CD reconciles prod back to previous digest",
      language: "bash",
    },
  ),

  "do-del-gate": concept(
    "dev-concept-do-del-gate",
    "Ручне погодження prod (human gate) після зеленого CI",
    "Human approval gate for production after green CI",
    {
      uk: "Зелений CI підтверджує, що тести й сканування пройшли, але сам по собі ще не враховує контекст бізнесу (пікове навантаження, вікно змін, активний інцидент, залежна міграція БД). Тому для prod часто ставлять human gate — рев'ю PR у GitOps або ручний sync в Argo CD. Типова помилка — плутати «автоматизований деплой» із «безконтрольним деплоєм без перевірки контексту».",
      en: "A green CI workflow proves tests and scans passed, but it does not know business context (peak traffic, active incidents, freeze windows, pending DB migrations). A human approval gate (GitOps PR review or manual prod sync) adds that judgment. A common mistake is assuming green tests alone authorize an immediate prod cutover.",
    },
    {
      keyPointsUk: ["Зелений CI перевіряє технічну якість, а людина оцінює операційний контекст","Для staging підходить auto-sync; для prod часто потрібен ручний PR/sync","Типова помилка: деплоїти прод під час активного інциденту чи пікового навантаження"],
      keyPointsEn: ["Green CI validates technical checks; a human gate checks operational context","Auto-sync staging, but gate prod syncs on review or manual approval when appropriate","Common mistake: equating green CI with automatic permission to touch prod during an incident"],
      code: "# Dev/Staging: automated sync\n# Production:  PR approval + manual `argocd app sync forge-prod`",
      language: "text",
    },
  ),

  "do-data-place": concept(
    "dev-concept-do-data-place",
    "Де живе PostgreSQL: stateless API проти stateful БД",
    "Where Postgres lives: stateless API vs. stateful database",
    {
      uk: "API-поди — stateless, тому HPA може вільно масштабувати їх від 2 до 8 реплік. Натомість PostgreSQL — stateful-сховище, яке потребує постійних дисків, коректної реплікації та бекапів (керований RDS/Cloud SQL або спеціалізований Kubernetes Operator, а НЕ звичайний Deployment із HPA). Типова помилка — запускати Postgres у звичайному Deployment і масштабувати його репліки, пошкоджуючи файли даних.",
      en: "API Pods are stateless, so HPA freely scales them across replicas. PostgreSQL is stateful—it requires persistent storage, managed replication, and backups (managed RDS/Cloud SQL or a dedicated Postgres operator, never a plain Deployment scaled by HPA). A common mistake is scaling a stateful DB Deployment with HPA.",
    },
    {
      keyPointsUk: ["HPA масштабує stateless API-поди, а не реляційну БД","Для Postgres обирайте managed-сервіс (RDS) або перевірений StatefulSet/Operator","Типова помилка: запускати Postgres без PersistentVolume або з 2 репліками на один диск"],
      keyPointsEn: ["HPA scales stateless API Pods, not relational database instances","Run Postgres on managed services or a dedicated operator with persistent storage","Common mistake: putting Postgres in a plain Deployment with ephemeral storage"],
      code: "# Stateless API -> Deployment + HPA\n# Stateful DB   -> Managed Postgres (RDS) or CloudNativePG Operator",
      language: "text",
    },
  ),

  "do-data-migrate": concept(
    "dev-concept-do-data-migrate",
    "Безпростійні міграції БД: патерн Expand → Contract",
    "Zero-downtime DB migrations: Expand → Contract",
    {
      uk: "Під час rolling update старі й нові поди API працюють одночасно. Тому схему змінюють за патерном Expand → Contract: спершу додають нову колонку/таблицю без видалення старої (expand) і заповнюють дані (backfill); перемикають код на нову колонку; і лише коли старі поди повністю зникли — видаляють стару колонку (contract). Типова помилка — видалити або перейменувати колонку в одному релізі зі зміною коду, поклавши всі старі поди.",
      en: "During a rolling update, old and new API Pods run side by side. Use Expand → Contract: first add the new column without dropping the old one (expand) and backfill, deploy code using the new column, and drop the old column only after old Pods are gone (contract). A common mistake is dropping or renaming a column in the same deploy as code changes.",
    },
    {
      keyPointsUk: ["Expand: додати нове, зберігаючи сумісність зі старими подами","Contract: видалити старе лише після повного виведення старої версії API","Типова помилка: запускати ALTER TABLE DROP COLUMN до викатки нового коду"],
      keyPointsEn: ["Expand adds backward-compatible schema changes while old Pods still run","Contract drops legacy columns only after old API replicas are fully retired","Common mistake: renaming/dropping columns in the same release as app code"],
      code: "-- Step 1 (Expand):   ALTER TABLE items ADD COLUMN summary_v2 TEXT;\n-- Step 2 (Deploy):   App writes both, reads new\n-- Step 3 (Contract): ALTER TABLE items DROP COLUMN summary;",
      language: "sql",
    },
  ),

  "do-data-backup": concept(
    "dev-concept-do-data-backup",
    "Snapshot, Point-in-Time Recovery (PITR) та перевірка копії",
    "Snapshots, Point-in-Time Recovery (PITR), and backup validation",
    {
      uk: "Щоденний snapshot повертає стан лише на момент знімка (наприклад, 03:00), тоді як PITR (архів WAL-журналів + базовий бекап) дозволяє відкотитися за хвилину ДО помилкового DELETE (наприклад, на 09:39 UTC перед DELETE о 09:40). Кожен бекап треба періодично перевіряти тестовим відновленням в окреме середовище. Типова помилка — робити лише нічні дампи і втрачати цілий робочий день транзакцій.",
      en: "A daily snapshot restores only to the snapshot time, whereas PITR (base backup + archived WAL) recovers to the exact minute before an accidental DELETE (e.g., 09:39 UTC before a 09:40 DELETE). Validate backups via isolated restore drills. A common mistake is relying solely on nightly dumps when low RPO is required.",
    },
    {
      keyPointsUk: ["PITR (base backup + WAL) відновлює БД на точний момент часу до аварії","Тестуйте відновлення в окремій ізольованій базі, а не на проді","Типова помилка: не перевіряти безперервність архівування WAL"],
      keyPointsEn: ["PITR combines base backups with WAL archives to recover just before a bad DELETE","Validate backups with periodic isolated restore drills","Common mistake: assuming backups work without ever running a test restore"],
      code: "# Accidental DELETE at 09:40 UTC -> PITR target_time = '2027-01-10 09:39:00 UTC'",
      language: "text",
    },
  ),

  "do-data-pool": concept(
    "dev-concept-do-data-pool",
    "HPA, ліміт з'єднань PostgreSQL та PgBouncer",
    "HPA scaling, Postgres connection limits, and PgBouncer",
    {
      uk: "Кожен Pod API тримає власний пул з'єднань до БД: якщо HPA підніме 8 подів по 25 з'єднань (8 × 25 = 200), це легко вичерпає max_connections у Postgres і спричинить помилки «too many clients». Рішення — пулер з'єднань PgBouncer (у режимі transaction pooling) між API і БД та узгоджені ліміти пулу. Типова помилка — піднімати maxReplicas в HPA, не перерахувавши maxReplicas × pool_size.",
      en: "Each API Pod holds a DB connection pool: if HPA scales to 8 Pods × 25 connections = 200, Postgres hits max_connections and rejects clients. Place PgBouncer (transaction pooling) in front of Postgres and budget maxReplicas × pool_size. A common mistake is raising HPA maxReplicas without checking Postgres connection limits.",
    },
    {
      keyPointsUk: ["Загальна кількість з'єднань = maxReplicas × розмір пулу одного Pod","PgBouncer мультиплексує сотні клієнтських з'єднань у компактний пул до Postgres","Типова помилка: просто підкрутити max_connections=2000 у Postgres замість пулера"],
      keyPointsEn: ["Total connections = maxReplicas × per-Pod pool size","PgBouncer multiplexes many Pod connections onto a smaller Postgres backend pool","Common mistake: raising HPA maxReplicas without budgeting database connection limits"],
      code: "# Budget check: 8 Pods * 20 conns = 160 -> route through PgBouncer (default_pool_size=30)",
      language: "text",
    },
  ),

  "do-data-rpo": concept(
    "dev-concept-do-data-rpo",
    "RPO та RTO у хвилинах: вимірювання на restore drill",
    "RPO and RTO in minutes: measuring during restore drills",
    {
      uk: "RPO (Recovery Point Objective) — максимально допустима втрата даних у часі (залежить від частоти бекапів/WAL). RTO (Recovery Time Objective) — максимально допустимий час відновлення сервісу від моменту збою до повернення в роботу. Реальний RTO дізнаються лише секундоміром під час регулярного restore drill. Типова помилка — писати «RTO = 15 хв» на папері, коли фактичне розгортання дампу триває 2 години.",
      en: "RPO (Recovery Point Objective) is the maximum tolerable data-loss window; RTO (Recovery Time Objective) is the maximum tolerable downtime until service returns. Real RTO is only known by timing an actual restore drill. A common mistake is promising an RTO on paper that has never been timed.",
    },
    {
      keyPointsUk: ["RPO = скільки даних (у хвилинах) допустимо втратити; RTO = як швидко треба піднятися","Реальні RPO/RTO підтверджуються лише хронометражем restore drill","Типова помилка: плутати RPO (дані) і RTO (час простою)"],
      keyPointsEn: ["RPO bounds acceptable data loss; RTO bounds acceptable recovery time","Measure actual RTO with timed restore drills","Common mistake: swapping RPO and RTO or never timing a full recovery"],
      code: "# Target: RPO <= 5 min (WAL archiving), RTO <= 30 min (verified by drill)",
      language: "text",
    },
  ),

  "do-data-dsn": concept(
    "dev-concept-do-data-dsn",
    "Передача DSN бази даних через External Secrets або SOPS",
    "Delivering database DSNs via External Secrets or SOPS",
    {
      uk: "Рядок підключення БД (DSN: postgres://user:pass@host/db) містить облікові дані, тому в Git потрапляє лише посилання (ExternalSecret) або зашифрований SOPS-файл (де шифруються значення, а ключі залишаються видимими для diff). Окремо уникайте логування повного DSN при старті застосунку. Типова помилка — друкувати DATABASE_URL у консоль при помилці підключення.",
      en: "A database DSN contains credentials, so Git should store only an ExternalSecret reference or a SOPS-encrypted file (encrypting values while keeping YAML keys readable in diffs). Never log the full DSN at startup or on connection errors. A common mistake is printing DATABASE_URL in error logs.",
    },
    {
      keyPointsUk: ["DSN керується через External Secrets або SOPS, ніколи plaintext у Git","При логуванні підключення маскуйте пароль у DSN","Типова помилка: зберігати .env із прод-DSN у локальному репозиторії без .gitignore"],
      keyPointsEn: ["Manage DSNs with External Secrets or SOPS—never plaintext in Git","Mask passwords whenever logging database host info","Common mistake: logging full DATABASE_URL strings on connection errors"],
      code: "# Safe log:  DATABASE_URL host: postgresql://app:***@db.internal:5432/prod",
      language: "text",
    },
  ),

  "do-alert-symptom": concept(
    "dev-concept-do-alert-symptom",
    "Алерти за симптомом користувача, а не за шумом",
    "Paging on user-visible symptoms, not noisy causes",
    {
      uk: "Будити чергового (page) варто лише тоді, коли страждає користувач або швидко згорає SLO (висока частка 5xx, непрацюючий /health, недоступність оплати). Високий CPU одного вузла без впливу на затримку й помилки — це сигнал для тікета/дашборду, а не нічний пейджер. Типова помилка — налаштувати десятки алертів на кожен сплеск CPU і довести команду до alert fatigue.",
      en: "Page on-call engineers only for user-visible symptoms or fast SLO burn (elevated 5xx, failed checkout, outage). High CPU on one node with healthy latency and zero errors belongs in a ticket or dashboard, not a 3 AM page. A common mistake is paging on raw CPU spikes and causing alert fatigue.",
    },
    {
      keyPointsUk: ["Пейджер = реальний або неминучий вплив на користувача","Причини (CPU, диск 75%) йдуть у тікети й дашборди для діагностики","Типова помилка: створювати гучні алерти без дії (alert fatigue)"],
      keyPointsEn: ["Page on user-impacting symptoms (5xx, latency, outage), not raw CPU spikes","Use cause metrics (CPU, memory) on dashboards to diagnose after paging","Common mistake: paging on noisy thresholds that require no immediate action"],
      code: "# Page:   5xx error rate > 2% for 5m\n# Ticket: Node CPU > 85% with normal p95 latency",
      language: "text",
    },
  ),

  "do-alert-burn": concept(
    "dev-concept-do-alert-burn",
    "Швидке й повільне спалення бюджету помилок (Multi-window burn rate)",
    "Fast and slow error-budget burn-rate alerts",
    {
      uk: "При SLO 99% за 30 днів бюджет помилок дорівнює 1%. Burn rate 1× означає, що за 30 днів ви витратите рівно 100% бюджету; burn rate 14.4× спалить 2% бюджету всього за 1 годину (терміновий пейджер!). Поєднання швидкого (1h/5m) і повільного (6h/30m) вікон виявляє і різкі аварії, і повільну деградацію без хибних спрацювань. Типова помилка — ставити поріг алерту рівно на 1% помилок за 5 хвилин і прокидатися від кожної дрібниці.",
      en: "With a 99% 30-day SLO, the error budget is 1%. A 1× burn rate consumes the whole budget in 30 days; a 14.4× burn rate burns 2% in just 1 hour (urgent page!). Pairing fast (1h/5m) and slow (6h/30m) burn windows catches both sharp outages and steady leaks with low noise. A common mistake is paging on tiny short-window spikes.",
    },
    {
      keyPointsUk: ["SLO 99% → error budget = 1%; burn rate = поточна частка помилок / (1 - SLO)","Швидке вікно ловить гострі збої; повільне ловить тихе витікання бюджету","Типова помилка: використовувати лише одне коротке вікно без підтвердження"],
      keyPointsEn: ["99% SLO = 1% error budget; burn rate = error_rate / (1 - SLO)","Combine fast and slow burn windows to catch both spikes and slow leaks","Common mistake: paging on single short-window blips that self-resolve"],
      code: "# Burn rate = current_error_ratio / 0.01\n# Fast page: burn_rate > 14.4 over 1h AND 5m",
      language: "text",
    },
  ),

  "do-alert-use": concept(
    "dev-concept-do-alert-use",
    "Поєднання USE для вузла та RED для API під час діагностики",
    "Combining Node USE and API RED during diagnosis",
    {
      uk: "Золоті сигнали розкладаються на два рівні: коли алерт спрацював за RED-симптомом API (зросли Errors чи Duration), одразу перевіряйте USE-метрики вузлів і БД (Utilization, Saturation, Errors диска, CPU, мережі), щоб відрізнити баг коду від вичерпання інфраструктури. Типова помилка — шукати причину 5xx лише в коді API, не глянувши на насичення диска чи CPU вузла.",
      en: "Pair both frameworks during triage: when an API RED alert fires (Rate, Errors, Duration), immediately check Node/DB USE metrics (Utilization, Saturation, Errors) to separate application bugs from infrastructure exhaustion. A common mistake is debugging app code for an hour while the node disk is saturated.",
    },
    {
      keyPointsUk: ["RED (API): Rate, Errors, Duration — показує, що бачить клієнт","USE (вузол/БД): Utilization, Saturation, Errors — показує, чи не захлинулося залізо","Типова помилка: дивитися лише на один рівень і пропускати першопричину"],
      keyPointsEn: ["RED tracks API requests; USE tracks node and database resources","Correlate RED symptoms with USE saturation to isolate root cause fast","Common mistake: investigating only one layer while ignoring the other"],
      code: "# Symptom (RED): API p99 latency 4s -> Check (USE): Postgres disk iowait 90%",
      language: "text",
    },
  ),

  "do-alert-labels": concept(
    "dev-concept-do-alert-labels",
    "Стратегія лейблів у Loki: service, env та trace_id у тілі",
    "Loki label strategy: low-cardinality labels, trace_id in body",
    {
      uk: "У Loki лейблами мають бути лише поля з малою кількістю значень (service, env, namespace). Висококардинальні поля на кшталт trace_id, request_id або user_id зберігають у JSON-тілі логу й фільтрують оператором | json | trace_id=\"...\". Типова помилка — виносити trace_id чи pod IP у Loki labels, що створює мільйони потоків і «кладе» індекс Loki.",
      en: "Keep Loki labels strictly low-cardinality (service, env, namespace). Put high-cardinality values like trace_id, request_id, or user_id inside the JSON log body and filter with | json | trace_id=\"...\". A common mistake is promoting trace_id to a Loki label, creating millions of streams.",
    },
    {
      keyPointsUk: ["Лейбли Loki = низька кардинальність (service, env, cluster)","trace_id і user_id лишайте в JSON-рядку та шукайте через | json","Типова помилка: робити request_id лейблом і перевантажувати Loki"],
      keyPointsEn: ["Use low-cardinality labels (service, env) in Loki","Keep trace_id and user_id in structured JSON fields queried via | json","Common mistake: turning trace_id into a label and exploding Loki stream count"],
      code: "{service=\"forge-status\", env=\"prod\"} | json | trace_id=\"4bf92f3577b3\"",
      language: "logql",
    },
  ),

  "do-alert-trace": concept(
    "dev-concept-do-alert-trace",
    "Читання трейсу: від повільного API-спану до БД і прогалин",
    "Reading a trace: from slow API span to DB and missing spans",
    {
      uk: "У водоспаді трейсу (waterfall) порівнюйте тривалість батьківського HTTP-спану з дочірніми спанами (БД, зовнішній HTTP). Якщо між двома дочірніми спанами є велика «порожнина» (missing span / uninstrumented gap), час витрачено в неінструментованому коді, черзі пулу або GC. Типова помилка — оптимізувати швидкий SQL-запит, не помітивши, що 90% часу пішло в очікування пулу чи зовнішній виклик.",
      en: "In a trace waterfall, compare the parent HTTP span duration against child spans (DB, outbound HTTP). A large uninstrumented gap between child spans reveals time spent in uninstrumented code, pool queueing, or GC. A common mistake is tuning a 5 ms SQL query while 900 ms sits in an uninstrumented gap.",
    },
    {
      keyPointsUk: ["Порівнюйте тривалість батьківського спану із сумою дочірніх","Порожнина (missing span) вказує на неінструментований код або очікування пулу/блокування","Типова помилка: не інструментувати клієнти БД та зовнішніх API"],
      keyPointsEn: ["Compare parent span duration against child DB/HTTP spans","Uninstrumented gaps highlight pool waits, locks, or missing instrumentation","Common mistake: guessing bottlenecks instead of reading the trace waterfall"],
      code: "# Trace 1200ms: HTTP handler (1200ms) -> [gap 950ms: pool wait] -> SQL (250ms)",
      language: "text",
    },
  ),

  "do-alert-book": concept(
    "dev-concept-do-alert-book",
    "Алерт із посиланням на Runbook і першою дією",
    "Actionable alerts linked to a Runbook",
    {
      uk: "Кожен алерт, що будить чергового, має містити в анотаціях summary (що зламалося для користувача), dashboard_url та runbook_url із конкретною першою дією (команди діагностики, критерій відкату, ескалація). Типова помилка — відправляти алерт із текстом «HighErrorRate» без жодного посилання на дашборд чи runbook.",
      en: "Every paging alert should carry annotations for summary (user impact), dashboard_url, and runbook_url with concrete first diagnostic steps and rollback criteria. A common mistake is firing bare alerts like \"HighErrorRate\" with no runbook link or next action.",
    },
    {
      keyPointsUk: ["Обов'язкові поля алерту: impact summary + dashboard_url + runbook_url","Runbook починається з перевірки й швидкого шляху до мітигації (відкат/ізоляція)","Типова помилка: посилати в runbook застарілі команди, які давно не працюють"],
      keyPointsEn: ["Include user-impact summary, dashboard_url, and runbook_url in every paging alert","Runbooks state immediate triage checks and mitigation/rollback steps","Common mistake: paging on-call with no runbook link or next action"],
      code: "annotations:\n  summary: \"forge-status 5xx > 2%\"\n  runbook_url: \"https://runbooks.internal/forge-status/high-5xx\"",
      language: "yaml",
    },
  ),

  "do-drill-cert": concept(
    "dev-concept-do-drill-cert",
    "Інцидент-дрил: прострочений TLS-сертифікат після збою renewal",
    "Incident drill: expired TLS cert after failed renewal",
    {
      uk: "Коли поновлення cert-manager зривається (наприклад, через зламаний HTTP-01 challenge або DNS), сертифікат прострочується й клієнти отримують помилки TLS. Діагностика: перевірити Certificate / Order / Challenge через kubectl describe, усунути причину валідації, дочекатися нового Secret і перевірити через openssl/curl. Типова помилка — видаляти весь Ingress замість діагностики Challenge у cert-manager.",
      en: "When cert-manager renewal fails (broken HTTP-01 ingress rule or DNS), certificates expire and clients fail TLS handshakes. Triage by inspecting Certificate, Order, and Challenge events with kubectl describe, fixing the challenge path, and confirming the renewed cert via curl/openssl. A common mistake is deleting the Ingress instead of fixing the failing ACME Challenge.",
    },
    {
      keyPointsUk: ["Перевіряйте ланцюжок: Certificate → CertificateRequest → Order → Challenge","Після виправлення підтвердьте новий термін дії сертифіката ззовні","Типова помилка: не мати алерту за 14–30 днів до закінчення сертифіката"],
      keyPointsEn: ["Inspect Certificate → Order → Challenge events via kubectl describe","Verify the newly issued certificate externally after fixing the challenge","Common mistake: lacking a 14–30 day pre-expiry alert"],
      code: "kubectl describe certificate,challenge -n prod",
      language: "bash",
    },
  ),

  "do-drill-digest": concept(
    "dev-concept-do-drill-digest",
    "Інцидент-дрил: незакріплений тег образу та несподіваний збій",
    "Incident drill: moved mutable tag without pinned digest",
    {
      uk: "Якщо маніфест використовує мутабельний тег (:prod або :latest) без sha256 digest, перезапуск Pod або масштабування HPA може підтягнути новіший зламаний образ, навіть якщо ніхто не деплоїв! Мітигація: закріпити останній відомий робочий digest через git revert/PR у GitOps і заборонити мутабельні теги політикою. Типова помилка — шукати зміни в коді кластера, коли змінився образ під тим самим тегом у реєстрі.",
      en: "When manifests reference a mutable tag without a sha256 digest, an HPA scale-out or Pod restart can pull a broken newer image with no deployment commit. Mitigate by pinning the last known-good digest via GitOps and enforcing digest pinning going forward. A common mistake is assuming the same tag always means the same bytes.",
    },
    {
      keyPointsUk: ["Мутабельний тег ламає відтворюваність при рестарті чи HPA scale-out","Швидка мітигація: закріпити перевірений @sha256:... у GitOps","Типова помилка: залишати imagePullPolicy: Always із тегом :latest у прод"],
      keyPointsEn: ["Mutable tags cause surprise regressions during Pod restarts or HPA scale-out","Mitigate by pinning the last known-good @sha256 digest in GitOps","Common mistake: assuming unchanged manifests mean unchanged container bytes when tags are unpinned"],
      code: "kubectl get pods -o jsonpath='{range .items[*]}{.status.containerStatuses[*].imageID}{\"\\n\"}{end}'",
      language: "bash",
    },
  ),

  "do-drill-disk": concept(
    "dev-concept-do-drill-disk",
    "Інцидент-дрил: DiskPressure на вузлі, логи та eviction подів",
    "Incident drill: node DiskPressure, logs, and Pod eviction",
    {
      uk: "Коли на вузлі Kubernetes закінчується місце (часто через неконтрольовані логи або старі образи), kubelet виставляє умову DiskPressure і починає витісняти (evict) поди. Дійте за runbook: звільніть місце (очищення логів/образів), перевірте зникнення DiskPressure, поверніть здорові репліки та налаштуйте ротацію логів/ліміти. Типова помилка — просто видаляти Evicted поди, не звільнивши диск на вузлі.",
      en: "When a Kubernetes node runs out of disk (often from runaway logs or unused images), kubelet flags DiskPressure and evicts Pods. Follow the runbook: free disk space safely, verify DiskPressure clears, confirm healthy replicas return, and fix log rotation/limits. A common mistake is deleting Evicted Pods without freeing disk space on the node.",
    },
    {
      keyPointsUk: ["DiskPressure на вузлі запускає автоматичний eviction подів","Спершу звільніть диск і усуньте джерело росту, потім перевіряйте відновлення подів","Типова помилка: не налаштувати ліміти логів контейнера після інциденту"],
      keyPointsEn: ["Node DiskPressure triggers kubelet Pod evictions","Free node storage and fix log retention before cleaning up Evicted Pods","Common mistake: deleting Evicted Pods while the node filesystem is still full"],
      code: "kubectl describe node <node> | grep -A3 DiskPressure\ndf -h /var/lib/containerd /var/log",
      language: "bash",
    },
  ),

  "do-drill-5xx": concept(
    "dev-concept-do-drill-5xx",
    "Інцидент-дрил: 5xx після rollout нового digest і запізнілий readiness",
    "Incident drill: post-rollout 5xx and late readiness",
    {
      uk: "Якщо після викатки нового digest (B) з'явилися 5xx, а попередня версія (A) сумісна зі схемою БД — найшвидша мітигація для користувачів це негайний відкат до A через git revert (а не довге налагодження в проді!). Уже після повернення зелених метрик розбирайте, чому readinessProbe пропустила нездоровий Pod. Типова помилка — 40 хвилин дебажити новий реліз на проді, поки користувачі отримують 500.",
      en: "When a newly rolled-out digest (B) spikes 5xx and previous version (A) is compatible, mitigate user impact immediately by reverting to A via git revert rather than debugging live in prod. Investigate why readinessProbe missed the fault once traffic is healthy. A common mistake is debugging forward in prod during an active outage.",
    },
    {
      keyPointsUk: ["Пріоритет №1: зупинити шкоду користувачам — відкат до сумісної версії A","Після мітигації: розібрати логи й підсилити readinessProbe / smoke-тест","Типова помилка: намагатися писати хотфікс наживо замість швидкого відкату"],
      keyPointsEn: ["Mitigate first: revert to the last compatible version A via git revert","Investigate logs and tighten readinessProbe after user errors stop","Common mistake: debugging forward in production while users see 5xx"],
      code: "git revert <bad-digest-commit> && git push origin main",
      language: "bash",
    },
  ),

  "do-drill-secret": concept(
    "dev-concept-do-drill-secret",
    "Інцидент-дрил: ротація секрету БД та застарілий env у подах",
    "Incident drill: rotated DB secret and stale Pod env",
    {
      uk: "Коли пароль БД ротовано в Vault/Secrets Manager і оновлено Kubernetes Secret, поди, які читали DSN через змінні середовища (env), ПРОДОВЖУЮТЬ тримати старий пароль у пам'яті до перезапуску! Мітигація: переконатися, що Secret синхронізовано, і виконати kubectl rollout restart deployment/api (без розкриття пароля в логах). Типова помилка — думати, що оновлення Secret миттєво змінює process.env вже запущеного процесу.",
      en: "After rotating a DB password in the secret store and updating the Kubernetes Secret, Pods reading DSN via env vars keep the stale password until restarted! Verify the synced Secret revision and run kubectl rollout restart deployment/api without printing secret values. A common mistake is expecting env vars in running processes to auto-reload.",
    },
    {
      keyPointsUk: ["Оновлення Kubernetes Secret НЕ змінює env у вже запущених контейнерах","Після синхронізації секрету потрібен rollout restart (або Reloader / dual-user rotation)","Типова помилка: друкувати значення секрету через kubectl get secret -o yaml у чат інциденту"],
      keyPointsEn: ["Updating a Kubernetes Secret does not update env vars in running Pods","Trigger a controlled rollout restart after syncing the new Secret","Common mistake: leaking rotated passwords into incident chat or terminal logs"],
      code: "kubectl rollout restart deployment/forge-status-api -n prod\nkubectl rollout status deployment/forge-status-api -n prod",
      language: "bash",
    },
  ),

  "do-drill-write": concept(
    "dev-concept-do-drill-write",
    "Беззвинувачувальний постмортем (Blameless Postmortem)",
    "Blameless incident report (Postmortem)",
    {
      uk: "Якісний постмортем фіксує факти без пошуку «винного»: коротке резюме впливу на користувачів, точну хронологію (UTC), першопричину (root cause), що спрацювало добре, і конкретні action items із власниками та термінами, щоб система не дозволила помилці повторитися. Типова помилка — закінчувати звіт пунктом «інженер має бути уважнішим» замість технічного запобіжника (тест, алерт, ліміт).",
      en: "A blameless postmortem documents facts without finger-pointing: user impact summary, exact UTC timeline, root cause, what went well, and concrete action items with owners so the system prevents recurrence. A common mistake is writing \"be more careful\" instead of adding an automated guardrail.",
    },
    {
      keyPointsUk: ["Структура: вплив → хронологія → першопричина → конкретні action items з власниками","Фокус на слабкостях системи, а не на звинуваченні людини","Типова помилка: писати постмортем без пріоритетних інженерних задач на виправлення"],
      keyPointsEn: ["Include user impact, UTC timeline, root cause, and owned action items","Focus on systemic guardrails rather than blaming individuals","Common mistake: closing an incident with \"be more careful\" instead of engineering fixes"],
      code: "# Postmortem: Impact | Timeline (UTC) | Root Cause | Action Items (Owner + Due)",
      language: "markdown",
    },
  ),

  "do-slo": concept(
    "dev-concept-do-slo",
    "SLO та бюджет помилок (Error Budget)",
    "SLO and the Error Budget",
    {
      uk: "Якщо SLO становить 99% успішних запитів за 30 днів, то бюджет помилок (Error Budget) дорівнює 1% — це частка допустимих невдач без порушення SLO. Доки бюджет є, команда може сміливо випускати нові фічі; коли бюджет вичерпано, фокус перемикається на надійність, тести й усунення техборгу. Типова помилка — гнатися за нереалістичними 100% доступності, що зупиняє розвиток продукту.",
      en: "For a 99% 30-day SLO, the Error Budget is the remaining 1% of eligible requests that may fail without breaching the SLO. Spend budget on feature velocity; when exhausted, pause risky launches and invest in reliability. A common mistake is targeting 100% availability, which freezes delivery at huge cost.",
    },
    {
      keyPointsUk: ["Error Budget = 100% − SLO (для 99% SLO бюджет становить 1%)","Бюджет помилок балансує швидкість релізів і стабільність сервісу","Типова помилка: ставити SLO 99.999% без відповідної архітектури й бюджету"],
      keyPointsEn: ["Error budget = 100% − SLO (1% for a 99% SLO)","Balances product launch velocity against reliability engineering","Common mistake: chasing 100% reliability instead of an explicit error budget"],
      code: "# 30-day SLO = 99.0% -> Error Budget = 1.0% of eligible requests",
      language: "text",
    },
  ),

  "do-incident": concept(
    "dev-concept-do-incident",
    "Керування інцидентом: мітигація, комунікація та розбір",
    "Incident command: mitigate first, communicate, then review",
    {
      uk: "Під час аварії пріоритет №1 — якнайшвидше зупинити шкоду для користувачів (відкат, перемикання трафіку, вимкнення фіча-флага) і регулярно повідомляти стейкхолдерам відомі факти, паралельно збираючи дані для подальшого розбору. Глибокий пошук root cause і постмортем роблять після стабілізації. Типова помилка — мовчати 2 години, поки йде розслідування, не оновлюючи статус-сторінку.",
      en: "During an outage, prioritize mitigating user harm (rollback, traffic shift, feature-flag off) and communicating known facts regularly while investigating. Deep root-cause analysis and postmortems follow stabilization. A common mistake is going silent for hours while debugging without updating stakeholders.",
    },
    {
      keyPointsUk: ["1) Мітигація впливу + чесна комунікація; 2) стабілізація; 3) blameless postmortem","Чіткі ролі (Incident Commander, Comms, Ops) знімають хаос","Типова помилка: затримувати відкат заради «ще 10 хвилин подивитися на баг у проді»"],
      keyPointsEn: ["Mitigate user harm and communicate known status first; deep-dive after recovery","Clear roles (Commander, Comms, Ops) prevent chaotic duplicate work","Common mistake: delaying rollback or leaving users with zero status updates"],
      code: "# Outage flow: Detect -> Mitigate & Communicate -> Verify green -> Postmortem",
      language: "text",
    },
  ),

  "do-dr": concept(
    "dev-concept-do-dr",
    "Аварійне відновлення (DR): RPO, RTO та вартість",
    "Disaster Recovery (DR): RPO, RTO, and cost tradeoffs",
    {
      uk: "Вибір стратегії DR (Backup & Restore, Pilot Light, Warm Standby, Multi-Region Active-Active) — це прямий компроміс між цільовими RPO (максимальна втрата даних у часі), RTO (максимальний час відновлення) та щомісячним рахунком за інфраструктуру. Типова помилка — будувати дорогий multi-region, коли бізнесу достатньо перевіреного backup+PITR із RTO 30 хвилин.",
      en: "Disaster Recovery architectures (Backup & Restore, Pilot Light, Warm Standby, Active-Active) trade infrastructure cost directly against target RPO (max data-loss window) and RTO (max recovery time). A common mistake is over-engineering expensive multi-region setups when tested PITR meets business RTO/RPO.",
    },
    {
      keyPointsUk: ["RPO = допустима втрата даних у часі; RTO = допустимий час відновлення","Нижчі RPO/RTO коштують суттєво дорожче в інфраструктурі та підтримці","Типова помилка: мати DR-план лише в презентації без жодного тренування"],
      keyPointsEn: ["RPO is max data-loss interval; RTO is max recovery time","Tighter RPO/RTO increases cloud cost and operational complexity","Common mistake: designing DR on paper without testing failover or restore"],
      code: "# Cost ↑ as RPO/RTO ↓: Backup/PITR < Pilot Light < Warm Standby < Active-Active",
      language: "text",
    },
  ),

  "do-path": concept(
    "dev-concept-do-path",
    "Цілісний шлях DevOps: від коду до алерта",
    "The complete DevOps path: from repo to alert",
    {
      uk: "Увесь життєвий цикл сервісу складається в єдиний ланцюг: Git і захист гілок → Terraform (хмарна інфраструктура) → CI (збірка, тести, скан, підпис, digest) → GitOps / Argo CD (доставка в Kubernetes) → Observability (Prometheus, Loki, OpenTelemetry) → алерти за SLO і runbooks. Типова помилка — оптимізувати один етап (наприклад, швидку збірку), лишаючи прогалину в безпеці чи моніторингу.",
      en: "Modern DevOps connects every layer into one chain: Git & branch protection → Terraform (cloud infrastructure) → CI (test, scan, sign, immutable digest) → GitOps / Argo CD (Kubernetes delivery) → Observability (Prometheus, Loki, OTel) → SLO alerts and runbooks. A common mistake is perfecting one stage while leaving observability or secrets unmanaged.",
    },
    {
      keyPointsUk: ["Terraform створює базову хмарну інфраструктуру; CI збирає й перевіряє артефакт","Argo CD доставляє digest у кластер; Observability + SLO-алерти замикають зворотний зв'язок","Типова помилка: розривати ланцюг ручними невідтворюваними кроками"],
      keyPointsEn: ["Terraform provisions infrastructure; CI builds, scans, and signs artifacts","Argo CD delivers pinned digests; Prometheus/Loki/OTel + SLO alerts close the loop","Common mistake: leaving manual undocumented gaps between CI, deploy, and observability"],
      code: "# Git -> Terraform -> CI (test/scan/sign) -> Argo CD -> K8s -> OTel/Prom/Loki -> SLO Alerts",
      language: "text",
    },
  ),

  "do-forgeboard-delivery-lab": concept(
    "dev-concept-do-forgeboard-delivery-lab",
    "Лаб: деплой, env-секрети та відновлення ForgeBoard",
    "Lab: ForgeBoard deployment, env secrets, and recovery",
    {
      uk: "Під час деплою ForgeBoard секрети й продакшн-конфіг передаються через середовище поза Git, щоб уникнути витоків і дозволити безпечну ротацію. Перед перемиканням трафіку перевіряйте міграції БД, /health ендпоінт та готовність плану відкату (бекап + попередній робочий артефакт). Типова помилка — коммітити прод-.env у репозиторій або запускати реліз без перевірки /health після старту.",
      en: "When deploying ForgeBoard, keep production secrets in environment config outside Git to prevent leaks and enable safe rotation. Verify DB migrations, /health readiness, and a rollback plan (backup + previous working artifact) before shifting traffic. A common mistake is committing production .env files or skipping post-deploy health verification.",
    },
    {
      keyPointsUk: ["Секрети середовища тримайте поза Git для захисту й швидкої ротації","Порядок релізу: бекап → міграції → запуск → перевірка /health → спостереження","Типова помилка: не перевіряти працездатність відновлення до продакшн-релізу"],
      keyPointsEn: ["Keep production secrets out of Git so they stay safe and rotatable","Release loop: backup → migrate → deploy → verify /health → monitor","Common mistake: skipping post-deploy /health checks or rollback prep"],
      code: "curl -fsS http://localhost:4000/health | jq .",
      language: "bash",
    },
  ),
};
