import { concept } from "../builders.js";
import type { Exercise } from "../types.js";

/**
 * Introductory concept cards for every regular lesson in `sysadmin`
 * that did not already start with a concept exercise.
 */
export const sysadminConceptCards: Record<string, Exercise> = {
  "sa-role": concept(
    "sys-concept-sa-role",
    "Зона відповідальності сисадміна та журнал змін",
    "What a sysadmin owns and change logging",
    {
      uk: "Головне завдання системного адміністратора — підтримувати доступність сервісів, доречні права доступу, задокументовані зміни та бекапи, які реально відновлюються. Вносьте й фіксуйте по одній зміні за раз, щоб точно знати причину збою. Типова помилка — змінити три налаштування одразу без записів і не змогти відкотити поломку.",
      en: "A small-office sysadmin keeps services available, access appropriate, changes documented, and backups restorable. Make and record one change at a time so you always know what caused a regression. A common mistake is tweaking three settings at once without notes, making rollback guesswork.",
    },
    {
      keyPointsUk: ["Доступність + мінімальні права + документація + перевірені бекапи","Одна зміна за раз із записом у журнал змін спрощує діагностику","Типова помилка: покладатися на пам'ять замість нотаток для себе через місяць"],
      keyPointsEn: ["Own availability, least-privilege access, change notes, and restorable backups","Change one thing at a time and record it so regressions are traceable","Common mistake: skipping notes and forgetting why a setting was changed a month later"],
      code: "# Change log entry\n2027-01-10 14:20 | router | Added DHCP reservation for printer -> verified ping",
      language: "text",
    },
  ),

  "sa-hardware": concept(
    "sys-concept-sa-hardware",
    "Залізо офісного ПК: диск, ОЗП, SSD/HDD та NIC",
    "Office PC hardware: disk, RAM, SSD/HDD, and NIC",
    {
      uk: "Пам'ять (RAM) тримає активні процеси, а диск зберігає файли; коли файлова система заповнена на 100%, записи зриваються і сервіси падають. SSD не має рухомих частин, але також виходить із ладу раптово — бекапи потрібні і для SSD, і для HDD. Мережевий адаптер (NIC) підключає ПК до дротової чи бездротової мережі. Типова помилка — вважати, що новий SSD не потребує резервного копіювання.",
      en: "RAM holds active state while disks store persistent files; when a filesystem fills up, writes fail and services stop. SSDs have no moving parts yet still fail suddenly—both SSDs and HDDs require backups. A network interface (NIC) connects the host to wired or wireless networks. A common mistake is assuming an SSD does not need backups.",
    },
    {
      keyPointsUk: ["Заповнений диск зупиняє запис логів, БД і сервісів","І SSD, і HDD можуть відмовити — резервні копії обов'язкові для обох","Типова помилка: плутати нестачу RAM із заповненим диском"],
      keyPointsEn: ["A full disk breaks writes and can halt running services","Both SSDs and HDDs fail; both require tested backups","Common mistake: trusting a new SSD without backups or confusing RAM with disk space"],
      code: "df -h          # disk usage per filesystem\nfree -h        # RAM and swap usage",
      language: "bash",
    },
  ),

  "sa-boot": concept(
    "sys-concept-sa-boot",
    "Шлях завантаження: живлення → UEFI → ядро → ОС → shell",
    "The boot path: power → UEFI → kernel → OS → shell",
    {
      uk: "Комп'ютер стартує послідовно: апаратне живлення й POST → прошивка UEFI → завантажувач → ядро ОС → ініціалізація сервісів (systemd) → простір користувача й оболонка (bash/PowerShell). Розуміння цих етапів допомагає швидко визначити, де саме застрягла машина. Типова помилка — шукати проблему в налаштуваннях Windows/Linux, коли збій стався ще на рівні UEFI чи диска завантаження.",
      en: "A machine boots in stages: power/POST → UEFI firmware → bootloader → OS kernel → service manager (systemd) → user-space shell (bash/PowerShell). Knowing the sequence narrows where a failure occurs. A common mistake is debugging OS configs when the boot never left UEFI or the disk order.",
    },
    {
      keyPointsUk: ["UEFI — прошивка, що запускається до операційної системи","Оболонка (bash) — програма простору користувача, яка читає команди","Типова помилка: плутати збій ядра/диска з помилкою користувацької сесії"],
      keyPointsEn: ["UEFI is firmware that initializes hardware before the OS starts","A shell like bash is a user-space command interpreter","Common mistake: troubleshooting user-space apps when boot fails at UEFI or disk"],
      code: "# Boot order: Power/POST -> UEFI -> Bootloader -> Kernel -> systemd -> Shell",
      language: "text",
    },
  ),

  "sa-sizes": concept(
    "sys-concept-sa-sizes",
    "Одиниці обсягу: байти, KiB/MiB/GiB та читання df",
    "Storage units: bytes, KiB/MiB/GiB, and reading df",
    {
      uk: "Один байт дорівнює 8 бітам. Двійкові префікси KiB, MiB, GiB рахують степенями 1024 (на відміну від десяткових KB/MB/GB по 1000). У виводі df -h завжди дивіться на стовпчик Use% і точку монтування: вільне місце на /mnt/backup не рятує переповнений корінь /. Типова помилка — плутати біти (Mbps у провайдера) з байтами (MB/s при завантаженні).",
      en: "One byte equals 8 bits. Binary prefixes KiB, MiB, and GiB scale by 1024 (unlike decimal KB/MB/GB by 1000). When reading df -h, check Use% per mount point: free space on /mnt/backup does not relieve a full / filesystem. A common mistake is confusing bits (Mbps) with bytes (MB/s).",
    },
    {
      keyPointsUk: ["1 байт = 8 біт; KiB / MiB / GiB кратні 1024","У df -h перевіряйте заповненість кожної точки монтування окремо","Типова помилка: очікувати 100 MB/s на каналі 100 Mbps (реально ~12.5 MB/s)"],
      keyPointsEn: ["1 byte = 8 bits; KiB/MiB/GiB scale by 1024","Inspect df -h per mount point—free space on one disk doesn't help another","Common mistake: confusing Mbps (megabits) with MB/s (megabytes)"],
      code: "df -h\n# /dev/sda2  50G  48G  2.0G  96% /\n# /dev/sdb1 500G 120G  380G  24% /mnt/backup",
      language: "bash",
    },
  ),

  "sa-lan": concept(
    "sys-concept-sa-lan",
    "LAN, модем, роутер, шлюз за замовчуванням і DNS",
    "LAN, modem, router, default gateway, and DNS",
    {
      uk: "Модем завершує лінію провайдера, а роутер маршрутизує трафік між локальною мережею (LAN) та інтернетом (часто це один пристрій). Приватні адреси на кшталт 192.168.1.20 працюють лише всередині LAN. Шлюз за замовчуванням (default gateway) — наступний вузол для всіх адрес поза локальною підмережею, а DNS перекладає імена сайтів в IP. Типова помилка — винити «інтернет», коли проблема лише в DNS.",
      en: "A modem terminates the ISP line while a router forwards packets between LAN and WAN (often combined in one box). Private IPs like 192.168.1.20 stay inside the LAN. The default gateway is the next hop for traffic outside the local subnet, and DNS resolves hostnames to IPs. A common mistake is blaming the entire internet when only DNS is broken.",
    },
    {
      keyPointsUk: ["Приватні діапазони: 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16","Default gateway пересилає пакети за межі локальної підмережі","Типова помилка: не перевіряти окремо шлюз, зовнішній IP (1.1.1.1) і DNS"],
      keyPointsEn: ["Private IPv4 ranges: 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16","The default gateway routes traffic destined outside the local subnet","Common mistake: skipping separate gateway, IP, and DNS checks when diagnosing outages"],
      code: "ip route show default\n# default via 192.168.1.1 dev eth0",
      language: "bash",
    },
  ),

  "sa-dhcp": concept(
    "sys-concept-sa-dhcp",
    "DHCP, резервування адрес та конфлікти IP",
    "DHCP, reservations, and IP conflicts",
    {
      uk: "DHCP автоматично видає клієнту IP-адресу, маску підмережі, шлюз і DNS-сервери. Для офісного принтера чи NAS найзручніше задати DHCP-резервування за MAC-адресою на роутері: адреса буде стабільною і керованою централізовано. Якщо двом машинам задати однаковий статичний IP, виникне конфлікт адрес і мережа «відвалюватиметься». Типова помилка — призначати статичний IP із середини DHCP-пулу без виключення.",
      en: "DHCP automatically hands clients an IP, subnet mask, gateway, and DNS servers. Give printers or a NAS a stable address via a DHCP reservation tied to their MAC on the router. Assigning the same static IP to two hosts causes an address conflict and flaky connectivity. A common mistake is setting a static IP inside the active DHCP pool range.",
    },
    {
      keyPointsUk: ["DHCP видає IP + маску + gateway + DNS","DHCP-резервування дає стабільний IP принтеру/NAS без ризику дублювання","Типова помилка: призначити статичний IP із діапазону, який роздає DHCP-сервер"],
      keyPointsEn: ["DHCP provides IP, subnet mask, default gateway, and DNS servers","Use DHCP reservations for printers and NAS devices","Common mistake: assigning a static IP inside the router's dynamic DHCP pool"],
      code: "# Reserve MAC aa:bb:cc:dd:ee:ff -> 192.168.1.50 on router DHCP table",
      language: "text",
    },
  ),

  "sa-wifi": concept(
    "sys-concept-sa-wifi",
    "Офісний Wi-Fi: 2.4 проти 5 ГГц, WPA2/WPA3 та гостьова мережа",
    "Office Wi-Fi: 2.4 vs. 5 GHz, WPA2/WPA3, and guest isolation",
    {
      uk: "Діапазон 2.4 ГГц краще проходить крізь стіни, але має менше неперекривних каналів (1, 6, 11) і нижчу швидкість, ніж 5 ГГц. Для офісної мережі використовуйте лише WPA2-AES або WPA3 (WEP і відкриті мережі небезпечні). Гостьовий Wi-Fi обов'язково ізолюють від офісної LAN, щоб гості не бачили файлових шар і принтерів. Типова помилка — давати відвідувачам пароль від основної робочої мережі.",
      en: "2.4 GHz penetrates walls better but has fewer non-overlapping channels (1, 6, 11) and lower throughput than 5 GHz. Secure office Wi-Fi with WPA2 or WPA3 (never WEP or open). Isolate guest Wi-Fi so visitors cannot reach office file shares or LAN printers. A common mistake is sharing the main corporate Wi-Fi password with guests.",
    },
    {
      keyPointsUk: ["2.4 ГГц — дальність крізь стіни; 5 ГГц — швидкість і менше завад","Шифрування: тільки WPA2/WPA3; гостьова мережа ізольована від LAN","Типова помилка: вмикати WEP/TKIP або не вмикати client/LAN isolation для гостей"],
      keyPointsEn: ["2.4 GHz reaches farther through walls; 5 GHz delivers higher speed and cleaner channels","Use WPA2 or WPA3 only; isolate guest Wi-Fi from office LAN resources","Common mistake: letting guest Wi-Fi reach internal NAS shares and printers"],
      code: "# Office SSID: WPA2/WPA3 -> LAN\n# Guest SSID:  WPA2      -> Internet only (LAN isolated)",
      language: "text",
    },
  ),

  "sa-nat": concept(
    "sys-concept-sa-nat",
    "NAT, проброс портів та ризики DMZ",
    "NAT, port forwarding, and DMZ risks",
    {
      uk: "NAT на роутері дозволяє багатьом пристроям із приватними адресами виходити в інтернет через одну публічну IP-адресу. Проброс порту (port forward) відкриває внутрішній сервіс в інтернет і додає поверхню атаки. DMZ на побутовому роутері перенаправляє весь небажаний вхідний трафік на один хост — ніколи не ставте туди робочий ПК. Типова помилка — відкривати RDP/SMB у світ пробросом порту замість VPN.",
      en: "NAT lets many private LAN addresses share a single public IPv4 address. Port forwarding exposes an internal service to the internet and expands attack surface. Consumer router DMZ forwards all unsolicited inbound traffic to one host—never place a workstation there. A common mistake is port-forwarding SMB or RDP to the internet instead of using a VPN.",
    },
    {
      keyPointsUk: ["NAT транслює приватні адреси LAN у публічну адресу роутера","Port forward відкриває внутрішній порт у світ — відкривайте лише необхідне","Типова помилка: вмикати DMZ для робочого ПК «щоб запрацювало»"],
      keyPointsEn: ["NAT maps many private LAN hosts behind one public IP","Port forwarding exposes internal ports directly to internet scanners","Common mistake: putting a workstation in router DMZ or exposing SMB/RDP directly"],
      code: "# Prefer VPN (WireGuard/Tailscale) over port-forwarding internal services",
      language: "text",
    },
  ),

  "sa-accounts": concept(
    "sys-concept-sa-accounts",
    "Окремі облікові записи, менеджери паролів та права адміна",
    "Individual accounts, password managers, and admin separation",
    {
      uk: "Один спільний пароль на весь офіс не дає змоги відкликати доступ звільненого працівника й робить аудит неможливим. Довга парольна фраза в менеджері паролів надійніша за короткий складний пароль на стікері. Адміністративний акаунт використовують лише для встановлення й адміністрування, а не для щоденної пошти й браузера. Типова помилка — працювати щодня під обліковим записом адміністратора.",
      en: "A shared office password prevents revoking one person's access and breaks accountability. A long passphrase stored in a password manager beats a short complex password on a sticky note. Reserve administrator accounts for installation and admin tasks—never everyday email or browsing. A common mistake is doing daily work logged in as an administrator.",
    },
    {
      keyPointsUk: ["Кожній людині — окремий акаунт, щоб доступ можна було миттєво відкликати","Довгі унікальні парольні фрази зберігайте в менеджері паролів","Типова помилка: використовувати адмін-акаунт для щоденної пошти й інтернету"],
      keyPointsEn: ["Give every user an individual account so access can be revoked cleanly","Store long unique passphrases in a password manager, not sticky notes","Common mistake: using an administrator account for everyday email and browsing"],
      code: "# Policy: Standard user for daily work + separate admin account + password manager",
      language: "text",
    },
  ),

  "sa-updates": concept(
    "sys-concept-sa-updates",
    "Вікно обслуговування, оновлення безпеки та план відкату",
    "Maintenance windows, security updates, and rollback plans",
    {
      uk: "Оновлення безпеки часто відкладають через страх простою, але це залишає відомі вразливості відкритими. Правильний підхід — регулярне узгоджене вікно обслуговування: попередити людей, перевірити план відкату (бекап/снапшот) і вносити по одній зміні за раз. Типова помилка — ставити велике оновлення сервера в розпал робочого дня без попереднього бекапу.",
      en: "Teams delay security patches out of fear of disruption, leaving known vulnerabilities open. Schedule a predictable maintenance window instead: notify users, confirm your rollback plan (backup/snapshot), and apply one change at a time. A common mistake is patching a live server mid-workday without a rollback path.",
    },
    {
      keyPointsUk: ["Заплановане вікно обслуговування замість нескінченного відкладання патчів","До оновлення: план відкату + сповіщення команди","Типова помилка: оновлювати кілька сервісів одночасно без перевірки після кожного"],
      keyPointsEn: ["Schedule maintenance windows instead of postponing security patches indefinitely","Before updating: verify rollback capability and notify stakeholders","Common mistake: stacking multiple major upgrades without a backup or rollback plan"],
      code: "# Pre-update: 1) Notify window  2) Snapshot/backup  3) Apply  4) Verify  5) Log",
      language: "text",
    },
  ),

  "sa-backup": concept(
    "sys-concept-sa-backup",
    "Правило бекапів 3-2-1 та тестове відновлення",
    "The 3-2-1 backup rule and restore drills",
    {
      uk: "Правило 3-2-1: три копії даних, на двох різних типах носіїв, одна копія поза офісом (off-site). Бекап, який жодного разу не відновлювали, — це лише припущення: справжня перевірка означає відновити файл у окрему порожню папку й звірити його вміст. Типова помилка — відновлювати тестовий файл поверх робочого оригіналу.",
      en: "The 3-2-1 rule means three copies of data, on two different media types, with at least one copy off-site. An untested backup is only a hope: a real backup test restores a file to a separate location and verifies its contents. A common mistake is restoring over the live file during a test.",
    },
    {
      keyPointsUk: ["3 копії, 2 типи носіїв, 1 копія off-site","Тест бекапу = відновлення в окрему папку + звірка контрольної суми/вмісту","Типова помилка: вважати «зелений статус завдання» доказом, що бекап читається"],
      keyPointsEn: ["3 copies, 2 media types, 1 copy off-site","Verify backups by restoring to a separate folder and comparing checksums","Common mistake: overwriting live data during a restore test"],
      code: "sha256sum /srv/data/report.pdf /tmp/restore-test/report.pdf",
      language: "bash",
    },
  ),

  "sa-runbook": concept(
    "sys-concept-sa-runbook",
    "Односторінковий runbook та ДБЖ (UPS)",
    "One-page runbook and UPS configuration",
    {
      uk: "Односторінковий runbook тримає найважливіше для аварії: контакти, де лежать бекапи, як відновлюватись і де шукати менеджер паролів — але самі паролі в runbook ніколи не записують. ДБЖ (UPS) під сервером або NAS має бути налаштований і перевірений так, щоб коректно завершувати роботу ОС до розряду батареї. Типова помилка — підключити UPS у розетку без USB-кабелю/агента коректного вимкнення.",
      en: "A one-page runbook lists emergency contacts, backup locations, restore steps, and where the password manager lives—never plaintext passwords themselves. A UPS under a server or NAS must be configured and tested to trigger a clean OS shutdown before the battery runs dry. A common mistake is plugging in a UPS without configuring automatic shutdown.",
    },
    {
      keyPointsUk: ["Runbook: контакти, бекапи, інструкція відновлення, посилання на менеджер паролів","Паролі в самому runbook не зберігають","Типова помилка: не тестувати коректне вимкнення сервера від UPS до реального блекауту"],
      keyPointsEn: ["Runbook covers contacts, backups, restore steps, and password-manager location","Never write plaintext passwords on the runbook page","Common mistake: deploying a UPS without testing clean automated OS shutdown"],
      code: "# UPS checklist: USB/NUT connected -> low-battery trigger -> clean shutdown verified",
      language: "text",
    },
  ),

  "sa-win-accounts": concept(
    "sys-concept-sa-win-accounts",
    "Облікові записи Windows та UAC",
    "Windows accounts and UAC",
    {
      uk: "UAC (User Account Control) запитує підтвердження або облікові дані адміністратора, коли програма потребує підвищених прав. Для щоденної роботи використовуйте стандартний акаунт, підвищуючи права лише за потреби. І локальний, і Microsoft-акаунт припустимі — головне задокументувати вибір і дотримуватись принципу найменших привілеїв. Типова помилка — вимикати UAC «щоб не заважав».",
      en: "Windows UAC prompts for consent or admin credentials whenever an action needs elevation. Use a standard account for daily work and elevate only for admin tasks. Both local and Microsoft accounts work—document the standard and keep daily users non-admin. A common mistake is disabling UAC for convenience.",
    },
    {
      keyPointsUk: ["UAC захищає від тихого підвищення привілеїв шкідливим ПЗ","Щоденна робота — стандартний акаунт; адмін — лише через підвищення","Типова помилка: давати всім офісним користувачам права локального адміністратора"],
      keyPointsEn: ["UAC gates administrative elevation with explicit consent or credentials","Run daily tasks under a standard user and elevate only when needed","Common mistake: disabling UAC or making every office user a local admin"],
      code: "# Windows: Standard user for daily work + separate admin credentials for UAC prompts",
      language: "text",
    },
  ),

  "sa-win-updates": concept(
    "sys-concept-sa-win-updates",
    "Windows Update, перезапуск та Microsoft Defender",
    "Windows Update, restarts, and Microsoft Defender",
    {
      uk: "Microsoft Defender — вбудований антивірусний захист, який не можна вимикати заради уявного прискорення. Тривала пауза Windows Update залишає ПК без виправлень відомих уразливостей. Багато патчів застосовуються лише після перезавантаження, тому плануйте вікно рестарту. Типова помилка — тижнями відкладати перезавантаження після встановлення оновлень безпеки.",
      en: "Microsoft Defender provides built-in endpoint protection—do not disable it chasing speed. Pausing Windows Update leaves machines exposed to known exploits. Many security fixes take effect only after a reboot, so schedule a restart window. A common mistake is deferring reboots indefinitely after patches download.",
    },
    {
      keyPointsUk: ["Не вимикайте Microsoft Defender і не ставте Windows Update на безстрокову паузу","Заплануйте вікно перезавантаження, щоб патчі реально активувались","Типова помилка: додавати цілий диск C:\\ у винятки антивіруса"],
      keyPointsEn: ["Keep Microsoft Defender enabled and avoid indefinite Windows Update pauses","Schedule a reboot window—security patches often remain inactive until restart","Common mistake: excluding whole drives from Defender or never rebooting"],
      code: "Get-MpComputerStatus | Select-Object AntivirusEnabled, RealTimeProtectionEnabled",
      language: "powershell",
    },
  ),

  "sa-win-shares": concept(
    "sys-concept-sa-win-shares",
    "Мережеві шари Windows (SMB), NTFS-права та диски",
    "Windows network shares, NTFS permissions, and mapped drives",
    {
      uk: "Фактичний доступ до мережевої шари Windows визначається найсуворішим поєднанням прав Share і прав NTFS: дія має бути дозволена в обох. Зіставлений диск (mapped drive) прив'язує літеру диска до UNC-шляху (\\\\server\\share). Не видавайте Everyone — Full Control; призначайте доступ конкретній групі. Типова помилка — налаштувати права Share, але забути перевірити права NTFS (або навпаки).",
      en: "Effective access on a Windows network share requires permission in both Share permissions and NTFS permissions (most restrictive wins). A mapped drive assigns a drive letter to a UNC path (\\\\server\\share). Never grant Everyone — Full Control; scope permissions to the required security group. A common mistake is opening Everyone Full Control to fix an NTFS permission mismatch.",
    },
    {
      keyPointsUk: ["Доступ по мережі = перетин прав Share та прав NTFS","Mapped drive пов'язує літеру (наприклад, Z:) із UNC-шляхом \\\\server\\share","Типова помилка: ставити Everyone: Full Control замість прав для потрібної групи"],
      keyPointsEn: ["Effective access requires both Share and NTFS permissions to allow the action","A mapped drive binds a drive letter to a UNC share path","Common mistake: granting Everyone — Full Control on an office share"],
      code: "net use Z: \\\\fileserver\\finance /persistent:yes",
      language: "powershell",
    },
  ),

  "sa-powershell": concept(
    "sys-concept-sa-powershell",
    "Аналоги Linux-команд у PowerShell",
    "PowerShell equivalents of Linux admin commands",
    {
      uk: "PowerShell працює з об'єктами за схемою Дієслово-Іменник (Verb-Noun): Get-ChildItem показує файли (як ls), Get-NetIPAddress — IP-адреси інтерфейсів (як ip addr), а Get-Service — стан служб Windows (як systemctl). Типова помилка — плутати аліаси PowerShell із точними прапорцями Linux (наприклад, прапорці GNU ls не працюють у Get-ChildItem).",
      en: "PowerShell operates on structured objects using Verb-Noun cmdlets: Get-ChildItem lists files (like ls), Get-NetIPAddress inspects interface IPs (like ip addr), and Get-Service checks Windows services (like systemctl). A common mistake is passing GNU Linux flags to PowerShell aliases like ls.",
    },
    {
      keyPointsUk: ["Get-ChildItem (файли), Get-NetIPAddress (IP), Get-Service (служби)","Cmdlets повертають об'єкти, які зручно фільтрувати через Where-Object і Select-Object","Типова помилка: передавати Linux-прапорці на кшталт ls -la у PowerShell"],
      keyPointsEn: ["Get-ChildItem (files), Get-NetIPAddress (IPs), Get-Service (services)","Cmdlets emit structured objects for clean filtering and formatting","Common mistake: passing GNU flags like ls -la to PowerShell's ls alias"],
      code: "Get-ChildItem\nGet-NetIPAddress -AddressFamily IPv4\nGet-Service -Name Spooler",
      language: "powershell",
    },
  ),

  "sa-paths": concept(
    "sys-concept-sa-paths",
    "Шляхи Linux: абсолютні, відносні, pwd та ~",
    "Linux paths: absolute, relative, pwd, and ~",
    {
      uk: "Абсолютний шлях починається з кореня / і не залежить від поточної папки; відносний відраховується від поточного каталогу, який показує команда pwd. Символ ~ оболонка розгортає в домашній каталог поточного користувача. Типова помилка — запускати скрипт або rm із відносним шляхом, не перевіривши pwd.",
      en: "An absolute path starts at / and works regardless of your current directory; a relative path starts from the working directory shown by pwd. The shell expands ~ to the current user's home directory. A common mistake is running destructive commands with relative paths without checking pwd first.",
    },
    {
      keyPointsUk: ["Абсолютний шлях починається з / (наприклад, /etc/nginx)","pwd друкує поточний робочий каталог; ~ означає домашню папку","Типова помилка: переплутати /var/log (від кореня) і var/log (від поточної папки)"],
      keyPointsEn: ["Absolute paths begin with / and never depend on cwd","pwd prints the working directory; ~ expands to your home directory","Common mistake: omitting the leading / and targeting a relative path by accident"],
      code: "pwd\ncd /etc/nginx\nls ~",
      language: "bash",
    },
  ),

  "sa-help": concept(
    "sys-concept-sa-help",
    "Довідка в терміналі: --help, man та Ctrl+C",
    "Terminal help: --help, man pages, and Ctrl+C",
    {
      uk: "Короткий список прапорців показує command --help, а повну документацію відкриває man command (вихід із пейджера — клавіша q). Комбінація Ctrl+C надсилає сигнал SIGINT і перериває поточну команду на передньому плані. Типова помилка — гуглити кожен базовий прапорець замість миттєвого --help чи man.",
      en: "command --help prints a concise flag summary, while man command opens the full manual page (press q to quit). Ctrl+C sends SIGINT to interrupt the foreground command. A common mistake is guessing unfamiliar flags instead of checking --help or man first.",
    },
    {
      keyPointsUk: ["command --help — швидка шпаргалка; man command — повний довідник (вихід: q)","Ctrl+C надсилає SIGINT активному процесу в терміналі","Типова помилка: плутати Ctrl+C (перервати) і Ctrl+Z (призупинити у фоні)"],
      keyPointsEn: ["command --help gives quick usage; man opens the full manual (exit with q)","Ctrl+C sends SIGINT to stop the foreground command","Common mistake: pressing Ctrl+Z instead of Ctrl+C and leaving suspended jobs behind"],
      code: "ls --help\nman ss   # press q to quit",
      language: "bash",
    },
  ),

  "sa-globs": concept(
    "sys-concept-sa-globs",
    "Маски (globs) та лапки в Bash",
    "Globs and quoting in Bash",
    {
      uk: "Зірочка * у bash — це glob-шаблон, який оболонка розгортає у список файлів ще ДО запуску команди; за замовчуванням * не захоплює приховані файли з крапкою на початку (.bashrc). Якщо ім'я містить пробіли (My Files), обов'язково беріть його в лапки \"My Files\" або екрануйте пробіл. Типова помилка — забувати лапки навколо змінних чи імен із пробілами, через що команда отримує два окремих аргументи.",
      en: "In bash, * is a glob expanded by the shell into matching filenames before the command runs; by default, * skips dotfiles starting with a dot (.bashrc). Always quote names containing spaces (\"My Files\") so bash passes them as one argument. A common mistake is leaving filenames with spaces unquoted, splitting them into multiple arguments.",
    },
    {
      keyPointsUk: ["Оболонка розгортає * до запуску команди і пропускає dotfiles (.bashrc)","Імена з пробілами завжди беріть у лапки: cd \"My Files\"","Типова помилка: писати rm $file без лапок навколо змінної"],
      keyPointsEn: ["Bash expands * before invoking the command and skips leading dots by default","Quote names with spaces: cd \"My Files\"","Common mistake: unquoted variables or directory names with spaces splitting into two arguments"],
      code: "cd \"My Files\"\nls -la   # -a shows dotfiles like .bashrc",
      language: "bash",
    },
  ),

  "sa-pipes": concept(
    "sys-concept-sa-pipes",
    "Канали (|) та перенаправлення (>, >>, /dev/null)",
    "Pipes (|) and redirection (>, >>, /dev/null)",
    {
      uk: "Канал | передає стандартний вивід (stdout) лівої команди на стандартний ввід (stdin) правої. Одинарне > перезаписує (обрізає) файл, а подвійне >> додає в кінець. Щоб відкинути непотрібний вивід, перенаправте його у /dev/null (> /dev/null). Типова помилка — випадково написати > замість >> і стерти попередній вміст логу чи конфігу.",
      en: "A pipe | connects the left command's stdout to the right command's stdin. Single > truncates and overwrites the target file, whereas >> appends to it. Redirect unwanted output to /dev/null (> /dev/null). A common mistake is typing > instead of >> and wiping an existing log or config file.",
    },
    {
      keyPointsUk: ["cmd1 | cmd2 з'єднує stdout першої команди зі stdin другої","> перезаписує файл; >> дописує в кінець; > /dev/null відкидає вивід","Типова помилка: забувати, що stderr (2>) іде окремим потоком від stdout (1>)"],
      keyPointsEn: ["cmd1 | cmd2 pipes stdout into stdin","> overwrites, >> appends, and > /dev/null discards output","Common mistake: using > instead of >> and truncating a file you meant to append to"],
      code: "grep ERROR app.log | tail -n 20\necho \"done\" >> notes.txt\nnoisy_cmd > /dev/null",
      language: "bash",
    },
  ),

  "sa-file-ops": concept(
    "sys-concept-sa-file-ops",
    "Операції з файлами: mkdir -p, cp -a, mv, rm",
    "File operations: mkdir -p, cp -a, mv, rm",
    {
      uk: "mkdir -p a/b/c створює відсутні батьківські каталоги й не падає, якщо папка вже існує. cp -a копіює рекурсивно зі збереженням прав і міток часу. mv у межах однієї файлової системи лише перейменовує запис каталогу без копіювання даних. Типова помилка — використовувати rm -rf без попередньої перевірки шляху через ls.",
      en: "mkdir -p a/b/c creates missing parent directories and succeeds if they already exist. cp -a copies recursively while preserving permissions and timestamps. mv within the same filesystem renames the directory entry without copying file data. A common mistake is running rm -rf before verifying the target path with ls.",
    },
    {
      keyPointsUk: ["mkdir -p безпечно створює вкладені каталоги","cp -a зберігає права, власника (за змоги) і мітки часу при копіюванні","Типова помилка: забути, що rm у Linux видаляє файли без кошика"],
      keyPointsEn: ["mkdir -p creates parent directories idempotently","cp -a performs an archive copy preserving permissions and timestamps","Common mistake: running rm -rf with a typo—Linux rm has no Trash bin"],
      code: "mkdir -p /srv/backups/daily\ncp -a /etc/nginx /srv/backups/daily/",
      language: "bash",
    },
  ),

  "sa-find-du": concept(
    "sys-concept-sa-find-du",
    "Пошук і місце на диску: find, du -sh та df -h",
    "Search and disk usage: find, du -sh, and df -h",
    {
      uk: "df -h показує заповненість змонтованих файлових систем загалом, а du -sh /path рахує реальний обсяг конкретної папки в зручних одиницях. Команда find /etc -name '*.conf' шукає файли за іменем, типом або віком. Типова помилка — забувати лапки навколо '*.conf' у find, через що bash розгортає шаблон у поточній папці ще до запуску find.",
      en: "df -h reports usage per mounted filesystem, while du -sh /path summarizes disk usage of specific directories in human-readable units. find /etc -name '*.conf' searches recursively by name, type, or age. A common mistake is leaving *.conf unquoted so bash expands it before find sees the pattern.",
    },
    {
      keyPointsUk: ["df -h — файлові системи загалом; du -sh — конкретні каталоги","find /etc -name '*.conf' шукає файли за шаблоном імені","Типова помилка: не брати шаблон -name у лапки"],
      keyPointsEn: ["df -h shows filesystem totals; du -sh drills into specific folders","find /etc -name '*.conf' locates files matching a glob pattern","Common mistake: forgetting to quote '*.conf' in find -name"],
      code: "df -h\ndu -sh /var/log/*\nfind /etc -name '*.conf'",
      language: "bash",
    },
  ),

  "sa-chmod": concept(
    "sys-concept-sa-chmod",
    "Права доступу Linux: rwx та вісімкові режими (644, 755)",
    "Linux permissions: rwx and octal modes (644, 755)",
    {
      uk: "Права у Linux складаються з трьох трійок (власник, група, інші), де r = 4, w = 2, x = 1. Звичайним файлам зазвичай дають 644 (rw-r--r--: власник читає й пише, інші лише читають), скриптам і каталогам — 755 (rwxr-xr-x), а секретним ключам/.env — 600. Типова помилка — ставити chmod 777 «щоб запрацювало», відкриваючи запис і виконання кожному користувачу в системі.",
      en: "Linux permissions use three triplets (owner, group, others) with r = 4, w = 2, x = 1. Regular files typically use 644 (rw-r--r--), scripts and directories use 755 (rwxr-xr-x), and private keys or .env files use 600. A common mistake is running chmod 777 to bypass an error, making files world-writable.",
    },
    {
      keyPointsUk: ["r = 4, w = 2, x = 1; сума дає цифру для власника, групи та інших","644 — звичайні файли; 755 — скрипти й каталоги; 600 — секрети","Типова помилка: використовувати chmod 777 замість правильного власника чи групи"],
      keyPointsEn: ["r = 4, w = 2, x = 1 across owner, group, and others","644 for regular files, 755 for scripts/directories, 600 for secrets","Common mistake: running chmod 777 instead of fixing ownership or group permissions"],
      code: "chmod 644 config.yml\nchmod 755 deploy.sh\nchmod 600 ~/.ssh/id_ed25519",
      language: "bash",
    },
  ),

  "sa-sudo": concept(
    "sys-concept-sa-sudo",
    "Власник файлів (chown) та безпечне використання sudo",
    "File ownership (chown) and safe sudo usage",
    {
      uk: "chown ada:staff notes.txt задає власника ada і групу staff. Команда sudo перед окремою командою виконує саме її від root (якщо це дозволено політикою sudoers). Натомість sudo -i відкриває повноцінну root-сесію, де одна помилка впливає на всю систему — уникайте її без крайньої потреби. Типова помилка — запускати chown -R на неправильний шлях (наприклад, /etc).",
      en: "chown ada:staff notes.txt sets user owner ada and group staff. Prefixing a single command with sudo runs just that command as root (when permitted by sudoers). sudo -i opens a full root login shell where a slip affects the whole system—avoid it when a single sudo command suffices. A common mistake is running recursive chown -R on the wrong directory.",
    },
    {
      keyPointsUk: ["chown user:group file змінює власника й групу","Краще точковий sudo <cmd>, ніж постійна сесія root через sudo -i","Типова помилка: забувати, що файли, створені під sudo, належать root"],
      keyPointsEn: ["chown user:group file sets both user and group ownership","Prefer scoped sudo <cmd> over sitting in a root shell via sudo -i","Common mistake: accidentally creating root-owned files inside a service user's directory"],
      code: "sudo chown ada:staff notes.txt\nsudo systemctl reload nginx",
      language: "bash",
    },
  ),

  "sa-readers": concept(
    "sys-concept-sa-readers",
    "Читання логів: less, head, tail -f та grep",
    "Reading logs: less, head, tail -f, and grep",
    {
      uk: "Великі файли читайте посторінково через less (не cat, який засипає термінал). Останні 50 рядків покаже tail -n 50, а tail -f тримає файл відкритим і друкує нові рядки в реальному часі. grep фільтрує рядки за шаблоном. Типова помилка — запускати cat на багатогігабайтний лог у SSH-сесії.",
      en: "Page through large files with less rather than dumping everything with cat. tail -n 50 shows the last 50 lines, and tail -f follows appended lines live. grep filters matching lines. A common mistake is running cat on a multi-gigabyte log file over SSH.",
    },
    {
      keyPointsUk: ["less — посторінкове читання великих файлів (вихід: q)","tail -n 50 — останні 50 рядків; tail -f — спостереження в реальному часі","Типова помилка: забувати grep -i для пошуку без урахування регістру"],
      keyPointsEn: ["less pages through long files cleanly (quit with q)","tail -n 50 shows recent lines; tail -f streams new log entries live","Common mistake: dumping huge logs with cat instead of using less, tail, or grep"],
      code: "tail -n 50 /var/log/nginx/error.log\ntail -f /var/log/syslog | grep -i error",
      language: "bash",
    },
  ),

  "sa-editors": concept(
    "sys-concept-sa-editors",
    "Безпечне редагування конфігів: бекап, nano та vim",
    "Safe config editing: backups, nano, and vim",
    {
      uk: "Перед правкою будь-якого системного конфігу зробіть резервну копію (cp -a file file.bak) і переконайтесь, що знаєте, як її повернути. У nano вихід — Ctrl+X, а у vim вихід без збереження — Esc, потім :q!. Типова помилка — правити конфіг SSH або nginx наживо без бекапу та перевірки синтаксису (nginx -t / sshd -t).",
      en: "Before editing any system config, save a backup copy and know how to restore it. Exit nano with Ctrl+X, and exit vim without saving using Esc followed by :q!. A common mistake is editing live nginx or sshd configs without a backup or syntax test.",
    },
    {
      keyPointsUk: ["Завжди робіть копію конфігу перед редагуванням","nano: вихід Ctrl+X; vim без збереження: Esc, :q!","Типова помилка: перезапускати сервіс без перевірки синтаксису конфігу"],
      keyPointsEn: ["Make a backup copy of a config before editing it","Leave nano with Ctrl+X; leave vim unsaved with Esc then :q!","Common mistake: restarting sshd or nginx without testing config syntax first"],
      code: "sudo cp -a /etc/nginx/nginx.conf /etc/nginx/nginx.conf.bak\nsudo nginx -t",
      language: "bash",
    },
  ),

  "sa-apt": concept(
    "sys-concept-sa-apt",
    "Керування пакетами на Debian/Ubuntu: apt update і upgrade",
    "Debian/Ubuntu packages: apt update and apt upgrade",
    {
      uk: "sudo apt update лише оновлює локальний індекс доступних пакетів із репозиторіїв і нічого не встановлює. Лише після цього sudo apt upgrade встановлює нові версії вже наявних пакетів. Типова помилка — запускати apt upgrade без попереднього apt update, через що система ставить застарілі версії або не бачить патчів безпеки.",
      en: "sudo apt update refreshes local package indexes without installing anything. Follow it with sudo apt upgrade to install available updates based on those refreshed indexes. A common mistake is running apt upgrade without apt update first, missing recent security fixes.",
    },
    {
      keyPointsUk: ["Порядок: завжди спочатку sudo apt update, потім sudo apt upgrade","apt update не змінює встановлені програми — лише оновлює індекс","Типова помилка: запускати apt upgrade -y на продакшні без перегляду списку змін"],
      keyPointsEn: ["Always run sudo apt update before sudo apt upgrade","apt update refreshes metadata only; apt upgrade installs updates","Common mistake: auto-approving upgrades on production without reviewing what changes"],
      code: "sudo apt update\nsudo apt upgrade",
      language: "bash",
    },
  ),

  "sa-etc": concept(
    "sys-concept-sa-etc",
    "Версіонування конфігів і скриптів у Git",
    "Tracking configs and scripts with Git",
    {
      uk: "Замість купи файлів config.bak1, config.bak2, тримайте конфіги й адмінські скрипти під Git: git init створює репозиторій, а git diff і git log точно показують, хто, що і коли змінив. Типова помилка — коммітити в Git приватні ключі чи паролі з /etc (додавайте секрети в .gitignore або зберігайте окремо з правами 600).",
      en: "Instead of piling up .bak files, track admin scripts and configs in Git: git init initializes a repo, and git diff / git log show exactly what changed and when. A common mistake is committing private keys or plaintext secrets alongside configs.",
    },
    {
      keyPointsUk: ["Git дає чисту історію змін і миттєвий відкат замість десятків .bak-файлів","Цикл зміни: правимо → перевіряємо git diff → git add → git commit","Типова помилка: закоммітити файли з паролями чи приватними ключами"],
      keyPointsEn: ["Git gives clear diffs, timestamps, and rollbacks instead of messy .bak piles","Workflow: edit → review git diff → git add → git commit","Common mistake: committing secret keys or .env files into the config repo"],
      code: "git init\ngit add nginx.conf && git commit -m \"feat: enable gzip\"",
      language: "bash",
    },
  ),

  "sa-ps": concept(
    "sys-concept-sa-ps",
    "Процеси та навантаження: ps і top (%wa)",
    "Processes and load: ps and top (%wa)",
    {
      uk: "Кожен процес має унікальний ідентифікатор PID. Команда ps показує знімок процесів (користувач, PID, стан — наприклад, S означає sleeping, і команду), а top — навантаження в реальному часі. Високий показник %wa (iowait) у top при вільному CPU означає, що процесор чекає на повільний диск або інтенсивний I/O. Типова помилка — бачити високий Load Average і одразу докуповувати CPU, не перевіривши %wa (диск).",
      en: "Every process has a unique PID. ps snapshots processes (user, PID, state such as S for sleeping, and command), while top monitors load live. High %wa (iowait) in top means the CPU is idle waiting on storage I/O. A common mistake is blaming CPU capacity for high load without checking %wa.",
    },
    {
      keyPointsUk: ["PID — числовий ідентифікатор процесу; стан S — sleeping, R — running","Високий %wa (iowait) вказує на вузьке місце диска/I/O, а не брак CPU","Типова помилка: плутати Load Average із відсотком завантаження одного ядра"],
      keyPointsEn: ["PID identifies each process; state S means sleeping, R means running","High %wa (iowait) points to storage I/O bottlenecks rather than CPU saturation","Common mistake: assuming high load average always means CPU exhaustion"],
      code: "ps aux | grep nginx\ntop   # watch %us, %sy, %wa (iowait)",
      language: "bash",
    },
  ),

  "sa-signals": concept(
    "sys-concept-sa-signals",
    "Сигнали процесам: SIGTERM (15) проти SIGKILL (9)",
    "Process signals: SIGTERM (15) vs. SIGKILL (9)",
    {
      uk: "SIGTERM (15) — ввічливе прохання завершитися (kill -15 PID або просто kill PID), що дає процесу змогу закрити файли й зберегти стан. SIGKILL (9, kill -9 PID) негайно знищує процес на рівні ядра без шансу на очищення — використовуйте його лише коли SIGTERM не спрацював. Типова помилка — завжди бити процеси БД через kill -9, ризикуючи пошкодити дані.",
      en: "SIGTERM (15) politely asks a process to exit (kill -15 PID or kill PID), letting it flush buffers and clean up. SIGKILL (9) terminates the process immediately in the kernel without cleanup—reserve it for when SIGTERM fails. A common mistake is routinely using kill -9 on databases or services.",
    },
    {
      keyPointsUk: ["kill -15 <PID> (SIGTERM) — коректне завершення з очищенням ресурсів","kill -9 <PID> (SIGKILL) — крайній захід, коли процес завис і не реагує на SIGTERM","Типова помилка: одразу бити сервіси kill -9 замість systemctl stop або kill -15"],
      keyPointsEn: ["kill -15 <PID> (SIGTERM) lets processes shut down gracefully","kill -9 <PID> (SIGKILL) cannot be caught—use only if SIGTERM fails","Common mistake: reaching for kill -9 first instead of graceful termination"],
      code: "kill -15 842   # polite SIGTERM",
      language: "bash",
    },
  ),

  "sa-systemctl": concept(
    "sys-concept-sa-systemctl",
    "Керування службами через systemctl: start vs enable",
    "Managing services with systemctl: start vs. enable",
    {
      uk: "systemctl start nginx запускає службу прямо зараз, але не вмикає автозапуск після перезавантаження. systemctl enable nginx додає автозапуск при старті ОС, але не запускає службу зараз (для обох дій одразу є --now). Так само systemctl disable прибирає автозапуск, не зупиняючи поточний процес. Типова помилка — зробити лише start і здивуватися, що після ребуту сервіс не піднявся.",
      en: "systemctl start nginx starts the service now without enabling it at boot. systemctl enable nginx activates boot startup without starting it now (use enable --now for both). Likewise, systemctl disable removes boot links without stopping a running service. A common mistake is running start without enable and finding the service down after reboot.",
    },
    {
      keyPointsUk: ["start/stop керують службою зараз; enable/disable керують автозапуском при ребуті","systemctl enable --now nginx виконує обидві дії разом","Типова помилка: плутати disable із stop (служба продовжує працювати до ребуту)"],
      keyPointsEn: ["start/stop control current runtime; enable/disable control boot activation","systemctl enable --now nginx both enables and starts in one step","Common mistake: forgetting enable after start so the service stays down after reboot"],
      code: "sudo systemctl enable --now nginx\nsystemctl status nginx",
      language: "bash",
    },
  ),

  "sa-journal": concept(
    "sys-concept-sa-journal",
    "Читання журналів systemd через journalctl",
    "Inspecting systemd logs with journalctl",
    {
      uk: "На сучасних системах Ubuntu/Debian перше місце для логів служби — journalctl. Прапорець -u nginx фільтрує записи конкретної служби, -b показує логи з поточного завантаження ОС, а -n 50 або -f обмежують кількість чи стежать наживо. Типова помилка — запускати journalctl без фільтрів і тонути в тисячах системних рядків.",
      en: "On Ubuntu/Debian, journalctl is the first stop for service logs. Filter to one unit with -u nginx, restrict to the current boot with -b, and tail live with -f. A common mistake is running bare journalctl without -u or -b and drowning in unrelated entries.",
    },
    {
      keyPointsUk: ["journalctl -u <service> показує логи однієї служби","journalctl -b обмежує вивід поточним завантаженням системи","Типова помилка: забувати sudo, якщо ваш користувач не в групі systemd-journal"],
      keyPointsEn: ["journalctl -u <service> scopes logs to a single systemd unit","journalctl -b filters to entries from the current boot","Common mistake: running unfiltered journalctl instead of scoping with -u and -b"],
      code: "journalctl -u nginx -b -n 50\njournalctl -u nginx -f",
      language: "bash",
    },
  ),

  "sa-ip": concept(
    "sys-concept-sa-ip",
    "Мережеві інтерфейси: ip addr, ip route та 127.0.0.1",
    "Network interfaces: ip addr, ip route, and 127.0.0.1",
    {
      uk: "Сучасні команди на Linux — ip addr (адреси й маски, наприклад 192.168.1.20/24 на eth0) та ip route (таблиця маршрутизації), які замінили застарілий ifconfig. Адреса 127.0.0.1 (loopback lo) завжди вказує на цю саму машину, а не на сусідів у мережі. Типова помилка — налаштувати сервіс слухати 127.0.0.1 і намагатися підключитись до нього з іншого комп'ютера.",
      en: "Modern Linux uses ip addr (interface IPs like 192.168.1.20/24 on eth0) and ip route instead of legacy ifconfig. 127.0.0.1 (loopback) always refers to the local host itself, never another office machine. A common mistake is binding a server to 127.0.0.1 and expecting LAN clients to reach it.",
    },
    {
      keyPointsUk: ["ip addr показує IP-адреси й префікси (/24); ip route показує шлюзи","127.0.0.1 (localhost) доступний лише локально на цій машині","Типова помилка: плутати адресу loopback (lo) з адресою LAN-інтерфейсу (eth0)"],
      keyPointsEn: ["ip addr shows interface IPs and CIDR prefixes; ip route shows gateways","127.0.0.1 is local loopback only, unreachable from other machines","Common mistake: binding a shared LAN service to 127.0.0.1"],
      code: "ip addr show eth0\nip route",
      language: "bash",
    },
  ),

  "sa-reach": concept(
    "sys-concept-sa-reach",
    "Діагностика мережі: ping, ss -lnt, DNS та curl -I",
    "Network diagnostics: ping, ss -lnt, DNS, and curl -I",
    {
      uk: "Перевіряйте мережу пошарово: якщо ping шлюзу і ping 1.1.1.1 проходять, а сайт за іменем не відкривається — проблема майже напевно в DNS. ss -lnt показує прослуховувані TCP-порти в числовому вигляді, а curl -I забирає лише HTTP-заголовки для швидкої перевірки вебсервера. Типова помилка — одразу перезавантажувати сервер замість 30-секундної перевірки ping → DNS → ss → curl.",
      en: "Diagnose connectivity layer by layer: if pinging the gateway and 1.1.1.1 succeeds while hostnames fail, suspect DNS. ss -lnt lists listening TCP sockets numerically, and curl -I fetches HTTP response headers only. A common mistake is rebooting servers before checking ping, DNS, ss, and curl.",
    },
    {
      keyPointsUk: ["ping 1.1.1.1 працює, а ім'я ні → перевіряйте DNS (resolvectl / dig)","ss -lnt — відкриті TCP-порти; curl -I — лише HTTP-заголовки","Типова помилка: перевіряти лише ping, забувши, що багато серверів блокують ICMP"],
      keyPointsEn: ["IP ping succeeds but hostname fails → investigate DNS resolution","ss -lnt lists numeric listening TCP ports; curl -I fetches HTTP headers only","Common mistake: assuming a host is down just because ICMP ping is firewalled"],
      code: "ping -c 2 1.1.1.1\nss -lnt\ncurl -I https://example.com",
      language: "bash",
    },
  ),

  "sa-ufw": concept(
    "sys-concept-sa-ufw",
    "Фаєрвол ufw: дозвольте SSH до ввімкнення",
    "UFW firewall: allow SSH before enabling",
    {
      uk: "Типова політика офісного сервера — заборонити весь вхідний трафік (default deny incoming) і дозволити лише потрібні порти. Перед тим як виконати ufw enable на віддаленому сервері по SSH, ОБОВ'ЯЗКОВО дозвольте актуальний SSH-порт (sudo ufw allow 22/tcp), інакше заблокуєте себе. Типова помилка — увімкнути ufw enable до додавання правила для SSH.",
      en: "A standard server firewall policy denies all inbound traffic by default and allows only required ports. On a remote SSH box, ALWAYS allow your SSH port (sudo ufw allow 22/tcp) BEFORE running sudo ufw enable, or you will lock yourself out. A common mistake is enabling UFW first and cutting off your own SSH session.",
    },
    {
      keyPointsUk: ["Порядок: ufw default deny incoming → ufw allow 22/tcp → ufw enable","Дозволяйте лише ті порти й джерела, що справді потрібні","Типова помилка: увімкнути ufw на віддаленому сервері без правила для SSH"],
      keyPointsEn: ["Order: default deny incoming → allow SSH port → ufw enable","Open only strictly required inbound ports and sources","Common mistake: running ufw enable over SSH before allowing the SSH port"],
      code: "sudo ufw default deny incoming\nsudo ufw allow 22/tcp\nsudo ufw enable",
      language: "bash",
    },
  ),

  "sa-ssh": concept(
    "sys-concept-sa-ssh",
    "SSH-ключі, authorized_keys та перевірка known_hosts",
    "SSH keys, authorized_keys, and known_hosts warnings",
    {
      uk: "ssh-keygen створює пару ключів: приватний ключ (id_ed25519) залишається виключно на вашому ПК (права 600), а публічний (.pub) додається на сервер у ~/.ssh/authorized_keys. Якщо SSH раптом попереджає, що ключ хоста в known_hosts змінився — зупиніться й перевірте відбиток сервера незалежним каналом (це може бути перевстановлення ОС або MITM-атака). Типова помилка — копіювати приватний ключ на сервер або наосліп чистити known_hosts.",
      en: "ssh-keygen generates a key pair: keep the private key (id_ed25519, mode 600) strictly on your machine and copy only the public key (.pub) to the server's ~/.ssh/authorized_keys. If known_hosts warns of a changed host key, stop and verify the server fingerprint out-of-band. A common mistake is deleting known_hosts warnings blindly without verifying the server.",
    },
    {
      keyPointsUk: ["Приватний ключ ніколи не покидає ваш ПК; на сервер іде лише .pub","Попередження known_hosts вимагає незалежної перевірки fingerprint сервера","Типова помилка: створювати ключ без парольної фрази (passphrase) на ноутбуці"],
      keyPointsEn: ["Keep the private key local (0600); deploy only the .pub key to servers","Always verify a changed known_hosts host key through an independent channel","Common mistake: blindly wiping known_hosts without confirming why the key changed"],
      code: "ssh-keygen -t ed25519\nssh-copy-id user@192.168.1.20",
      language: "bash",
    },
  ),

  "sa-users": concept(
    "sys-concept-sa-users",
    "Користувачі (adduser), id та безпечний visudo",
    "Users (adduser), id, and safe visudo",
    {
      uk: "На Debian/Ubuntu для нової людини краще використовувати adduser (інтерактивно створює домашню папку й базові налаштування), ніж низькорівневий useradd. Команда id показує UID, GID та всі групи користувача. Файл sudoers редагуйте виключно через visudo — він перевіряє синтаксис перед збереженням. Типова помилка — редагувати /etc/sudoers напряму в nano й через одруківку заблокувати sudo на всій машині.",
      en: "On Debian/Ubuntu, use adduser for human accounts (it sets up home directories and defaults) rather than low-level useradd. id displays a user's UID, GID, and groups. Always edit sudoers with visudo so syntax is validated before saving. A common mistake is editing /etc/sudoers directly and breaking sudo with a syntax typo.",
    },
    {
      keyPointsUk: ["adduser — зручне створення акаунта людини; id — перегляд UID і груп","visudo перевіряє синтаксис /etc/sudoers до збереження","Типова помилка: редагувати /etc/sudoers звичайним редактором без visudo"],
      keyPointsEn: ["Use adduser for human accounts and id to inspect UID and group membership","Always use visudo to validate /etc/sudoers syntax","Common mistake: editing /etc/sudoers directly and locking out sudo access"],
      code: "sudo adduser ada\nid ada\nsudo visudo",
      language: "bash",
    },
  ),

  "sa-fstab": concept(
    "sys-concept-sa-fstab",
    "Блокові пристрої (lsblk), точки монтування та fstab nofail",
    "Block devices (lsblk), mount points, and fstab nofail",
    {
      uk: "lsblk показує диски, розділи та їхні точки монтування (каталог, через який доступна файлова система, наприклад /mnt/backup). Для зовнішніх USB-дисків у /etc/fstab обов'язково додавайте опцію nofail, щоб сервер зміг завантажитися, навіть якщо диск від'єднано. Типова помилка — додати рядок у /etc/fstab без перевірки sudo mount -a до перезавантаження.",
      en: "lsblk lists block devices, partitions, and mount points (directories exposing a filesystem, such as /mnt/backup). Include the nofail option in /etc/fstab for removable USB drives so boot proceeds if the drive is unplugged. A common mistake is editing /etc/fstab without testing sudo mount -a before rebooting.",
    },
    {
      keyPointsUk: ["lsblk показує дерево дисків, розділів і точок монтування","Опція nofail у /etc/fstab не дає відсутньому USB-диску зупинити завантаження ОС","Типова помилка: монтувати за /dev/sdb1 замість стабільного UUID"],
      keyPointsEn: ["lsblk shows block devices, partitions, and mount points","nofail in /etc/fstab allows boot to continue if a USB backup disk is absent","Common mistake: rebooting after editing /etc/fstab without testing mount -a first"],
      code: "lsblk -f\n# UUID=... /mnt/backup ext4 defaults,nofail 0 2",
      language: "bash",
    },
  ),

  "sa-cron": concept(
    "sys-concept-sa-cron",
    "Планувальник cron (5 полів) та systemd timers",
    "Cron schedules (5 fields) and systemd timers",
    {
      uk: "Рядок cron має 5 полів часу: хвилина, година, день місяця, місяць, день тижня. Наприклад, 0 3 * * * запускає завдання щодня о 03:00 у часовому поясі планувальника. Сучасна альтернатива — systemd timer, який видно через systemctl list-timers і який автоматично пише логи в journalctl. Типова помилка — покладатися в cron-скрипті на користувацький PATH замість повних шляхів команд.",
      en: "A cron expression has 5 time fields: minute, hour, day-of-month, month, day-of-week. For example, 0 3 * * * runs daily at 03:00 in the scheduler's timezone. systemd timers offer an alternative visible in systemctl list-timers with built-in journalctl logging. A common mistake is assuming cron has your full interactive PATH.",
    },
    {
      keyPointsUk: ["5 полів cron: хвилина | година | день місяця | місяць | день тижня","0 3 * * * = щодня о 03:00","Типова помилка: не вказувати абсолютні шляхи й не логувати помилки cron-завдань"],
      keyPointsEn: ["Five cron fields: minute, hour, day-of-month, month, day-of-week","0 3 * * * runs daily at 03:00 in the scheduler's timezone","Common mistake: omitting full command paths or error logging in cron jobs"],
      code: "# Daily at 03:00\n0 3 * * * /usr/local/bin/backup.sh >> /var/log/backup.log 2>&1",
      language: "bash",
    },
  ),

  "sa-diskfull": concept(
    "sys-concept-sa-diskfull",
    "Аварія «Диск заповнений»: пошук і безпечне очищення",
    "Disk full incident: diagnosing and safe cleanup",
    {
      uk: "Коли закінчилось місце, дійте по порядку: df -h (знайти, яка саме файлова система на 100%) → du -sh (знайти найбільші каталоги на ТІЙ самій ФС) → безпечно прибрати старі логи чи обмежити розмір journald (journalctl --vacuum-size). Видалення файлів на окремому монтуванні /mnt/backup не звільнить корінь /. Типова помилка — видалити відкритий лог через rm без перезапуску/truncate (місце не звільниться, доки процес тримає дескриптор).",
      en: "When space runs out, follow the sequence: df -h (identify which filesystem is 100%) → du -sh (find large directories on THAT filesystem) → prune old logs or vacuum journald safely. Deleting files on a separate /mnt/backup mount will not free space on /. A common mistake is deleting an open log file with rm while a daemon still holds the file descriptor.",
    },
    {
      keyPointsUk: ["Завжди звільняйте місце на тій самій файловій системі, яка заповнена","Журнал systemd обмежують через journalctl --vacuum-size=500M і SystemMaxUse","Типова помилка: видаляти невідомі системні файли замість перевірених старих логів"],
      keyPointsEn: ["Free space on the exact filesystem shown full by df -h","Trim oversized systemd journals with journalctl --vacuum-size and retention limits","Common mistake: deleting files on another mount or rm-ing an active open log file"],
      code: "df -h\nsudo du -sh /var/* | sort -h\nsudo journalctl --vacuum-size=500M",
      language: "bash",
    },
  ),

  "sa-least": concept(
    "sys-concept-sa-least",
    "VPN (WireGuard / Tailscale) замість відкритих портів",
    "VPN (WireGuard / Tailscale) instead of open ports",
    {
      uk: "Для доступу до офісних файлових шар (SMB) або адмінки з кафе використовуйте авторизований VPN (point-to-site WireGuard/OpenVPN або mesh VPN на кшталт Tailscale/ZeroTier), а не проброс порту в інтернет. Mesh VPN з'єднує лише авторизовані пристрої у віртуальній мережі без відкриття SMB назовні. Типова помилка — відкривати порт 445 (SMB) у публічний інтернет.",
      en: "Reach office file shares (SMB) or admin panels remotely over an authorized VPN—point-to-site (WireGuard/OpenVPN) or mesh VPN (Tailscale/ZeroTier)—never by exposing SMB to the public internet. A common mistake is port-forwarding SMB (445) or internal databases directly to the WAN.",
    },
    {
      keyPointsUk: ["Point-to-site VPN будує зашифрований тунель від ноутбука до офісу","Mesh VPN (Tailscale/ZeroTier) з'єднує авторизовані пристрої без відкритих портів","Типова помилка: відкривати SMB чи Postgres у публічний інтернет"],
      keyPointsEn: ["Point-to-site VPN tunnels remote laptops safely into office resources","Mesh VPNs (Tailscale, ZeroTier) connect authorized devices without public ports","Common mistake: exposing SMB (port 445) directly to the internet"],
      code: "# Access internal SMB only over VPN interface (wg0 / tailscale0)",
      language: "text",
    },
  ),

  "sa-listen": concept(
    "sys-concept-sa-listen",
    "Де слухає служба: 127.0.0.1 проти 0.0.0.0",
    "Where a service listens: 127.0.0.1 vs. 0.0.0.0",
    {
      uk: "У виводі ss -lnt адреса 127.0.0.1:5432 означає, що база приймає підключення лише з цієї машини, тоді як 0.0.0.0:5432 означає прослуховування на ВСІХ IPv4-інтерфейсах (обов'язково перевіряйте фаєрвол!). Служби для офісу прив'язуйте до конкретної LAN-адреси й обмежуйте доступ, а локальні — тримайте на localhost. Типова помилка — залишати БД на 0.0.0.0 без правил фаєрволу.",
      en: "In ss -lnt, 127.0.0.1:5432 listens only on local loopback, whereas 0.0.0.0:5432 listens on ALL IPv4 interfaces (requiring firewall rules). Bind local-only services to localhost and office-only services to the LAN IP with firewall restrictions. A common mistake is leaving a database bound to 0.0.0.0 without firewalling.",
    },
    {
      keyPointsUk: ["127.0.0.1 — лише локальна машина; 0.0.0.0 — усі IPv4-інтерфейси","Поєднуйте правильну адресу прив'язки (bind) із правилами фаєрволу","Типова помилка: думати, що 0.0.0.0 означає «вимкнено» або «лише локально»"],
      keyPointsEn: ["127.0.0.1 restricts to loopback; 0.0.0.0 binds every IPv4 interface","Pair narrow bind addresses with firewall rules for defense in depth","Common mistake: leaving internal services bound to 0.0.0.0 with an open firewall"],
      code: "ss -lnt\n# 127.0.0.1:5432 -> local only\n# 0.0.0.0:22     -> all IPv4 interfaces",
      language: "bash",
    },
  ),

  "sa-restore": concept(
    "sys-concept-sa-restore",
    "Пробне відновлення (Restore Drill) без ризику для живих даних",
    "Running a safe Restore Drill",
    {
      uk: "Навчальне відновлення завжди проводять у порожню тимчасову папку, щоб випадково не перезаписати єдину живу копію пошкодженим бекапом. Після успішного порівняння файлу зафіксуйте дату перевірки в нотатках/runbook. Типова помилка — відновлювати бекап прямо в робочу директорію під час тесту.",
      en: "Always restore into an empty scratch folder during a drill so a bad backup can never clobber the live copy. After verifying file integrity, log the drill date in your notes/runbook. A common mistake is restoring straight over live production files during a routine test.",
    },
    {
      keyPointsUk: ["Відновлюйте в окрему порожню папку, порівнюйте, а потім прибирайте тимчасову копію","Фіксуйте дату кожного успішного тесту відновлення","Типова помилка: роками робити бекапи без жодного restore drill"],
      keyPointsEn: ["Restore into an empty folder so live data cannot be overwritten","Record the date and result of every restore drill","Common mistake: never running a restore drill until an actual disaster hits"],
      code: "mkdir -p /tmp/restore-drill\ntar -xzf /mnt/backup/docs.tar.gz -C /tmp/restore-drill\ndiff -q /srv/docs/ledger.csv /tmp/restore-drill/ledger.csv",
      language: "bash",
    },
  ),

  "sa-incident": concept(
    "sys-concept-sa-incident",
    "Картка інциденту: ізоляція, фіксація доказів і нотатки",
    "Incident response card: isolate, preserve, and log",
    {
      uk: "Якщо є підозра на компрометацію машини або акаунта, першочергова дія — ізоляція (стримати уражений хост чи акаунт, щоб зупинити поширення), збереження логів/спостережень і детальний хронологічний журнал усіх дій із часовими мітками. Типова помилка — одразу перевстановлювати ОС або панічно міняти все без запису, що й коли сталося.",
      en: "If you suspect a host or account is compromised, prioritize containment (isolate the affected machine or account to stop spread), preserve evidence, and keep timestamped notes of observations and actions taken. A common mistake is wiping the machine immediately without recording what happened or rotating compromised credentials.",
    },
    {
      keyPointsUk: ["Ізоляція обмежує поширення компрометації по офісній мережі","Ведіть хронологію з точним часом, фактами й виконаними діями","Типова помилка: не відкликати скомпрометовані сесії, ключі й паролі"],
      keyPointsEn: ["Isolate affected hosts/accounts to contain lateral movement","Record timestamps, observations, and every action taken","Common mistake: wiping a box before preserving logs or rotating exposed credentials"],
      code: "# Incident log: [UTC+2 time] | Observation | Action taken | Owner",
      language: "text",
    },
  ),

  "sa-lt-ports-procs": concept(
    "sys-concept-sa-lt-ports-procs",
    "Конфлікт портів (EADDRINUSE): ss -tulpn, ps та kill",
    "Port conflicts (EADDRINUSE): ss -tulpn, ps, and kill",
    {
      uk: "Помилка EADDRINUSE :4000 означає, що інший процес уже слухає цей порт. Знайдіть PID командою ss -tulpn | grep 4000, перевірте, що це за процес (ps -fp <PID>), і якщо зупинка дозволена — надішліть ввічливий SIGTERM (kill <PID>) або оберіть інший порт. Типова помилка — вбивати процес наосліп без перевірки ps -fp.",
      en: "EADDRINUSE :4000 means another process is already bound to port 4000. Find its PID with ss -tulpn | grep 4000, inspect what it is with ps -fp <PID>, and either stop it gracefully with kill <PID> (SIGTERM) if authorized or pick another port. A common mistake is killing a PID blindly without checking ps first.",
    },
    {
      keyPointsUk: ["ss -tulpn | grep 4000 показує процес, який зайняв порт","Перевірте процес через ps -fp <PID> перед викликом kill <PID>","Типова помилка: одразу запускати kill -9 на незнайомий PID"],
      keyPointsEn: ["ss -tulpn | grep 4000 identifies which PID owns the port","Inspect the process with ps -fp <PID> before sending SIGTERM via kill","Common mistake: blindly running kill -9 without knowing what owns the port"],
      code: "ss -tulpn | grep 4000\nps -fp 18422\nkill 18422",
      language: "bash",
    },
  ),

  "sa-lt-perms-logs": concept(
    "sys-concept-sa-lt-perms-logs",
    "Діагностика EACCES, прав .env, journalctl та ECONNREFUSED",
    "Diagnosing EACCES, .env permissions, journalctl, and ECONNREFUSED",
    {
      uk: "Помилка EACCES при читанні .env зазвичай виникає, коли файл належить root із правами 0600, а сервіс працює під іншим користувачем (наприклад, forgeboard). Свіжі логи дивіться через journalctl -u service. Помилка ECONNREFUSED 127.0.0.1:5432 означає, що на порту ніхто не слухає (БД зупинена чи інший порт) — це НЕ неправильний пароль, бо автентифікація відбувається вже після TCP-з'єднання. Типова помилка — шукати помилку пароля при ECONNREFUSED.",
      en: "EACCES reading .env typically means root owns the file with mode 0600 while the service runs under a non-root user. Inspect failures with journalctl -u service. ECONNREFUSED on 127.0.0.1:5432 means nothing is listening on that TCP port (stopped DB or wrong port)—NOT a bad password, since auth happens after TCP connects. A common mistake is debugging passwords when the error is ECONNREFUSED.",
    },
    {
      keyPointsUk: ["EACCES → перевіряйте власника й права (ls -l) відносно користувача служби","ECONNREFUSED → порт не слухає (служба зупинена/інший порт), не пароль","Типова помилка: ставити chmod 644 на .env із секретами замість chown під користувача служби"],
      keyPointsEn: ["EACCES → check file owner/mode against the service's runtime user","ECONNREFUSED → nothing listening on the TCP port (not an auth/password failure)","Common mistake: making .env world-readable (0644) instead of chowning it to the service user"],
      code: "ls -la /etc/app/.env\njournalctl -u forgeboard -n 40",
      language: "bash",
    },
  ),

  "sa-lt-backup-recovery": concept(
    "sys-concept-sa-lt-backup-recovery",
    "Локальна перевірка відновлення БД та брак місця під /var/lib/postgresql",
    "Local DB recovery verification and disk-full troubleshooting",
    {
      uk: "Надійний тест дампу PostgreSQL виконують на окремому тестовому інстансі (наприклад, 127.0.0.1:5543), щоб не чіпати робочу базу. Якщо відновлення зривається посередині через disk full під /var/lib/postgresql, спочатку оцініть файлові системи (df -h) і найбільші каталоги (du -sh). Типова помилка — тестувати відновлення дампу прямо на продакшн-порту 5432.",
      en: "Verify PostgreSQL backups against an isolated test instance (e.g., 127.0.0.1:5543) so live data stays untouched. If restore fails mid-way with disk full under /var/lib/postgresql, inspect filesystem usage with df -h and large paths with du -sh. A common mistake is running a test restore against the live port.",
    },
    {
      keyPointsUk: ["Тестуйте відновлення дампу на ізольованому порту/інстансі","При disk full: df -h → du -sh для пошуку переповненої ФС і великих шляхів","Типова помилка: не враховувати, що розпакована БД + WAL займають у рази більше за стиснутий дамп"],
      keyPointsEn: ["Run restore checks on a separate local PostgreSQL instance/port","On disk full, use df -h and du -sh to find the full mount and largest folders","Common mistake: underestimating unpacked database + WAL space compared to a compressed dump"],
      code: "df -h /var/lib/postgresql\ndu -sh /var/lib/postgresql/*",
      language: "bash",
    },
  ),

  "sa-day1": concept(
    "sys-concept-sa-day1",
    "Перший день в офісі: інвентаризація, доступи та бекапи",
    "Day one in the office: inventory, access review, and backups",
    {
      uk: "У перший день сисадмін не кидається переналаштовувати все підряд: спершу складається інвентаризація (машини, адміни, бекапи, шлюз), перевіряються доступи та гостьовий Wi-Fi (окремі облікові дані без доступу до офісної LAN) і підтверджується захист даних. Типова помилка — починати зміни до того, як складено інвентаризацію й перевірено наявність бекапів.",
      en: "On day one, resist changing everything immediately: build an inventory (machines, admins, backup locations, gateway), audit access and guest Wi-Fi isolation, and verify backups first. A common mistake is making infrastructure changes before documenting what exists and confirming backups.",
    },
    {
      keyPointsUk: ["Інвентаризація фіксує хости, адміністраторів, бекапи й адресу шлюзу","Гостьовий Wi-Fi має окремі облікові дані й ізольований від офісної LAN","Типова помилка: змінювати мережу чи доступи до перевірки бекапів"],
      keyPointsEn: ["Inventory records machines, admins, backup targets, and gateway IPs","Guest Wi-Fi uses separate credentials with no access to office LAN","Common mistake: altering production settings before inventorying and verifying backups"],
      code: "# Day-1 order: 1) Inventory  2) Access & guest Wi-Fi review  3) Backup check",
      language: "text",
    },
  ),

  "sa-sitedown": concept(
    "sys-concept-sa-sitedown",
    "Розбір інциденту «Сайт не відкривається»",
    "Incident triage: \"The site is down\"",
    {
      uk: "Діагностуйте від мережі до локальної служби: якщо шлюз відповідає, а ім'я сайту не розв'язується — перевіряйте DNS (chmod тут ні до чого). Якщо ss не показує порт 443, а systemctl каже failed — процес не слухає, тож наступний крок: journalctl -u <service>. Типова помилка — перезапускати службу в циклі, не прочитавши причину падіння в journalctl.",
      en: "Triage from network down to the local service: if the gateway responds but the hostname won't resolve, investigate DNS. If ss shows nothing on port 443 and systemctl reports failed, the service is not listening—inspect its journalctl logs next. A common mistake is repeatedly restarting a failing service without reading its journal.",
    },
    {
      keyPointsUk: ["Шлюз відповідає, ім'я ні → перевірка DNS","Порт 443 не слухає + systemctl failed → читайте journalctl -u <service>","Типова помилка: навмання міняти права chmod при мережевій чи DNS-проблемі"],
      keyPointsEn: ["Gateway replies but hostname fails → investigate DNS","Port 443 absent + systemctl failed → read the service's journalctl logs","Common mistake: blindly restarting services without checking journalctl errors"],
      code: "ss -lnt | grep :443\nsystemctl status nginx\njournalctl -u nginx -n 40",
      language: "bash",
    },
  ),

  "sa-lockout": concept(
    "sys-concept-sa-lockout",
    "Розбір інциденту «Не можу увійти» (SSH, фаєрвол, годинник)",
    "Incident triage: \"Cannot log in\" (SSH, firewall, clock)",
    {
      uk: "Якщо локальна консоль працює, а SSH — ні, перевіряйте три речі: службу sshd, правила фаєрволу (ufw) та вільне місце на диску. Зміна known_hosts вимагає незалежної перевірки відбитка сервера. Зсув системного годинника (clock skew) ламає сертифікати, TLS і квитки автентифікації. Типова помилка — ігнорувати розсинхронізацію часу (NTP) при збоях автентифікації.",
      en: "When local console login works but SSH fails, check sshd status, firewall rules, and disk space. A changed known_hosts key must be verified out-of-band. Significant clock skew breaks TLS certificates and auth tickets—always check system time. A common mistake is overlooking NTP clock drift during auth failures.",
    },
    {
      keyPointsUk: ["Локальна консоль ок, SSH ні → перевірте sshd, фаєрвол і місце на диску","Розбіжність годинника ламає сертифікати й токени (перевірте timedatectl)","Типова помилка: ігнорувати попередження known_hosts без перевірки fingerprint"],
      keyPointsEn: ["Local console ok, SSH down → check sshd, firewall, and disk space","Clock skew breaks certificates and auth tickets (check timedatectl)","Common mistake: ignoring known_hosts warnings or system clock drift"],
      code: "systemctl status ssh\nsudo ufw status\ntimedatectl",
      language: "bash",
    },
  ),

  "sa-night-disk": concept(
    "sys-concept-sa-night-disk",
    "Нічний інцидент «Диск повний»: чистка та точковий рестарт",
    "Night incident: \"Disk full\" cleanup and targeted restart",
    {
      uk: "Уночі при 100% заповненні диска дійте спокійно: df -h → du -sh → перевірте великий /var/log і політику ротації → звільніть місце. Після очищення перезапустіть ЛИШЕ ту службу, що впала через повний диск, і перевірте її роботу. Типова помилка — перезавантажувати весь сервер замість точкового перезапуску постраждалого сервісу.",
      en: "During a late-night disk-full alert, stay methodical: df -h → du -sh → inspect oversized /var/log files and log retention → free space safely. Afterward, restart ONLY the service that failed due to the full disk and verify it. A common mistake is rebooting the entire host when only one service needed a restart.",
    },
    {
      keyPointsUk: ["Знайдіть причину в /var/log і налаштуйте політику ротації/обмеження","Перезапускайте лише постраждалу службу й перевіряйте її статус","Типова помилка: видалити активні файли БД замість старих логів"],
      keyPointsEn: ["Inspect oversized /var/log paths and fix log retention so it won't recur","Restart only the service that failed from disk full, then verify it","Common mistake: rebooting the whole server instead of restarting and verifying the affected service"],
      code: "df -h\nsudo du -sh /var/log/* | sort -h\nsudo systemctl restart app && systemctl status app",
      language: "bash",
    },
  ),
};
