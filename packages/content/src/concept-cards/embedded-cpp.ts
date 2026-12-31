import { concept } from "../builders.js";
import type { Exercise } from "../types.js";

/**
 * Introductory concept cards for every regular lesson in `embedded_cpp`
 * that did not already start with a concept exercise.
 */
export const embeddedCppConceptCards: Record<string, Exercise> = {
  "ec-miltech-path": concept(
    "ecpp-concept-ec-miltech-path",
    "Чому C++ у вбудованих та MilTech-системах",
    "Why C++ in embedded and MilTech systems",
    {
      uk: "У польових і вбудованих системах C++ обирають за детермінованість, прямий контроль пам'яті без пауз збирача сміття та високу швидкодію. Точкою входу програми є int main(), а ключовий пріоритет — надійність за обмежених ресурсів. Типова помилка — писати код як для десктопу з неконтрольованими алокаціями в купі.",
      en: "Field and embedded systems choose C++ for determinism, direct memory control without GC pauses, and runtime performance. Every C++ program enters through int main(), prioritizing reliability under constrained resources. A common mistake is coding as if on a desktop with unbounded heap allocations.",
    },
    {
      keyPointsUk: ["Детермінований час виконання та контроль пам'яті критичні для реального часу","Точка входу програми — функція int main()","Типова помилка: ігнорувати обмеження RAM/CPU і покладатися на динамічну купу в циклі керування"],
      keyPointsEn: ["Deterministic timing and memory control are vital in real-time field systems","int main() is the standard C++ program entry point","Common mistake: ignoring RAM/CPU limits and doing unbounded heap allocations in control loops"],
      code: "int main() {\n  // Initialize hardware, then enter deterministic control loop\n  return 0;\n}",
      language: "cpp",
    },
  ),

  "ec-types-ops": concept(
    "ecpp-concept-ec-types-ops",
    "Фіксовані типи (uint8_t) та бітові операції",
    "Fixed-width types (uint8_t) and bitwise operations",
    {
      uk: "У вбудованому C++ замість int використовують типи фіксованої ширини з <cstdint> (uint8_t — 8-бітне беззнакове ціле 0..255), щоб розмір регістрів і пакетів не залежав від архітектури. Бітові операції перевіряють прапори через & (flags & mask) і встановлюють біт через |= (reg |= (1U << 3)). Типова помилка — плутати побітове & з логічним &&.",
      en: "Embedded C++ prefers fixed-width types from <cstdint> (uint8_t is an 8-bit unsigned integer 0..255) so register and packet layouts stay portable across MCUs. Bitwise & tests flags (flags & mask), while |= sets a bit (reg |= (1U << 3)). A common mistake is confusing bitwise & with logical &&.",
    },
    {
      keyPointsUk: ["uint8_t гарантує рівно 8 біт (0..255) на будь-якому MCU","flags & (1U << n) перевіряє біт; reg |= (1U << n) встановлює біт","Типова помилка: зсув знакового int (1 << 31) призводить до Undefined Behavior"],
      keyPointsEn: ["uint8_t guarantees exactly 8 bits (0..255) on any MCU","flags & (1U << n) tests a bit; reg |= (1U << n) sets bit n","Common mistake: shifting a signed 1 << 31 triggers undefined behavior—use 1U"],
      code: "#include <cstdint>\nuint8_t reg = 0;\nreg |= (1U << 3);          // set bit 3\nbool ok = (reg & (1U << 3)) != 0;",
      language: "cpp",
    },
  ),

  "ec-loops-fn": concept(
    "ecpp-concept-ec-loops-fn",
    "Цикли, функції та головний цикл подій (main loop)",
    "Loops, functions, and the main event loop",
    {
      uk: "Функції з чіткими типами параметрів і повернення (наприклад, double) структурують обчислення, а цикл for (int i = 0; i < n; ++i) обходить буфери. У прошивках основа роботи — головний цикл (super-loop), який циклічно читає сенсори, оновлює стан і подає команди актуаторам. Типова помилка — вставляти довгі блокуючі затримки delay() у головний цикл, через що система перестає реагувати на події.",
      en: "Typed functions (such as returning double) keep calculations modular, while for loops iterate over fixed buffers. Firmware commonly runs a main event loop that cyclically reads inputs, updates state, and drives actuators. A common mistake is putting long blocking delays inside the main loop, starving other tasks.",
    },
    {
      keyPointsUk: ["Головний цикл: читання сенсорів → оновлення стану → вихід на актуатори","Розбивайте обчислення на короткі чисті функції з явними типами","Типова помилка: блокуючі цикли очікування всередині головного event loop"],
      keyPointsEn: ["Main loop cycle: read inputs → update state → execute actuator outputs","Split logic into small, explicitly typed functions","Common mistake: placing long blocking waits inside the main event loop"],
      code: "double clampVal(double v, double lo, double hi);\nwhile (running) {\n  readSensors(); updateState(); driveActuators();\n}",
      language: "cpp",
    },
  ),

  "ec-determinism-logs": concept(
    "ecpp-concept-ec-determinism-logs",
    "Детермінізм, рівні логів та правила MISRA",
    "Determinism, log levels, and MISRA rules",
    {
      uk: "Детермінізм у циклі керування означає передбачуваний час відгуку та споживання ресурсів на кожній ітерації. Логи поділяють за рівнями (DEBUG, INFO, WARN, ERROR), щоб не забивати канал у бою. Правила на кшталт MISRA C++ обмежують небезпечні конструкції й невизначену поведінку (UB). Типова помилка — залишати важке DEBUG-логування в критичному циклі керування.",
      en: "Determinism in a control loop means predictable execution time and resource usage on every tick. Log levels (DEBUG, INFO, WARN, ERROR) filter noise from critical alerts. MISRA-style guidelines restrict error-prone constructs and undefined behavior. A common mistake is leaving verbose DEBUG prints inside a fast control loop.",
    },
    {
      keyPointsUk: ["Детермінізм = стабільний час і пам'ять без раптових затримок","Рівні логів (DEBUG/INFO/WARN/ERROR) відділяють діагностику від аварій","Типова помилка: ігнорувати попередження компілятора, що приховують UB"],
      keyPointsEn: ["Determinism means bounded time and memory per control-loop iteration","Log levels separate routine diagnostics from critical faults","Common mistake: ignoring compiler warnings that hide undefined behavior"],
      code: "enum class LogLevel { Debug, Info, Warn, Error };\nvoid logMsg(LogLevel lvl, const char* msg);",
      language: "cpp",
    },
  ),

  "ec-arrays-ptr": concept(
    "ecpp-concept-ec-arrays-ptr",
    "Масиви, sizeof та вказівники в C++",
    "Arrays, sizeof, and pointers in C++",
    {
      uk: "Масив у C++ розташований у пам'яті неперервно елемент за елементом одного типу. Кількість елементів статичного масиву обчислюють як sizeof(a) / sizeof(a[0]) (або std::size(a)), а вказівник (int* p) зберігає адресу змінної. Типова помилка — застосовувати sizeof(ptr) до масиву, переданого у функцію (там він розпадається на вказівник і sizeof поверне розмір адреси, а не масиву).",
      en: "A C++ array stores elements of the same type contiguously in memory. A raw array's element count is sizeof(a) / sizeof(a[0]) (or std::size(a)), and a pointer (int* p) holds a memory address. A common mistake is calling sizeof on a pointer parameter after array-to-pointer decay.",
    },
    {
      keyPointsUk: ["Масив — неперервний блок пам'яті; int* p оголошує вказівник на int","sizeof(arr) / sizeof(arr[0]) працює лише для масиву в тій самій області, не для вказівника","Типова помилка: розіменовувати nullptr або виходити за межі масиву"],
      keyPointsEn: ["Arrays occupy contiguous memory; int* p declares a pointer to int","sizeof(arr) / sizeof(arr[0]) works on arrays, not decayed pointers","Common mistake: dereferencing nullptr or indexing past the array end"],
      code: "int buf[4] = {1, 2, 3, 4};\nsize_t n = sizeof(buf) / sizeof(buf[0]);\nint* p = buf;",
      language: "cpp",
    },
  ),

  "ec-struct-align": concept(
    "ecpp-concept-ec-struct-align",
    "Структури, enum class та вирівнювання пам'яті",
    "Structs, enum class, and memory alignment",
    {
      uk: "struct об'єднує пов'язані поля (наприклад, телеметрію), а enum class створює строго типізоване перелічення без засмічення глобального простору імен. Компілятор додає байти вирівнювання (padding), щоб процесор читав поля за вирівняними адресами. Типова помилка — думати, що sizeof(struct) завжди дорівнює сумі розмірів полів без урахування padding.",
      en: "struct groups related fields (such as telemetry), while enum class provides strongly typed, scoped enumerations. The compiler inserts padding bytes so fields sit at aligned addresses for the MCU bus. A common mistake is assuming sizeof(struct) equals the raw sum of its member sizes.",
    },
    {
      keyPointsUk: ["enum class запобігає неявному перетворенню в int і колізіям імен","Вирівнювання (alignment) впливає на розмір структури та швидкість доступу до шини MCU","Типова помилка: слати сиру struct по мережі без серіалізації (через padding і endianness)"],
      keyPointsEn: ["enum class prevents implicit int conversions and name collisions","Alignment adds padding and affects MCU memory-bus access","Common mistake: sending a raw struct over the wire without explicit serialization"],
      code: "enum class Mode : uint8_t { Idle, Armed };\nstruct Telemetry { uint32_t ts; Mode mode; };",
      language: "cpp",
    },
  ),

  "ec-endian-pack": concept(
    "ecpp-concept-ec-endian-pack",
    "Порядок байтів (Endianness) та упаковані структури",
    "Endianness and packed structs",
    {
      uk: "У форматі little-endian молодший байт числа (LSB) лежить за найменшою адресою в пам'яті (ARM Cortex-M, x86), а мережевий порядок — big-endian. Збирайте багатобайтові числа явно через зсуви ((hi << 8) | lo). Атрибут packed прибирає padding, але несе ризик невирівняного доступу й втрати портативності. Типова помилка — кастити буфер байтів напряму в packed struct замість явної розпаковки.",
      en: "Little-endian stores the least significant byte at the lowest address (ARM Cortex-M, x86), whereas network byte order is big-endian. Assemble multi-byte integers explicitly with shifts: (hi << 8) | lo. Packed structs remove padding but risk unaligned memory access and portability issues. A common mistake is casting a raw byte buffer directly to a packed struct.",
    },
    {
      keyPointsUk: ["Little-endian: молодший байт перший за адресою","Явна збірка uint16_t: (uint16_t(hi) << 8) | lo не залежить від архітектури","Типова помилка: покладатися на __attribute__((packed)) на MCU, що не підтримує unaligned access"],
      keyPointsEn: ["Little-endian stores the least significant byte at the lowest memory address","Explicit shifts ((uint16_t(hi) << 8) | lo) stay portable across CPUs","Common mistake: casting wire bytes to a packed struct on MCUs that fault on unaligned access"],
      code: "uint16_t unpackBe16(uint8_t hi, uint8_t lo) {\n  return static_cast<uint16_t>((hi << 8) | lo);\n}",
      language: "cpp",
    },
  ),

  "ec-files-threads": concept(
    "ecpp-concept-ec-files-threads",
    "Файлові потоки (ifstream) та std::thread",
    "File streams (ifstream) and std::thread",
    {
      uk: "std::ifstream читає файли (конфіги, логи) з автоматичним закриттям у деструкторі. Додаткові потоки через std::thread корисні для паралельного I/O або блокуючих задач, але спільні змінні без синхронізації створюють гонки даних (data races). Типова помилка — не викликати join() або detach() перед знищенням об'єкта std::thread, що викликає std::terminate().",
      en: "std::ifstream reads files (configs, logs) and closes automatically on destruction. Extra std::thread workers help with parallel I/O or blocking tasks, but shared mutable state without synchronization causes data races. A common mistake is destroying a joinable std::thread without calling join() or detach(), triggering std::terminate().",
    },
    {
      keyPointsUk: ["std::ifstream відкриває файл для читання за принципом RAII","std::thread вимагає синхронізації спільних даних (mutex/atomic)","Типова помилка: забути t.join() перед виходом з області видимості"],
      keyPointsEn: ["std::ifstream opens files for reading with automatic RAII cleanup","std::thread enables parallel I/O but requires mutex/atomic protection for shared data","Common mistake: letting a joinable std::thread go out of scope without join()"],
      code: "#include <fstream>\n#include <thread>\nstd::ifstream in(\"cfg.txt\");\nstd::thread worker([]{ /* I/O */ });\nworker.join();",
      language: "cpp",
    },
  ),

  "ec-heap-raii": concept(
    "ecpp-concept-ec-heap-raii",
    "Купа (Heap), RAII та std::unique_ptr",
    "Heap memory, RAII, and std::unique_ptr",
    {
      uk: "На відміну від стека, час життя об'єктів у купі керується явно. Принцип RAII (Resource Acquisition Is Initialization) прив'язує захоплення ресурсу до конструктора, а звільнення — до деструктора. Використовуйте std::make_unique<T>() замість сирих new/delete, щоб пам'ять звільнялась навіть при ранньому return чи винятку. Типова помилка — викликати new вручну і забувати delete на одній із гілок коду.",
      en: "Unlike stack variables, heap lifetime is managed explicitly. RAII (Resource Acquisition Is Initialization) acquires a resource in a constructor and releases it in the destructor. Prefer std::make_unique<T>() over raw new/delete so memory is freed automatically on every exit path. A common mistake is manual new/delete that leaks on early returns or exceptions.",
    },
    {
      keyPointsUk: ["RAII гарантує звільнення пам'яті, сокетів і м'ютексів у деструкторі","std::make_unique<T>(...) створює єдиного власника без сирого new","Типова помилка: змішувати delete і delete[] або двічі звільняти той самий вказівник"],
      keyPointsEn: ["RAII guarantees cleanup of memory, sockets, and locks in destructors","std::make_unique<T>(...) gives single-owner heap memory without raw new","Common mistake: manual new/delete leaking on error paths or causing double-free"],
      code: "#include <memory>\nauto sensor = std::make_unique<Sensor>(1);\n// Automatically freed when `sensor` leaves scope",
      language: "cpp",
    },
  ),

  "ec-ownership-patterns": concept(
    "ecpp-concept-ec-ownership-patterns",
    "Володіння ресурсами: unique_ptr проти shared_ptr",
    "Ownership patterns: unique_ptr vs. shared_ptr",
    {
      uk: "std::unique_ptr задає єдиного власника з нульовим накладним костом і передається через std::move. std::shared_ptr використовує підрахунок посилань, коли об'єктом реально володіють кілька підсистем. Для синхронізації потоків застосовуйте std::mutex + std::lock_guard. Типова помилка — створювати циклічні shared_ptr (A → B → A), через що лічильник ніколи не падає до 0 і виникає витік пам'яті.",
      en: "std::unique_ptr enforces single ownership with zero overhead and transfers via std::move. std::shared_ptr uses reference counting when multiple subsystems truly share lifetime. Pair std::mutex with std::lock_guard for thread safety. A common mistake is forming shared_ptr cycles (A → B → A) that never reach refcount 0 and leak memory.",
    },
    {
      keyPointsUk: ["unique_ptr за замовчуванням; shared_ptr лише коли власників справді кілька","Цикли shared_ptr розривають через std::weak_ptr","Типова помилка: передавати shared_ptr усюди замість звичайної константної силки const T&"],
      keyPointsEn: ["Default to unique_ptr; use shared_ptr only for genuine shared ownership","Break shared_ptr reference cycles with std::weak_ptr","Common mistake: passing shared_ptr everywhere instead of non-owning const T&"],
      code: "auto cfg = std::make_shared<Config>();\nstd::mutex mtx;\n{ std::lock_guard<std::mutex> lk(mtx); /* critical section */ }",
      language: "cpp",
    },
  ),

  "ec-linux-bash": concept(
    "ecpp-concept-ec-linux-bash",
    "Файлова система Linux, термінал та SSH",
    "Linux filesystem, terminal, and SSH",
    {
      uk: "Вбудований Linux на одноплатниках (Raspberry Pi, Jetson) має стандартну ієрархію: /etc для конфігів, /var/log для журналів, /dev для пристроїв. Команда ls переглядає файли, а ssh user@host відкриває захищену консоль на віддаленому бортовому комп'ютері. Типова помилка — редагувати системні файли в /etc без резервної копії.",
      en: "Embedded Linux boards (Raspberry Pi, Jetson) follow a standard hierarchy: /etc for config, /var/log for logs, /dev for hardware devices. ls lists files, and ssh user@host opens a secure remote shell on the target device. A common mistake is editing /etc configs without a backup or verifying syntax.",
    },
    {
      keyPointsUk: ["/etc — конфігурація, /dev — пристрої, /var/log — логи","ls -la показує файли та права; ssh підключає до бортового Linux","Типова помилка: запускати неперевірені команди під root замість точкового sudo"],
      keyPointsEn: ["/etc holds configs, /dev exposes devices, /var/log stores logs","ls -la lists files and permissions; ssh connects securely to the target board","Common mistake: running everything as root instead of scoped sudo"],
      code: "ls -la /dev/ttyUSB*\nssh pi@192.168.1.42",
      language: "bash",
    },
  ),

  "ec-containers-git": concept(
    "ecpp-concept-ec-containers-git",
    "Контейнери для тулчейну та гілки Git",
    "Toolchain containers and Git branching",
    {
      uk: "Контейнери фіксують однакову версію компілятора, CMake і бібліотек на всіх машинах та в CI — жодного «у мене збирається». У Git репозиторій забирають через git clone, а окрему задачу ізолюють гілкою (git checkout -b feat/imu або git switch -c). Типова помилка — ставити різні версії крос-компілятора вручну на кожен ноутбук.",
      en: "Containers pin the exact compiler, CMake, and SDK versions across developer laptops and CI—eliminating \"works on my machine\" builds. In Git, git clone fetches the repo and git checkout -b (or git switch -c) isolates feature work. A common mistake is installing mismatched cross-toolchains manually on each machine.",
    },
    {
      keyPointsUk: ["Контейнер дає відтворюване середовище збірки й залежностей","git clone копіює репозиторій; git checkout -b створює робочу гілку","Типова помилка: коммітити артефакти збірки build/ у Git"],
      keyPointsEn: ["Containers guarantee reproducible build environments and toolchains","git clone copies a repo; git checkout -b isolates new work on a branch","Common mistake: committing build/ artifacts into Git"],
      code: "git clone https://example.com/firmware.git\ngit checkout -b feat/telemetry",
      language: "bash",
    },
  ),

  "ec-field-deploy": concept(
    "ecpp-concept-ec-field-deploy",
    "Польовий деплой (scp) та аналіз логів (journalctl)",
    "Field deploy (scp) and log inspection (journalctl)",
    {
      uk: "Для швидкої доставки бінарника чи конфігу на пристрій використовують scp (копіювання поверх SSH). Після запуску сервісу діагностику збоїв ведуть через journalctl -u service_name, який показує системні журнали з мітками часу. Типова помилка — перезаписати працюючий бінарник у полі без можливості швидкого відкату на попередню версію.",
      en: "scp securely copies binaries or configs to a target board over SSH. After deploying, journalctl -u service_name inspects timestamped systemd logs to diagnose field failures. A common mistake is overwriting a working binary in the field without keeping the previous version for rollback.",
    },
    {
      keyPointsUk: ["scp app pi@host:/opt/app/ копіює артефакт поверх SSH","journalctl допомагає знайти причину падіння сервісу після деплою","Типова помилка: деплоїти напряму без перевірки контрольної суми й плану відкату"],
      keyPointsEn: ["scp app pi@host:/opt/app/ transfers artifacts securely over SSH","journalctl surfaces service crashes and timestamps after deploy","Common mistake: deploying over the live binary without a rollback copy"],
      code: "scp build/agent pi@10.0.0.5:/opt/agent/agent.new\nssh pi@10.0.0.5 'journalctl -u agent -n 50'",
      language: "bash",
    },
  ),

  "ec-oop-basics": concept(
    "ecpp-concept-ec-oop-basics",
    "Класи, інкапсуляція ресурсів та virtual",
    "Classes, resource encapsulation, and virtual methods",
    {
      uk: "class об'єднує дані й методи, ховаючи внутрішні інваріанти (інкапсуляція) і керуючи часом життя апаратних ресурсів. Ключове слово virtual вмикає поліморфізм часу виконання, щоб базовий інтерфейс викликав реалізацію конкретного підкласу. Типова помилка — оголошувати базовий клас із virtual-методами без virtual деструктора (~Base() = default), що веде до UB при видаленні через базовий вказівник.",
      en: "A class encapsulates state and invariants while managing hardware resource lifetimes cleanly. The virtual keyword enables runtime polymorphism so a base interface dispatches to the concrete subclass implementation. A common mistake is defining virtual methods without a virtual destructor (~Base() = default), causing UB when deleting via a base pointer.",
    },
    {
      keyPointsUk: ["Інкапсуляція ховає внутрішній стан і гарантує коректний API доступу","virtual + override забезпечують безпечний поліморфізм","Типова помилка: забути virtual ~Base() = default у поліморфному базовому класі"],
      keyPointsEn: ["Encapsulation hides internal state and enforces safe lifetime/API rules","virtual + override provide safe runtime polymorphism","Common mistake: omitting virtual ~Base() = default on a polymorphic base class"],
      code: "class Driver {\npublic:\n  virtual ~Driver() = default;\n  virtual bool init() = 0;\n};",
      language: "cpp",
    },
  ),

  "ec-templates-stl": concept(
    "ecpp-concept-ec-templates-stl",
    "Шаблони (template), std::vector та розумні вказівники",
    "Templates, std::vector, and smart pointers",
    {
      uk: "Шаблони (template <typename T>) генерують типобезпечний код під час компіляції без накладних витрат virtual. std::vector<T> дає динамічний неперервний масив (викликайте reserve() заздалегідь у реальному часі), а std::shared_ptr керує спільним володінням. Типова помилка — викликати push_back у std::vector всередині швидкого циклу без reserve(), провокуючи непередбачувані реалокації.",
      en: "Templates (template <typename T>) generate type-safe code at compile time with zero virtual overhead. std::vector<T> provides a contiguous dynamic array (call reserve() up front in real-time code), and std::shared_ptr handles shared ownership. A common mistake is calling push_back inside a fast loop without reserve(), causing unpredictable reallocations.",
    },
    {
      keyPointsUk: ["template <typename T> прибирає дублювання коду для різних типів","std::vector зберігає елементи неперервно й сумісний із C-API через .data()","Типова помилка: не резервувати місткість vector перед циклом обробки даних"],
      keyPointsEn: ["template <typename T> eliminates type duplication at compile time","std::vector is contiguous in memory and exposes .data() for C APIs","Common mistake: growing a vector inside a hot loop without calling reserve()"],
      code: "template <typename T>\nT clampTo(T v, T lo, T hi) { return v < lo ? lo : (v > hi ? hi : v); }\nstd::vector<int> samples; samples.reserve(64);",
      language: "cpp",
    },
  ),

  "ec-drivers-poly": concept(
    "ecpp-concept-ec-drivers-poly",
    "Абстрактні інтерфейси драйверів (= 0) та складність",
    "Abstract driver interfaces (= 0) and complexity",
    {
      uk: "Чисто віртуальний метод (virtual float read() = 0;) створює абстрактний інтерфейс сенсора: у продакшні підставляється реальний I2C/SPI-драйвер, а в unit-тестах — легкий мок без заліза. Також враховуйте алгоритмічну складність (O(1) проти O(N) у циклі). Типова помилка — жорстко прив'язувати бізнес-логіку до конкретного залізного драйвера, що унеможливлює тестування на хості.",
      en: "A pure virtual method (virtual float read() = 0;) defines an abstract sensor interface: production injects the real I2C/SPI driver while host unit tests inject a mock. Also watch algorithmic complexity (O(1) vs O(N) in control loops). A common mistake is hard-wiring control logic directly to hardware registers, making host tests impossible.",
    },
    {
      keyPointsUk: ["= 0 робить метод чисто віртуальним і клас — абстрактним інтерфейсом","Інтерфейс ISensor дозволяє підміняти реальний драйвер моком у тестах","Типова помилка: шукати елемент лінійно O(N) у кожному тіку замість O(1) доступу"],
      keyPointsEn: ["= 0 marks a pure virtual method, forming an abstract interface","An ISensor interface lets unit tests swap mocks for hardware drivers","Common mistake: coupling control algorithms directly to hardware headers"],
      code: "class ISensor {\npublic:\n  virtual ~ISensor() = default;\n  virtual double read() = 0;\n};",
      language: "cpp",
    },
  ),

  "ec-cmake-build": concept(
    "ecpp-concept-ec-cmake-build",
    "Етапи збірки C++ та CMakeLists.txt",
    "C++ build stages and CMakeLists.txt",
    {
      uk: "Збірка C++ проходить 4 кроки: препроцесинг → компіляція в об'єктні файли (.o) → лінкування у виконуваний файл. CMake описує проєкт декларативно: cmake_minimum_required(...) задає мінімальну версію, а add_executable(app main.cpp) створює ціль збірки. Типова помилка — плутати помилку компілятора (синтаксис/типи) з помилкою лінкера (undefined reference — забули додати .cpp або бібліотеку).",
      en: "A C++ build runs through preprocessing → compilation to object files (.o) → linking into a binary. CMake describes targets declaratively with cmake_minimum_required(...) and add_executable(app main.cpp). A common mistake is confusing compiler errors (syntax/types) with linker errors (undefined reference from a missing .cpp or library).",
    },
    {
      keyPointsUk: ["Етапи: препроцесор → компілятор (.o) → лінкер (бінарник)","cmake_minimum_required та add_executable — база CMakeLists.txt","Типова помилка: запускати cmake у корені вихідного коду замість окремої папки build/"],
      keyPointsEn: ["Build stages: preprocess → compile (.o) → link (executable)","cmake_minimum_required and add_executable form the core of CMakeLists.txt","Common mistake: running in-source CMake builds instead of an out-of-source build/ directory"],
      code: "cmake_minimum_required(VERSION 3.20)\nproject(telemetry CXX)\nadd_executable(app src/main.cpp)",
      language: "cmake",
    },
  ),

  "ec-debug-test": concept(
    "ecpp-concept-ec-debug-test",
    "AddressSanitizer, Google Test та цикл TDD",
    "AddressSanitizer, Google Test, and TDD",
    {
      uk: "AddressSanitizer (-fsanitize=address) на хості миттєво ловить вихід за межі буфера та use-after-free. Google Test дозволяє автоматизувати перевірки за допомогою макросів на кшталт EXPECT_EQ(actual, expected). Цикл TDD — спочатку написати тест, потім реалізацію, потім рефакторинг. Типова помилка — відлагоджувати помилки пам'яті лише на MCU замість прогону під ASan на хості.",
      en: "AddressSanitizer (-fsanitize=address) catches out-of-bounds accesses and use-after-free on host builds immediately. Google Test automates checks with assertions like EXPECT_EQ(actual, expected). TDD follows red (test) → green (implement) → refactor. A common mistake is chasing memory corruption on an MCU without running ASan on the host first.",
    },
    {
      keyPointsUk: ["ASan виявляє buffer overflow та use-after-free під час виконання тестів","EXPECT_EQ перевіряє рівність у Google Test, не зупиняючи решту перевірок у тесті","Типова помилка: писати тести лише після релізу або не вмикати санітайзери в CI"],
      keyPointsEn: ["AddressSanitizer detects buffer overflows and use-after-free at runtime","EXPECT_EQ checks equality in Google Test while letting subsequent checks run","Common mistake: skipping host sanitizers and debugging memory corruption only on hardware"],
      code: "TEST(MathTest, Adds) {\n  EXPECT_EQ(add(2, 3), 5);\n}",
      language: "cpp",
    },
  ),

  "ec-ci-firmware": concept(
    "ecpp-concept-ec-ci-firmware",
    "CI для прошивок, golden-тести та статичний аналіз",
    "Firmware CI, golden tests, and static analysis",
    {
      uk: "CI для вбудованого коду має на кожен комміт виконувати збірку, unit-тести (EXPECT_TRUE/EXPECT_EQ) і статичний аналіз (clang-tidy/cppcheck). Golden-тест порівнює вихід алгоритму (наприклад, декодера пакетів) із заздалегідь перевіреним еталонним фікстуром. Типова помилка — оновлювати golden-файл автоматично, не переглянувши diff, і закріпити баг як «еталон».",
      en: "Firmware CI should run builds, unit tests (EXPECT_TRUE/EXPECT_EQ), and static analysis on every commit. A golden test compares algorithm output (such as a packet decoder) against a known-good fixture. A common mistake is regenerating golden fixtures without reviewing the diff, accidentally blessing a regression.",
    },
    {
      keyPointsUk: ["CI перевіряє збірку + unit-тести + статичний аналіз на кожен PR","Golden-тест ловить небажані зміни виходу порівнянням з еталоном","Типова помилка: ігнорувати «червоний» CI перед прошивкою реального пристрою"],
      keyPointsEn: ["CI runs build + unit tests + static analysis on every change","Golden tests compare output against known-good reference fixtures","Common mistake: blindly regenerating golden files without inspecting the diff"],
      code: "TEST(FrameTest, ValidCrc) {\n  EXPECT_TRUE(verifyCrc(sampleFrame));\n}",
      language: "cpp",
    },
  ),

  "ec-osi-serial": concept(
    "ecpp-concept-ec-osi-serial",
    "Модель OSI, серіалізація та CRC16",
    "OSI model, serialization, and CRC16",
    {
      uk: "Модель OSI розділяє мережеву взаємодію на рівні (від фізичного каналу до прикладного протоколу). Серіалізація перетворює структури в пам'яті на визначену послідовність байтів для передачі, а контрольна сума CRC16 виявляє спотворення бітів у радіо- чи UART-каналі. Типова помилка — покладатися на просту суму байтів або взагалі не перевіряти CRC на приймачі.",
      en: "The OSI model separates networking into architectural layers from physical medium to application protocol. Serialization converts in-memory structures into a well-defined byte sequence, and a CRC16 checksum detects bit flips over noisy radio or UART links. A common mistake is omitting CRC verification on the receiver.",
    },
    {
      keyPointsUk: ["Серіалізація фіксує формат байтів, незалежний від компілятора","CRC16 надійно виявляє пошкодження пакета в каналі зв'язку","Типова помилка: спочатку парсити поля пакета, а вже потім перевіряти CRC"],
      keyPointsEn: ["Serialization defines a compiler-independent wire byte layout","CRC16 detects corrupted bits over radio or serial links","Common mistake: parsing payload fields before validating the packet CRC"],
      code: "uint16_t crc = crc16(buf, len);\nif (crc != rxCrc) return ParseError::BadCrc;",
      language: "cpp",
    },
  ),

  "ec-udp-tcp": concept(
    "ecpp-concept-ec-udp-tcp",
    "UDP проти TCP та POSIX-сокети",
    "UDP vs. TCP and POSIX sockets",
    {
      uk: "TCP гарантує доставку й порядок, але повторні передачі створюють затримки; UDP не має гарантій, зате мінімізує латентність для свіжої телеметрії й відео. У POSIX сокет створюють через socket(AF_INET, SOCK_DGRAM, 0), а датаграми шлють через sendto(). Типова помилка — використовувати TCP для високочастотної телеметрії керування й отримувати «зависання» через head-of-line blocking.",
      en: "TCP guarantees reliable ordered delivery at the cost of retransmission latency; UDP trades guarantees for low latency, fitting real-time telemetry and video. POSIX creates a UDP socket with socket(AF_INET, SOCK_DGRAM, 0) and sends packets via sendto(). A common mistake is using TCP for high-rate control telemetry and suffering head-of-line blocking.",
    },
    {
      keyPointsUk: ["UDP — мінімальна затримка (телеметрія); TCP — надійна доставка (файли/команди)","socket() + sendto() — базовий цикл відправки UDP-датаграми в POSIX","Типова помилка: не перевіряти повернуте значення sendto() / socket() на -1"],
      keyPointsEn: ["UDP minimizes latency (telemetry); TCP guarantees ordered delivery (files/config)","socket() + sendto() is the core POSIX UDP send pattern","Common mistake: ignoring -1 error returns from socket() or sendto()"],
      code: "int fd = socket(AF_INET, SOCK_DGRAM, 0);\nsendto(fd, buf, len, 0, (sockaddr*)&dst, sizeof(dst));",
      language: "cpp",
    },
  ),

  "ec-framing-seq": concept(
    "ecpp-concept-ec-framing-seq",
    "Фреймінг, номери послідовності (seq) та повтор",
    "Framing, sequence numbers, and retransmission",
    {
      uk: "Надійний кадр (frame) у потоці байтів містить: заголовок (sync) + довжину (length) + корисне навантаження (payload) + контрольну суму (CRC). Лічильник seq (наприклад, 8-бітний по модулю 256) дозволяє виявляти втрати й дублікати пакетів. Типова помилка — порівнювати seq напряму (a > b) без урахування переповнення (wrap-around 255 → 0).",
      en: "A wire frame typically contains header + length + payload + checksum so a receiver can synchronize on a byte stream. A sequence number (such as 8-bit modulo 256) detects dropped or duplicate packets. A common mistake is comparing seq with a > b without handling wrap-around from 255 back to 0.",
    },
    {
      keyPointsUk: ["Структура кадру: sync/header + length + payload + CRC","seq = (seq + 1) % 256 відстежує втрати й дублікати","Типова помилка: не обмежувати max length кадру, що відкриває шлях до переповнення буфера"],
      keyPointsEn: ["Standard frame layout: header + length + payload + checksum","seq = (seq + 1) % 256 tracks packet loss and duplicates","Common mistake: failing to handle sequence wrap-around or unvalidated length fields"],
      code: "uint8_t nextSeq(uint8_t seq) {\n  return static_cast<uint8_t>((seq + 1) % 256);\n}",
      language: "cpp",
    },
  ),

  "ec-qt-arch": concept(
    "ecpp-concept-ec-qt-arch",
    "Архітектура Qt: signals/slots та event loop",
    "Qt architecture: signals/slots and event loop",
    {
      uk: "Qt — кросплатформний C++-фреймворк для наземних станцій і HMI. Його основа — цикл подій (event loop) і механізм signals/slots, зв'язаний через QObject::connect(), що дозволяє слабо зв'язану реакцію на події між об'єктами та потоками. Типова помилка — виконувати довгі блокуючі операції в головному GUI-потоці, «заморожуючи» інтерфейс оператора.",
      en: "Qt is a cross-platform C++ framework widely used for ground control stations and HMIs. Its core is an event loop paired with loosely coupled signals and slots wired via QObject::connect(). A common mistake is running blocking I/O on the main GUI thread, freezing the operator interface.",
    },
    {
      keyPointsUk: ["QObject::connect(sender, &S::sig, receiver, &R::slot) зв'язує події з обробниками","Event loop обробляє UI, таймери й сокети без активного очікування","Типова помилка: блокувати GUI-потік довгим sleep() або синхронним читанням"],
      keyPointsEn: ["QObject::connect(sender, &S::sig, receiver, &R::slot) wires event-driven callbacks","The event loop dispatches UI, timers, and network events cleanly","Common mistake: blocking the main GUI thread with long synchronous calls"],
      code: "QObject::connect(btn, &QPushButton::clicked, ctrl, &Controller::arm);",
      language: "cpp",
    },
  ),

  "ec-qml-mvc": concept(
    "ecpp-concept-ec-qml-mvc",
    "QML, прив'язка властивостей та патерн MVC",
    "QML, property bindings, and MVC",
    {
      uk: "QML описує інтерфейс декларативно з реактивними прив'язками властивостей (text: telemetry.alt + \" m\"), тоді як QtWidgets — класичний імперативний C++ UI. Патерн MVC чітко розділяє дані (Model), відображення (View) та бізнес-логіку (Controller). Типова помилка — змішувати парсинг протоколу прямо всередині QML-компонента замість C++-моделі.",
      en: "QML builds declarative UIs with reactive property bindings (text: telemetry.alt + \" m\"), whereas QtWidgets is classical imperative C++ UI. MVC separates data (Model), presentation (View), and business logic (Controller). A common mistake is putting protocol parsing directly inside QML instead of a C++ model.",
    },
    {
      keyPointsUk: ["QML — декларативний UI з реактивними прив'язками; QtWidgets — класичний C++","MVC розділяє Model (дані), View (екран) і Controller (логіку)","Типова помилка: зберігати бізнес-логіку й стан місії у файлах View"],
      keyPointsEn: ["QML is declarative with reactive bindings; QtWidgets is classical C++","MVC separates Model (data), View (presentation), and Controller (logic)","Common mistake: embedding protocol logic directly inside QML views"],
      code: "Text {\n  text: \"ALT: \" + telemetry.altitude + \" m\"\n}",
      language: "qml",
    },
  ),

  "ec-ops-hmi": concept(
    "ecpp-concept-ec-ops-hmi",
    "Операторський HMI та захист від шторму сигналів",
    "Operator HMI and preventing signal storms",
    {
      uk: "Інтерфейс оператора (HMI) має миттєво підсвічувати критичний стан (акумулятор, зв'язок, режим) без візуального шуму. Якщо телеметрія приходить на 200 Гц і кожен пакет емітить сигнал у UI, виникає signal storm — перевантаження перемальовуванням. Рішення — тротлінг/коалесценція оновлень до 10–30 Гц. Типова помилка — перемальовувати весь екран на кожен вхідний байт із сокета.",
      en: "An operator HMI must surface critical state (battery, link, mode) clearly with minimal clutter. Emitting UI signals on every 200 Hz telemetry packet triggers a signal storm that floods rendering; throttle or coalesce updates to 10–30 Hz instead. A common mistake is repainting the entire UI on every raw socket packet.",
    },
    {
      keyPointsUk: ["Пріоритет HMI: чіткий критичний статус, мінімум зайвих віджетів","Захищайте UI від signal storm тротлінгом або таймером оновлення 10–30 Гц","Типова помилка: емітити Qt-сигнали на кожному пакеті без обмеження частоти"],
      keyPointsEn: ["Operator HMI prioritizes critical state visibility and low visual clutter","Prevent signal storms by throttling or coalescing UI updates to 10–30 Hz","Common mistake: emitting UI update signals on every high-rate telemetry packet"],
      code: "// Coalesce 200 Hz telemetry into a 20 Hz UI refresh timer\nuiTimer.start(50); // 50 ms = 20 Hz",
      language: "cpp",
    },
  ),

  "ec-ros-nodes": concept(
    "ecpp-concept-ec-ros-nodes",
    "ROS 2: вузли (nodes), топіки та сервіси",
    "ROS 2: nodes, topics, and services",
    {
      uk: "Вузол ROS 2 (node) — це модульний процес або компонент, що спілкується через топіки (асинхронний pub/sub потік даних, створюється через create_publisher<T>) та сервіси (синхронний запит-відповідь). Типова помилка — використовувати сервіс замість топіка для безперервного високочастотного потоку сенсорів.",
      en: "A ROS 2 node is a modular component communicating via topics (asynchronous pub/sub streams created with create_publisher<T>) and services (request/response). A common mistake is using synchronous services instead of topics for high-rate sensor streams.",
    },
    {
      keyPointsUk: ["Топіки — для безперервних потоків (сенсори, команди); сервіси — для разових запитів","create_publisher<MsgT>(\"topic\", depth) створює публікатор у вузлі","Типова помилка: пхати всю логіку робота в один монолітний вузол"],
      keyPointsEn: ["Topics carry continuous pub/sub streams; services handle discrete request/response","create_publisher<MsgT>(\"topic\", depth) registers a node publisher","Common mistake: putting every subsystem into one monolithic ROS 2 node"],
      code: "auto pub = this->create_publisher<std_msgs::msg::String>(\"status\", 10);",
      language: "cpp",
    },
  ),

  "ec-ros-launch": concept(
    "ecpp-concept-ec-ros-launch",
    "Launch-файли, параметри та rosbag",
    "Launch files, parameters, and rosbag",
    {
      uk: "Launch-файли запускають граф із кількох вузлів із потрібними параметрами однією командою. Параметри вузла оголошують через declare_parameter(\"rate_hz\", 20), щоб налаштовувати поведінку без перекомпіляції. rosbag записує й відтворює реальні польові дані для налагодження та регресійних тестів. Типова помилка — зашивати частоти й пороги хардкодом замість параметрів.",
      en: "Launch files start multi-node graphs with coordinated parameters in one command. Declare configurable values with declare_parameter(\"rate_hz\", 20) to tune behavior without recompiling. rosbag records and replays field telemetry for debugging and regression testing. A common mistake is hard-coding tuning constants instead of using parameters.",
    },
    {
      keyPointsUk: ["Launch-файли піднімають увесь граф вузлів із конфігурацією","declare_parameter дозволяє змінювати пороги без перекомпіляції","Типова помилка: виїжджати на полігон без запису rosbag для подальшого розбору"],
      keyPointsEn: ["Launch files start multi-node graphs with consistent parameters","declare_parameter exposes tunable values without recompiling","Common mistake: running field tests without recording a rosbag for replay"],
      code: "this->declare_parameter<int>(\"rate_hz\", 20);\nint rate = this->get_parameter(\"rate_hz\").as_int();",
      language: "cpp",
    },
  ),

  "ec-ros-qos-life": concept(
    "ecpp-concept-ec-ros-qos-life",
    "QoS, життєвий цикл вузлів та чисті алгоритми",
    "QoS, lifecycle nodes, and pure algorithm modules",
    {
      uk: "Політики QoS у ROS 2 балансують надійність і затримку: best-effort підходить для свіжих даних сенсорів, reliable — для критичних команд. Lifecycle-вузли задають контрольований старт і зупинку (configure → activate → deactivate). Виносьте алгоритми в чистий C++-модуль без залежності від ROS, щоб миттєво проганяти unit-тести без запуску ROS runtime. Типова помилка — несумісні QoS між publisher (best-effort) і subscriber (reliable), через що повідомлення мовчки не доходять.",
      en: "ROS 2 QoS policies trade reliability against latency: best-effort fits fresh sensor streams, while reliable fits critical commands. Lifecycle nodes enforce explicit startup/shutdown states. Keep core algorithms in pure C++ libraries decoupled from ROS so unit tests run without a ROS runtime. A common mistake is mismatched QoS (best-effort publisher vs. reliable subscriber), causing silent message drops.",
    },
    {
      keyPointsUk: ["QoS: best-effort для свіжих сенсорів, reliable для команд; сумісність обов'язкова","Чисті алгоритмічні модулі тестуються через GTest без запуску ROS 2","Типова помилка: не перевіряти сумісність QoS профілів між вузлами"],
      keyPointsEn: ["QoS balances best-effort freshness against reliable delivery; endpoints must be compatible","Pure algorithm modules run fast unit tests without a ROS 2 runtime","Common mistake: mismatched QoS between publisher and subscriber causing silent drops"],
      code: "auto qos = rclcpp::SensorDataQoS(); // best-effort for sensor streams",
      language: "cpp",
    },
  ),

  "ec-mcu-arch": concept(
    "ecpp-concept-ec-mcu-arch",
    "Архітектура MCU, регістри та переривання (IRQ)",
    "MCU architecture, registers, and interrupts (IRQ)",
    {
      uk: "Мікроконтролер (MCU) — це SoC, який поєднує ядро CPU, Flash/SRAM і периферію (таймери, GPIO, UART) для керування в реальному часі. Периферія керується через memory-mapped регістри, а переривання (IRQ) дозволяють миттєво реагувати на апаратні події без постійного опитування (polling). Типова помилка — робити важкі обчислення в обробнику переривання (ISR) замість виставлення прапора для задачі.",
      en: "A microcontroller (MCU) is an SoC integrating CPU, Flash/SRAM, and peripherals (timers, GPIO, UART) for real-time control. Hardware is controlled via memory-mapped registers, and interrupts (IRQ) react immediately to events without wasteful polling loops. A common mistake is doing heavy work inside an ISR instead of signaling a task.",
    },
    {
      keyPointsUk: ["MCU = CPU + пам'ять + вбудована периферія на одному кристалі","IRQ забезпечують миттєву реакцію на апаратні події без polling","Типова помилка: забути очистити прапор переривання, отримавши нескінченний вхід в ISR"],
      keyPointsEn: ["An MCU integrates CPU, memory, and real-time peripherals on one chip","IRQs respond immediately to hardware events without polling loops","Common mistake: forgetting to clear the interrupt flag, causing an infinite ISR loop"],
      code: "volatile bool rxReady = false;\nvoid UART_IRQHandler() { rxReady = true; /* clear IRQ flag */ }",
      language: "cpp",
    },
  ),

  "ec-periph-rtos": concept(
    "ecpp-concept-ec-periph-rtos",
    "Шини UART/I2C/SPI та задачі FreeRTOS",
    "UART/I2C/SPI buses and FreeRTOS tasks",
    {
      uk: "UART, I2C та SPI — основні послідовні шини зв'язку MCU з сенсорами й модулями. На відміну від простого while(1), FreeRTOS дає незалежні задачі (створюються через xTaskCreate), витісняючий планувальник за пріоритетами, черги та семафори. Типова помилка — виділяти занадто малий стек для задачі в xTaskCreate, що спричиняє мовчазне переповнення стека.",
      en: "UART, I2C, and SPI are the primary serial buses linking MCUs to sensors and radios. Unlike a bare while(1) loop, FreeRTOS provides preemptive priority scheduling, tasks (created with xTaskCreate), queues, and synchronization primitives. A common mistake is sizing a task stack too small in xTaskCreate, causing silent stack overflow.",
    },
    {
      keyPointsUk: ["SPI — швидкий full-duplex; I2C — 2 дроти з адресацією; UART — асинхронний TX/RX","xTaskCreate реєструє задачу з пріоритетом і власним стеком","Типова помилка: звертатися до однієї SPI/I2C шини з двох задач без м'ютекса"],
      keyPointsEn: ["SPI is fast full-duplex; I2C uses 2 addressed wires; UART is asynchronous TX/RX","xTaskCreate spawns a scheduled task with its own stack and priority","Common mistake: sharing an I2C/SPI bus across tasks without mutex protection"],
      code: "xTaskCreate(sensorTask, \"sensor\", 1024, nullptr, 2, nullptr);",
      language: "cpp",
    },
  ),

  "ec-watchdog-sync": concept(
    "ecpp-concept-ec-watchdog-sync",
    "Watchdog, ISR проти задачі та інверсія пріоритетів",
    "Watchdog, ISR vs. task, and priority inversion",
    {
      uk: "Watchdog-таймер апаратно перезавантажує MCU, якщо прошивка зависла і перестала його скидати. В ISR використовують лише короткі неблокуючі FromISR-виклики. Інверсія пріоритетів виникає, коли низькопріоритетна задача утримує м'ютекс, потрібний високопріоритетній — лікується успадкуванням пріоритету (priority inheritance). Типова помилка — скидати watchdog всередині таймерного ISR, через що завислі основні задачі ніколи не виявляються.",
      en: "A watchdog timer resets the MCU if firmware hangs and stops refreshing it. ISRs must stay short and use only non-blocking FromISR APIs. Priority inversion occurs when a low-priority task holds a lock needed by a high-priority task—mitigated by priority inheritance mutexes. A common mistake is kicking the watchdog from a timer ISR, hiding deadlocked main tasks.",
    },
    {
      keyPointsUk: ["Watchdog перезапускає завислу систему; скидайте його лише коли ключові задачі живі","В ISR заборонені блокування — передавайте подію задачі через чергу/нотифікацію","Типова помилка: використовувати звичайний бінарний семафор замість mutex із priority inheritance"],
      keyPointsEn: ["Watchdog resets a hung MCU; refresh it only after key tasks report healthy","Keep ISRs short and non-blocking; defer work to a task via queue/notification","Common mistake: feeding the watchdog inside a periodic ISR, masking deadlocked tasks"],
      code: "// In ISR: notify task without blocking\nxTaskNotifyFromISR(workerHandle, 0, eNoAction, &woken);",
      language: "cpp",
    },
  ),

  "ec-sbc-roles": concept(
    "ecpp-concept-ec-sbc-roles",
    "Ролі SBC та архітектура польотного стека",
    "SBC roles and flight stack architecture",
    {
      uk: "У БПЛА обов'язки розділяють: польотний контролер (MCU) тримає жорсткий цикл реального часу (сенсори → оцінка стану → стабілізація → актуатори), а бортовий комп'ютер-компаньйон (SBC) виконує високорівневі задачі — комп'ютерний зір, планування маршруту й зв'язок. Типова помилка — намагатися крутити цикл стабілізації дрона напряму на звичайному Linux SBC без RT-гарантій.",
      en: "UAV architectures split responsibilities: the flight controller MCU runs the hard real-time pipeline (sensors → state estimation → control → actuators), while the companion SBC handles high-level vision, mission planning, and comms. A common mistake is trying to run low-level attitude stabilization directly on a non-RT Linux SBC.",
    },
    {
      keyPointsUk: ["Польотний контролер (MCU): сенсори → оцінка → керування → актуатори","Companion SBC: зір, навігація, планування місії, логування","Типова помилка: не ізолювати збій SBC від базової стабілізації польотного контролера"],
      keyPointsEn: ["Flight controller MCU owns sensors → estimation → control → actuators","Companion SBC runs vision, planning, and high-level autonomy","Common mistake: allowing an SBC crash to destabilize the flight controller"],
      code: "// Pipeline: IMU/GPS -> EKF Estimator -> PID Controller -> PWM/DShot Motors",
      language: "cpp",
    },
  ),

  "ec-mavlink-sim": concept(
    "ecpp-concept-ec-mavlink-sim",
    "Протокол MAVLink, Heartbeat та симуляція SITL",
    "MAVLink protocol, Heartbeat, and SITL simulation",
    {
      uk: "MAVLink — легкий бінарний протокол обміну між бортом, компаньйоном і наземною станцією (QGroundControl). Періодичне повідомлення HEARTBEAT підтверджує, що вузол живий і повідомляє його режим. Симуляція SITL (Gazebo + flight stack) дозволяє перевіряти логіку без ризику розбити реальний апарат. Типова помилка — ігнорувати таймаут HEARTBEAT і не переходити у failsafe при втраті зв'язку.",
      en: "MAVLink is a lightweight messaging protocol connecting vehicles, companion computers, and ground stations (QGC). Periodic HEARTBEAT messages signal liveness and current mode. SITL simulation (Gazebo + flight stack) validates autonomy safely before field flights. A common mistake is ignoring missed HEARTBEAT timeouts.",
    },
    {
      keyPointsUk: ["MAVLink стандартизує телеметрію й команди між бортом і наземною станцією","HEARTBEAT (зазвичай 1 Гц) служить сигналом живості й статусу","Типова помилка: тестувати нову логіку місії одразу в повітрі без прогону в SITL"],
      keyPointsEn: ["MAVLink standardizes telemetry and commands between vehicle and GCS","HEARTBEAT (typically 1 Hz) conveys liveness and vehicle mode","Common mistake: skipping SITL simulation before flying new mission logic"],
      code: "// Monitor MAVLink HEARTBEAT timeout\nif (nowMs - lastHeartbeatMs > 3000) enterFailsafe();",
      language: "cpp",
    },
  ),

  "ec-failsafe-rates": concept(
    "ecpp-concept-ec-failsafe-rates",
    "Режими Failsafe, частоти повідомлень та HITL проти SITL",
    "Failsafe modes, message rates, and HITL vs. SITL",
    {
      uk: "Failsafe визначає безпечну дію при втраті зв'язку, батареї чи сенсора (повернення додому, утримання або посадка). Частоти повідомлень обмежують під пропускну здатність каналу. На відміну від SITL (усе в софті), HITL включає реальне залізо польотного контролера в контур симуляції. Типова помилка — не перевіряти поведінку failsafe до першого польоту.",
      en: "Failsafe defines deterministic emergency actions (RTL, hold, land) when links, battery, or sensors fail. Message rates must be budgeted for the radio link. Unlike software-only SITL, HITL puts real flight-controller hardware into the simulation loop. A common mistake is deploying without actually testing failsafe triggers.",
    },
    {
      keyPointsUk: ["Failsafe (RTL / Hold / Land) має спрацьовувати автоматично при відмові каналу чи сенсора","HITL додає реальний контролер у цикл симуляції, виявляючи таймінгові проблеми","Типова помилка: забивати радіоканал високочастотною телеметрією, витісняючи команди"],
      keyPointsEn: ["Failsafe triggers deterministic return/hold/land on link or sensor loss","HITL places real hardware in the loop, catching timing issues SITL misses","Common mistake: leaving failsafe triggers untested until a real incident"],
      code: "enum class FailsafeAction { Hold, ReturnToLaunch, Land };",
      language: "cpp",
    },
  ),

  "ec-watchdog-bit": concept(
    "ecpp-concept-ec-watchdog-bit",
    "Самодіагностика (BIT), Watchdog та розділення логів",
    "Built-in test (BIT), Watchdog, and log separation",
    {
      uk: "Вбудована самодіагностика (BIT — Built-In Test) перевіряє справність сенсорів, живлення й підсистем на старті та під час роботи. Розділення логів (red/black або critical vs verbose) гарантує, що аварійні записи не загубляться серед дрібної діагностики. Типова помилка — дозволяти армінг системи, навіть коли стартовий BIT зафіксував несправність сенсора.",
      en: "Built-in test (BIT) verifies sensor and subsystem health at boot and during runtime. Separating critical fault logs from verbose diagnostic streams prevents emergency evidence from being overwritten. A common mistake is allowing arming when power-on BIT fails.",
    },
    {
      keyPointsUk: ["BIT перевіряє здоров'я сенсорів і підсистем при старті та в роботі","Окремий канал критичних логів захищає дані про аварії від перезапису","Типова помилка: писати лише в один кільцевий буфер, де DEBUG затирає ERROR"],
      keyPointsEn: ["BIT validates sensor and subsystem health at startup and runtime","Separating critical vs. verbose log streams protects post-incident diagnostics","Common mistake: letting verbose debug logs overwrite critical fault records"],
      code: "bool runPowerOnBit() {\n  return imuHealthy() && baroHealthy() && batteryOk();\n}",
      language: "cpp",
    },
  ),

  "ec-failsafe-fmea": concept(
    "ecpp-concept-ec-failsafe-fmea",
    "FMEA-light та деградовані режими роботи",
    "FMEA-light and degraded operating modes",
    {
      uk: "Полегшений аналіз відмов (FMEA-light) ставить чотири питання до кожного вузла: що може відмовити, який наслідок, як ми це виявимо і як пом'якшимо. Деградований режим дозволяє безпечно продовжити роботу або завершити місію зі зниженою функціональністю замість повного краху. Типова помилка — проєктувати лише «ідеальний сценарій» без плану деградації.",
      en: "FMEA-light asks four structured questions per component: what fails, what is the effect, how is it detected, and how is it mitigated. A degraded mode continues operating safely with reduced capability rather than failing catastrophically. A common mistake is designing only the nominal happy path with no degraded fallback.",
    },
    {
      keyPointsUk: ["FMEA-light: відмова → наслідок → детекція → мітигація","Деградований режим зберігає безпеку навіть при втраті другорядного сенсора","Типова помилка: не мати способу детектувати «тиху» відмову (завислі дані сенсора)"],
      keyPointsEn: ["FMEA-light maps failure → effect → detection → mitigation","Degraded mode maintains safety with reduced capability","Common mistake: failing to detect silent faults like frozen sensor readings"],
      code: "// Failure: GPS lost -> Detect: fix==0 -> Mitigate: hold altitude via baro",
      language: "cpp",
    },
  ),

  "ec-safe-coding": concept(
    "ecpp-concept-ec-safe-coding",
    "Захисне кодування: runtime-перевірки, clamp та чисті ISR",
    "Safe field coding: runtime guards, clamp, and clean ISRs",
    {
      uk: "Макрос assert() вимикається в релізних збірках (-DNDEBUG), тому критичні шляхи завжди потребують явних runtime-перевірок. Функція std::clamp(v, lo, hi) безпечно обмежує керуючі сигнали в допустимому діапазоні. В ISR уникайте блокуючих м'ютексів і динамічних алокацій. Типова помилка — покладатися на assert() для валідації вхідних пакетів у продакшні.",
      en: "assert() compiles away in release builds (-DNDEBUG), so safety-critical paths require explicit runtime guards. std::clamp(v, lo, hi) saturates control outputs safely within bounds. Never use blocking locks or heap allocations inside an ISR. A common mistake is relying on assert() for production input validation.",
    },
    {
      keyPointsUk: ["Критичні перевірки — явні if-guards, а не лише debug assert()","std::clamp(val, min, max) захищає актуатори від перенасичення","Типова помилка: викликати malloc або mutex.lock() в ISR"],
      keyPointsEn: ["Use explicit runtime guards on critical paths, never assert() alone","std::clamp(val, min, max) safely saturates actuator commands","Common mistake: calling blocking locks or heap allocation inside an ISR"],
      code: "#include <algorithm>\ndouble cmd = std::clamp(rawCmd, -1.0, 1.0);",
      language: "cpp",
    },
  ),

  "ec-link-quality": concept(
    "ecpp-concept-ec-link-quality",
    "Якість радіоканалу (RSSI/SNR) та адаптація трафіку",
    "Link quality (RSSI/SNR) and traffic adaptation",
    {
      uk: "Метрики якості зв'язку (RSSI, SNR, відсоток втрат пакетів) допомагають заздалегідь попередити оператора й адаптувати режим. Коли канал погіршується, система знижує частоту другорядної телеметрії й віддає пріоритет критичним командам і тривогам. Типова помилка — слати однаковий обсяг даних аж до повного обриву каналу.",
      en: "Link quality metrics (RSSI, SNR, packet loss) warn operators early and drive adaptive behavior. As the link degrades, reduce telemetry rates and prioritize critical control and alert packets. A common mistake is keeping full telemetry bandwidth until the link drops completely.",
    },
    {
      keyPointsUk: ["Відстежуйте RSSI, SNR та packet loss разом, а не лише одну цифру","При деградації каналу знижуйте частоту й пріоритизуйте критичні пакети","Типова помилка: реагувати на один шумний замір RSSI без згладжування/гістерезису"],
      keyPointsEn: ["Monitor RSSI, SNR, and packet loss together","When the link degrades, throttle bulk telemetry and prioritize critical messages","Common mistake: flapping modes on a single noisy RSSI sample without hysteresis"],
      code: "if (linkLossPct > 20) telemetryRateHz = 2; // prioritize control & alerts",
      language: "cpp",
    },
  ),

  "ec-rate-budget": concept(
    "ecpp-concept-ec-rate-budget",
    "Бюджет пропускної здатності та захист від флуду",
    "Bandwidth budgeting and anti-flood protection",
    {
      uk: "Бюджет каналу (bytes/s) планують за класами повідомлень: керування, критична телеметрія, діагностика, відео. Антифлуд (rate limiter / token bucket) захищає CPU й радіоканал від шторму повідомлень при збої вузла. Типова помилка — додавати нові телеметричні пакети без перерахунку сумарного бюджету байтів на секунду.",
      en: "Bandwidth budgeting allocates bytes/s across message classes (control, core telemetry, diagnostics). Anti-flood rate limiters protect both CPU and radio links from message storms during faults. A common mistake is adding new telemetry streams without checking total link bytes/s.",
    },
    {
      keyPointsUk: ["Розподіляйте bytes/s за пріоритетними класами повідомлень","Anti-flood обмежує швидкість відправки при збої сенсора чи вузла","Типова помилка: залишати необмежену відправку логів помилок у циклі while"],
      keyPointsEn: ["Plan bytes/s budgets across prioritized message classes","Anti-flood limiters shield CPU and radio links from fault storms","Common mistake: transmitting error logs inside a tight loop with no rate cap"],
      code: "bool allowSend(uint32_t nowMs, uint32_t& lastMs, uint32_t minGapMs) {\n  if (nowMs - lastMs < minGapMs) return false;\n  lastMs = nowMs; return true;\n}",
      language: "cpp",
    },
  ),

  "ec-duty-cycle": concept(
    "ecpp-concept-ec-duty-cycle",
    "Duty cycle, черги з пріоритетами та обмежена затримка",
    "Duty cycle, priority queues, and bounded latency",
    {
      uk: "Duty cycle обмежує частку часу передавача в ефірі з регуляторних, енергетичних і теплових причин. Для критичних команд керування використовуйте пріоритетну чергу з обмеженою затримкою (bounded latency), щоб важкі логи не затримували команди. Типова помилка — складати всі пакети в одну FIFO-чергу, де аварійна команда стоїть позаду сотень старих пакетів.",
      en: "Duty cycle caps radio on-air time for regulatory, power, and thermal budgets. Control-critical packets require priority queues with bounded latency so bulk data never delays commands. A common mistake is pushing all traffic into one FIFO queue where an emergency command waits behind stale telemetry.",
    },
    {
      keyPointsUk: ["Duty cycle враховує регуляторні норми, нагрів передавача та батарею","Критичні пакети йдуть через пріоритетну чергу з обмеженою затримкою","Типова помилка: не відкидати застарілу телеметрію при переповненні черги"],
      keyPointsEn: ["Duty cycle enforces on-air regulatory, thermal, and power budgets","Control-critical packets need priority queues with bounded latency","Common mistake: queuing stale telemetry ahead of fresh control commands"],
      code: "// Prefer drop-oldest for telemetry, priority lane for control commands",
      language: "cpp",
    },
  ),

  "ec-waypoints": concept(
    "ecpp-concept-ec-waypoints",
    "Маршрутні точки (Waypoints) та слідування траєкторією",
    "Waypoints and path following",
    {
      uk: "Місія за waypoints — це впорядкована послідовність цільових координат і дій. Відстань до цілі (tx, ty) від поточної позиції (x, y) рахують через std::hypot(tx - x, ty - y), а досягнення точки визначають радіусом прийому (acceptance radius). Типова помилка — перевіряти точну рівність float (x == tx && y == ty), якої апарат у реальному світі ніколи не досягне.",
      en: "A waypoint mission is a sequence of target poses and actions. Distance from current position (x, y) to target (tx, ty) is std::hypot(tx - x, ty - y), and arrival uses an acceptance radius. A common mistake is checking exact floating-point equality (x == tx), which a physical vehicle never hits.",
    },
    {
      keyPointsUk: ["Waypoint-місія задає послідовність цілей і дій","Відстань: hypot(tx - x, ty - y); перехід до наступної точки за acceptance radius","Типова помилка: порівнювати координати float через == замість відстані < radius"],
      keyPointsEn: ["Waypoints define an ordered sequence of target poses and actions","Compute distance with hypot(tx - x, ty - y) and switch within an acceptance radius","Common mistake: checking exact float equality instead of distance <= radius"],
      code: "double dist = std::hypot(tx - x, ty - y);\nbool reached = dist <= acceptanceRadius;",
      language: "cpp",
    },
  ),

  "ec-state-machine": concept(
    "ecpp-concept-ec-state-machine",
    "Автомат станів місії (State Machine) та гарди переходів",
    "Mission state machine and transition guards",
    {
      uk: "Скінченний автомат (FSM) явно задає допустимі режими (SAFE, ARMED, MISSION, RTL) та дозволені переходи між ними. Гарди переходів перевіряють передумови (наприклад, перехід в ARMED дозволений лише зі стану SAFE після проходження BIT). Типова помилка — розкидати булеві прапори (isFlying, isReturning, isError), які можуть опинитися в суперечливій комбінації.",
      en: "A finite state machine (FSM) makes modes (SAFE, ARMED, MISSION, RTL) and legal transitions explicit. Transition guards enforce preconditions—such as allowing ARMED only from SAFE after BIT passes. A common mistake is scattering independent booleans (isFlying, isError) that can enter contradictory states.",
    },
    {
      keyPointsUk: ["FSM описує режими через enum class і централізує всі переходи","Гарди переходів блокують небезпечні стрибки між станами","Типова помилка: дозволяти перехід у MISSION без перевірки, що система в SAFE/ARMED"],
      keyPointsEn: ["An FSM models modes with enum class and centralizes legal transitions","Transition guards block unsafe mode jumps","Common mistake: using scattered booleans that allow contradictory states"],
      code: "enum class State { SAFE, ARMED, MISSION, RTL };\nbool canArm(State s, bool bitOk) { return s == State::SAFE && bitOk; }",
      language: "cpp",
    },
  ),

  "ec-geofence-sim": concept(
    "ecpp-concept-ec-geofence-sim",
    "Геофенс (безпечні межі) та валідація перед полігоном",
    "Geofence safety boundaries and pre-field validation",
    {
      uk: "Геофенс задає віртуальні межі дозволеної (keep-in) або забороненої (keep-out) зони й висоти для безпечної роботи. Перед польовими випробуваннями обов'язкові прогін у симуляторі, передпольотний чекліст і рев'ю всіх сценаріїв failsafe. Типова помилка — перевіряти геофенс лише на землі при плануванні, а не безперервно на борту.",
      en: "A geofence enforces virtual keep-in/keep-out boundaries and altitude limits for safe operation. Every field trial requires prior simulation, pre-flight checklists, and a failsafe review. A common mistake is validating the geofence only during mission planning instead of continuously onboard.",
    },
    {
      keyPointsUk: ["Геофенс контролює межі зони та висоти в реальному часі","Перед виїздом: симуляція + чеклісти + перевірка failsafe","Типова помилка: змінювати параметри місії в полі без повторної перевірки меж"],
      keyPointsEn: ["Geofences enforce keep-in/keep-out limits continuously onboard","Pre-field routine: simulation + checklists + failsafe review","Common mistake: editing mission parameters in the field without re-checking boundaries"],
      code: "bool insideFence(double distFromHome, double alt) {\n  return distFromHome <= maxRadiusM && alt <= maxAltM;\n}",
      language: "cpp",
    },
  ),

  "cpp-scen-watchdog-and-isr": concept(
    "ecpp-concept-cpp-scen-watchdog-and-isr",
    "Безпека ISR, volatile та апаратний Watchdog",
    "ISR safety, volatile, and hardware Watchdog",
    {
      uk: "Функції malloc() та printf() нереентерабельні й захоплюють внутрішні м'ютекси — виклик їх з ISR здатен миттєво спричинити deadlock. Змінні, які змінює апаратний регістр або ISR, позначають volatile, щоб компілятор не кешував їх у регістрі. Апаратний Watchdog Timer (WDT) автоматично перезавантажує MCU при зависанні прошивки. Типова помилка — думати, що volatile забезпечує атомарність багатобайтових змінних (для цього потрібні std::atomic або критична секція).",
      en: "malloc() and printf() are non-reentrant and acquire internal locks, so calling them inside an ISR risks immediate deadlock. Mark variables modified by hardware registers or ISRs volatile so the compiler always reads memory. A hardware Watchdog Timer (WDT) resets the MCU if firmware hangs. A common mistake is assuming volatile makes multi-byte updates atomic (use std::atomic or critical sections).",
    },
    {
      keyPointsUk: ["Ніяких malloc/printf/mutex в ISR — лише коротке встановлення прапора або буфера","volatile забороняє компілятору оптимізувати читання змінної, зміненої ISR/апаратурою","Типова помилка: плутати volatile (видимість) з атомарністю доступу"],
      keyPointsEn: ["Never call malloc/printf/locks inside an ISR (non-reentrant → deadlock)","volatile prevents compiler caching of ISR/hardware-modified variables","Common mistake: assuming volatile implies thread-safe atomicity"],
      code: "volatile uint32_t irqTicks = 0;\nvoid TIM_IRQHandler() { irqTicks = irqTicks + 1; }",
      language: "cpp",
    },
  ),

  "cpp-scen-buffer-overflow-safety": concept(
    "ecpp-concept-cpp-scen-buffer-overflow-safety",
    "Захист буферів телеметрії та std::span",
    "Telemetry buffer safety and std::span",
    {
      uk: "Переповнення буфера під час парсингу MAVLink чи телеметрії руйнує сусідню пам'ять і може покласти авіоніку. У C++20 передавайте буфери через std::span<const uint8_t> — неволодіючий зріз, який завжди несе разом вказівник і довжину. Спільні буфери між ISR і задачею захищайте атомарними операціями або критичною секцією. Типова помилка — довіряти полю len з вхідного пакета без перевірки len <= buf.size().",
      en: "Buffer overflows while parsing MAVLink or telemetry corrupt adjacent memory and can crash avionics. In C++20, pass buffers as std::span<const uint8_t>—a non-owning view bundling pointer and length. Protect shared ISR/task buffers with atomics or critical sections. A common mistake is trusting a packet's length field without checking len <= buf.size().",
    },
    {
      keyPointsUk: ["std::span<const uint8_t> у C++20 зберігає вказівник і розмір разом без копіювання","Завжди перевіряйте довжину пакета проти розміру буфера до memcpy","Типова помилка: передавати сирий uint8_t* без довжини або без синхронізації доступу"],
      keyPointsEn: ["C++20 std::span<const uint8_t> bundles pointer and bounds with zero overhead","Validate wire length against buffer capacity before copying","Common mistake: trusting untrusted packet lengths or omitting synchronization"],
      code: "#include <span>\nbool parseFrame(std::span<const uint8_t> buf) {\n  if (buf.size() < 6) return false;\n  return true;\n}",
      language: "cpp",
    },
  ),

  "cpp-scen-failsafe-state-machine": concept(
    "ecpp-concept-cpp-scen-failsafe-state-machine",
    "Аварійний failsafe при втраті зв'язку та std::atomic",
    "Link-loss failsafe sequence and std::atomic",
    {
      uk: "При втраті каналу зв'язку бортовий комп'ютер діє за чітким сценарієм: фіксує таймаут → переводить автомат у FAILSAFE → виконує безпечну процедуру (Hold/RTL/Land) → логує інцидент. Для прапорів, спільних між потоками (наприклад, linkLost), використовуйте std::atomic<bool>, що гарантує відсутність data race. Типова помилка — використовувати звичайний bool між потоками, що є Undefined Behavior у C++.",
      en: "On link loss, the onboard computer follows a deterministic sequence: detect timeout → transition FSM to FAILSAFE → execute Hold/RTL/Land → log the event. Use std::atomic<bool> for flags shared across threads to prevent data races. A common mistake is sharing a plain bool across threads, which is UB in C++.",
    },
    {
      keyPointsUk: ["std::atomic<bool> забезпечує потокобезпечний прапор без важкого м'ютекса","Реакція на втрату зв'язку має бути детермінованою й відпрацьованою в симуляції","Типова помилка: використовувати звичайний bool для синхронізації двох потоків"],
      keyPointsEn: ["std::atomic<bool> gives lock-free, race-free cross-thread flags","Link-loss response must follow a deterministic, pre-tested sequence","Common mistake: sharing a non-atomic bool across threads (undefined behavior)"],
      code: "#include <atomic>\nstd::atomic<bool> linkLost{false};\nif (linkLost.load()) triggerFailsafe();",
      language: "cpp",
    },
  ),

  "ec-host-sim-vs-mcu": concept(
    "ecpp-concept-ec-host-sim-vs-mcu",
    "Симуляція на хості проти реального MCU та кільцевий буфер",
    "Host simulation vs. real MCU and ring buffers",
    {
      uk: "Код, що чудово проходить тест на хості чи в браузерному симуляторі, на реальному MCU стикається з перериваннями, жорстким таймінгом і обмеженим стеком. Для обміну даними між ISR і головним циклом без алокацій використовують кільцевий буфер (ring buffer) із вказівниками head/tail, захищеними атомарними операціями або короткою забороною переривань. Типова помилка — робити блокуючу роботу в ISR або оновлювати head/tail без синхронізації.",
      en: "Code that passes in a host or browser simulator faces interrupts, strict timing, and tiny stacks on a real MCU. To exchange data between an ISR and main loop without heap allocations, use a fixed circular ring buffer with head/tail indices protected by atomics or brief interrupt masking. A common mistake is updating shared ring-buffer pointers without synchronization.",
    },
    {
      keyPointsUk: ["Кільцевий буфер (head/tail) передає байти з ISR у задачу за O(1) без кучі","Оновлення head/tail захищають атомарністю або короткою критичною секцією","Типова помилка: вважати, що проходження host-симуляції гарантує відсутність IRQ-гонок"],
      keyPointsEn: ["A circular ring buffer passes data from ISR to task in O(1) with zero heap use","Protect head/tail updates with atomics or brief interrupt disabling","Common mistake: assuming host-simulator tests catch real MCU interrupt races"],
      code: "// Lock-free SPSC ring buffer index advance\nnextHead = (head + 1) % CAP;",
      language: "cpp",
    },
  ),

  "ec-sanitizers-gdb": concept(
    "ecpp-concept-ec-sanitizers-gdb",
    "Прапорці компілятора (-Werror), санітайзери та GDB",
    "Compiler flags (-Werror), sanitizers, and GDB",
    {
      uk: "Перед прошивкою на реальний MCU пройдіть повний цикл діагностики на хості: збірка з -Wall -Wextra -Werror (перетворює попередження на помилки компіляції) → прогін тестів під ASan/UBSan → розбір падінь у GDB/OpenOCD. Типова помилка — ігнорувати попередження компілятора, які часто вказують на неініціалізовані змінні чи переповнення типів.",
      en: "Before flashing hardware, run the full host diagnostic loop: compile with -Wall -Wextra -Werror (turning warnings into errors) → run unit tests under ASan/UBSan → inspect failures with GDB/OpenOCD. A common mistake is ignoring compiler warnings that flag uninitialized variables or sign conversions.",
    },
    {
      keyPointsUk: ["-Wall -Wextra -Werror ловлять типові баги ще на етапі компіляції","ASan + UBSan на хості виявляють помилки пам'яті значно швидше за залізо","Типова помилка: одразу шити MCU без попереднього прогону host-тестів і санітайзерів"],
      keyPointsEn: ["-Wall -Wextra -Werror catches subtle bugs at compile time","Host ASan/UBSan catches memory and UB bugs far faster than on-chip debugging","Common mistake: flashing hardware before running host tests and sanitizers"],
      code: "g++ -std=c++20 -Wall -Wextra -Werror -fsanitize=address,undefined main.cpp",
      language: "bash",
    },
  ),

  "ec-video-crypto": concept(
    "ecpp-concept-ec-video-crypto",
    "Відеоконвеєр та цілісність даних (HMAC)",
    "Video pipeline and message integrity (HMAC)",
    {
      uk: "Відеопотік у вбудованій системі проходить конвеєр: capture → encode → transport → display, де на кожному етапі критична затримка. Для захисту команд керування від підробки та модифікації застосовують автентифікацію повідомлень (HMAC) і шифрування каналу. Типова помилка — перевіряти лише CRC (він захищає від випадкового шуму, але не від зловмисної підміни).",
      en: "An embedded video pipeline flows through capture → encode → transport → display, with latency budgeted at each stage. To protect control commands against tampering and spoofing, use cryptographic message authentication (HMAC) alongside encryption. A common mistake is treating CRC as security (CRC detects random noise, not attackers).",
    },
    {
      keyPointsUk: ["Відеоконвеєр: capture → encode → transport → display","HMAC підтверджує автентичність і цілісність командного пакета","Типова помилка: покладатися на CRC для захисту від підміни команд"],
      keyPointsEn: ["Video pipeline: capture → encode → transport → display","HMAC authenticates command integrity against tampering","Common mistake: confusing error-detection CRC with cryptographic authentication"],
      code: "// Authenticate command frame with keyed HMAC\nauto tag = hmacSha256(key, frameBytes);",
      language: "cpp",
    },
  ),

  "ec-pid-control": concept(
    "ecpp-concept-ec-pid-control",
    "Основи ПІД-регулятора (PID control)",
    "PID control fundamentals",
    {
      uk: "ПІД-регулятор обчислює керуючий вплив з помилки e = setpoint - measured як суму трьох складових: P (пропорційна: kp * e — миттєва реакція), I (інтегральна — прибирає статичну похибку) та D (диференціальна — демпфує коливання). Типова помилка — не обмежувати інтегральну складову (integral windup), що призводить до сильного перерегулювання.",
      en: "A PID controller computes output from error e = setpoint - measured by summing three terms: P (proportional: kp * e for immediate response), I (integral to eliminate steady-state error), and D (derivative to damp oscillations). A common mistake is omitting integral anti-windup clamping, causing large overshoot.",
    },
    {
      keyPointsUk: ["Помилка e = setpoint - measured; P = kp * e","I прибирає залишкове відхилення; D гасить різкі коливання","Типова помилка: забути обмежити інтегратор (anti-windup) при насиченні актуатора"],
      keyPointsEn: ["Error e = setpoint - measured; P term is kp * e","I removes steady-state offset; D damps rapid oscillations","Common mistake: omitting integral anti-windup clamping when actuators saturate"],
      code: "double e = setpoint - measured;\ndouble u = kp * e + ki * integral + kd * deriv;",
      language: "cpp",
    },
  ),

  "ec-project-ringbuf": concept(
    "ecpp-concept-ec-project-ringbuf",
    "Проєкт: потокобезпечний кільцевий буфер (Ring Buffer)",
    "Project: fixed-size Ring Buffer",
    {
      uk: "Кільцевий буфер фіксованої місткості реалізує push(), pop() та size() за O(1) без виділень у купі, циклічно переносячи індекси head і tail по модулю N. У README обов'язково зафіксуйте модель конкурентності (наприклад, один виробник в ISR і один споживач у задачі — SPSC). Типова помилка — плутати умову «порожній» і «повний», коли head == tail, без окремого лічильника count.",
      en: "A fixed-capacity ring buffer implements O(1) push(), pop(), and size() with zero heap allocations by wrapping head and tail modulo N. Document the concurrency contract in README (e.g., single-producer ISR, single-consumer task — SPSC). A common mistake is letting head == tail represent both empty and full without tracking count or reserving one slot.",
    },
    {
      keyPointsUk: ["push/pop працюють за O(1) на статичному буфері без new/malloc","Чітко розрізняйте стани порожній (count == 0) та повний (count == N)","Типова помилка: не задокументувати модель конкурентності (ISR vs task)"],
      keyPointsEn: ["O(1) push/pop on a fixed buffer with zero heap allocations","Track count (or reserve a slot) to distinguish empty from full","Common mistake: omitting concurrency guarantees between ISR producer and task consumer"],
      code: "bool push(uint8_t v) {\n  if (count == CAP) return false;\n  data[head] = v; head = (head + 1) % CAP; ++count; return true;\n}",
      language: "cpp",
    },
  ),

  "ec-project-packet": concept(
    "ecpp-concept-ec-project-packet",
    "Проєкт: кодування/декодування кадру з CRC16",
    "Project: framed packet encode/decode with CRC16",
    {
      uk: "Протокол кадру об'єднує seq, len, payload і crc16 у детермінований масив байтів, а декодер перевіряє довжину й контрольну суму перед поверненням структури. Фіксуйте порядок байтів (endianness) і межі len у README. Типова помилка — приймати кадр із некоректною довжиною або неперевіреним CRC.",
      en: "A framed packet encoder packs seq, len, payload, and crc16 into a deterministic byte array, while the decoder verifies length bounds and CRC before exposing fields. Document byte order and max length in README. A common mistake is decoding payload bytes before validating length and CRC.",
    },
    {
      keyPointsUk: ["Кадр: { seq, len, payload, crc16 } з явним encode/decode","Декодер спочатку перевіряє довжину й CRC, і лише потім повертає дані","Типова помилка: не узгодити endianness між encode і decode"],
      keyPointsEn: ["Frame layout: { seq, len, payload, crc16 } with explicit encode/decode","Validate buffer length and CRC before trusting payload fields","Common mistake: mismatched endianness between encoder and decoder"],
      code: "struct Frame { uint8_t seq; uint8_t len; uint8_t payload[64]; uint16_t crc; };",
      language: "cpp",
    },
  ),

  "ec-capstone-telemetry": concept(
    "ecpp-concept-ec-capstone-telemetry",
    "Капстоун: телеметрія {x, y, yaw} та крок симуляції",
    "Capstone: Telemetry {x, y, yaw} and simulation step",
    {
      uk: "Фінальний модуль поєднує структуру стану Telemetry {x, y, yaw}, явну серіалізацію/десеріалізацію в байтовий буфер і детермінований крок симуляції step(dt). Така ізоляція дозволяє перевірити і математику руху, і транспортний формат unit-тестами на хості. Типова помилка — використовувати сирий memcpy структури з padding замість побайтового кодування полів.",
      en: "This capstone combines a Telemetry {x, y, yaw} state struct, explicit byte-buffer encode/decode, and a deterministic simulation step(dt). Keeping it pure C++ lets you unit-test both motion math and wire serialization on the host. A common mistake is memcpy-ing a padded struct directly instead of encoding fields explicitly.",
    },
    {
      keyPointsUk: ["Telemetry {x, y, yaw} + encode/decode + step(dt) — повний міні-контур","Детермінований step(dt) легко перевіряти unit- і golden-тестами","Типова помилка: жорстко прив'язувати симуляцію до реального годинника замість параметра dt"],
      keyPointsEn: ["Telemetry {x, y, yaw} + encode/decode + step(dt) forms a complete mini-pipeline","Deterministic step(dt) is directly verifiable with host unit and golden tests","Common mistake: reading wall-clock time inside step() instead of passing dt"],
      code: "struct Telemetry { float x; float y; float yaw; };\nvoid step(Telemetry& t, float v, float dt) { t.x += v * dt; }",
      language: "cpp",
    },
  ),

  "ec-filters-rate": concept(
    "ecpp-concept-ec-filters-rate",
    "Фільтрація шумів: ковзне середнє та експоненційний фільтр",
    "Noise filtering: moving average and alpha filter",
    {
      uk: "Сигнали сенсорів завжди містять шум. Ковзне середнє (середнє останніх N вимірів, наприклад (2+4+6)/3 = 4) та експоненційний alpha-фільтр (y = alpha * x + (1 - alpha) * y) ефективно згладжують викиди за мінімальної пам'яті. Типова помилка — брати занадто мале alpha або завелике вікно N, що вносить небезпечну фазову затримку в контур керування.",
      en: "Raw sensor signals are noisy. A moving average (e.g., mean of 2, 4, 6 = 4) and an exponential alpha filter (y = alpha * x + (1 - alpha) * y) smooth jitter with minimal memory. A common mistake is picking too small an alpha or too large a window N, adding dangerous phase lag to the control loop.",
    },
    {
      keyPointsUk: ["Ковзне середнє та alpha-фільтр згладжують шум сенсорів","y = alpha * x + (1 - alpha) * y потребує лише одну змінну стану y","Типова помилка: надмірне згладжування, що запізнює реакцію регулятора"],
      keyPointsEn: ["Moving average and exponential alpha filters smooth noisy sensor data","y = alpha * x + (1 - alpha) * y needs only a single state variable y","Common mistake: over-smoothing and introducing excessive phase lag into control"],
      code: "double alphaFilter(double prevY, double x, double alpha) {\n  return alpha * x + (1.0 - alpha) * prevY;\n}",
      language: "cpp",
    },
  ),
};
