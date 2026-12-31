import { describe, expect, it } from "vitest";
import {
  chessContent,
  cssLayoutContent,
  englishContent,
  htmlSemanticsContent,
  jsFundamentalsContent,
  logicContent,
  programmingContent,
  qaTheoryContent,
  reactFundamentalsContent,
  speedReadingContent,
  sqlFundamentalsContent,
  nodeFundamentalsContent,
  expressFundamentalsContent,
  embeddedCppContent,
  sysadminContent,
  devopsContent,
  typingContent,
  typescriptContent,
  softwareTestingContent,
  postgresqlAppsContent,
  gitWorkflowsContent,
  webSecurityContent,
  aiDevelopmentContent,
  pythonForAiContent,
  agenticSystemsContent,
  llmopsContent,
  aiSecurityContent,
  aiProductContent,
  nextjsFullstackContent,
  appliedAlgorithmsContent,
  goFundamentalsContent,
  webAccessibilityContent,
  restApiDesignContent,
  frontendPerformanceContent,
  browserWebApisContent,
  electricalEngineeringContent,
  type CourseContent,
  type Exercise,
} from "./index.js";
import { FLASHCARD_DECKS } from "./flashcards.js";

// Keep aligned with @eduforge/shared PROGRAMMING_MINI_LESSON_SLUGS
const PROGRAMMING_MINI_SLUGS = [
  "html-mini-card",
  "css-mini-hero",
  "js-mini-counter",
  "ts-mini-types",
  "react-mini-toggle",
  "git-mini-commit",
  "node-mini-server",
  "express-mini-api",
  "sql-mini-join",
  "qa-mini-case",
] as const;

const PROGRAMMING_UNIT_ORDER = [
  "html",
  "css",
  "js",
  "typescript",
  "react",
  "git",
  "node",
  "express",
  "sql",
  "qa",
] as const;

const courses: CourseContent[] = [
  englishContent,
  chessContent,
  typingContent,
  speedReadingContent,
  logicContent,
  programmingContent,
  typescriptContent,
  htmlSemanticsContent,
  cssLayoutContent,
  qaTheoryContent,
  jsFundamentalsContent,
  reactFundamentalsContent,
  sqlFundamentalsContent,
  nodeFundamentalsContent,
  expressFundamentalsContent,
  embeddedCppContent,
  sysadminContent,
  devopsContent,
  softwareTestingContent,
  postgresqlAppsContent,
  gitWorkflowsContent,
  webSecurityContent,
  aiDevelopmentContent,
  pythonForAiContent,
  agenticSystemsContent,
  llmopsContent,
  aiSecurityContent,
  aiProductContent,
  nextjsFullstackContent,
  appliedAlgorithmsContent,
  goFundamentalsContent,
  webAccessibilityContent,
  restApiDesignContent,
  frontendPerformanceContent,
  browserWebApisContent,
  electricalEngineeringContent,
];

const EXERCISE_TYPES = new Set([
  "mcq",
  "translate",
  "match",
  "order_words",
  "fill_blank",
  "listening",
  "typing",
  "rsvp",
  "comprehension",
  "logic_puzzle",
  "chess_puzzle",
  "chess_plan",
  "chess_endgame_drill",
  "chess_lesson",
  "code_read",
  "code_output",
  "code_fill",
  "code_order",
  "code_project",
  "code_run",
  "code_judge",
  "video",
  "concept",
  "explain",
  "numeric",
  "circuit_lab",
]);

function collectExercises(course: CourseContent): Exercise[] {
  return course.units.flatMap((u) => u.lessons.flatMap((l) => l.exercises));
}

describe("course content integrity", () => {
  it("includes all course slugs including deep tracks", () => {
    expect(courses.map((c) => c.slug).sort()).toEqual(
      [
        "ai_development",
        "ai_product",
        "ai_security",
        "agentic_systems",
        "applied_algorithms",
        "chess",
        "css_layout",
        "english",
        "git_workflows",
        "html_semantics",
        "js_fundamentals",
        "llmops",
        "logic",
        "nextjs_fullstack",
        "programming",
        "postgresql_apps",
        "python_for_ai",
        "qa_theory",
        "react_fundamentals",
        "software_testing",
        "speed_reading",
        "node_fundamentals",
        "express_fundamentals",
        "embedded_cpp",
        "sysadmin",
        "devops",
        "sql_fundamentals",
        "typing",
        "typescript",
        "web_security",
        "go_fundamentals",
        "web_accessibility",
        "rest_api_design",
        "frontend_performance",
        "browser_web_apis",
        "electrical_engineering",
      ].sort(),
    );
  });

  describe("deep tracks suite", () => {
    it("core transfer cases are inserted in their intended units", () => {
      for (const [course, unitSlug, lessonSlug] of [
        [programmingContent, "qa", "pr-transfer-release"],
        [typescriptContent, "this_parameters", "ts-transfer-api-result"],
        [htmlSemanticsContent, "metadata_social", "html-transfer-service-form"],
        [cssLayoutContent, "subgrid_has_snap", "css-transfer-dashboard"],
        [qaTheoryContent, "exploratory_charters", "qa-transfer-risk-triage"],
        [jsFundamentalsContent, "proxy_meta", "js-transfer-search-race"],
        [reactFundamentalsContent, "react_strict_dev", "react-transfer-edit-form"],
        [sqlFundamentalsContent, "sql_profiling", "sql-transfer-report"],
        [nodeFundamentalsContent, "node_diagnostics", "node-transfer-import"],
        [expressFundamentalsContent, "testing_express", "express-transfer-reservation"],
        [embeddedCppContent, "bootloader_ota", "embedded-transfer-telemetry"],
        [sysadminContent, "observability_home", "sa-transfer-restore"],
        [softwareTestingContent, "st_perf_impact", "st-transfer-intermittent"],
        [postgresqlAppsContent, "pg_pool_replicas", "pg-transfer-online-migration"],
        [gitWorkflowsContent, "gw_large_repos", "git-transfer-hotfix"],
        [webSecurityContent, "ws_oauth_supply", "ws-transfer-session-boundary"],
        [nextjsFullstackContent, "nx_middleware_edges", "nx-transfer-tenant-inbox"],
        [appliedAlgorithmsContent, "aa_lru_ratelimit", "aa-transfer-bounded-events"],
      ] as const) {
        const unit = course.units.find((item) => item.slug === unitSlug);
        const lesson = unit?.lessons.find((item) => item.slug === lessonSlug);
        expect(lesson, `${course.slug}: ${lessonSlug}`).toBeDefined();
        expect(lesson?.exercises.filter((item) => item.type === "mcq").length).toBeGreaterThanOrEqual(3);
      }
    });

    it("AI applied units teach before a four-question exam", () => {
      for (const [course, slug] of [
        [aiDevelopmentContent, "ai_applied_patch_evidence"],
        [pythonForAiContent, "py_applied_support_parser"],
        [agenticSystemsContent, "ag_applied_support_flow"],
        [llmopsContent, "lo_applied_release_gate"],
        [aiSecurityContent, "as_applied_document_attack"],
        [aiProductContent, "ap_applied_support_handoff"],
      ] as const) {
        const unit = course.units.find((item) => item.slug === slug);
        expect(unit, `${course.slug}: ${slug}`).toBeDefined();
        expect(unit?.lessons.length).toBeGreaterThanOrEqual(3);
        const examLesson = unit?.lessons.at(-1);
        const taughtLessons = unit?.lessons.slice(0, -1) ?? [];
        expect(taughtLessons.every((item) => !item.isExam && item.exercises[0]?.type === "concept")).toBe(true);
        expect(examLesson?.isExam).toBe(true);
        expect(examLesson?.exercises).toHaveLength(4);
      }
    });

    it("html_semantics volume + exams", () => {
      expect(htmlSemanticsContent.units.length).toBeGreaterThanOrEqual(8);
      const lessons = htmlSemanticsContent.units.flatMap((u) => u.lessons);
      expect(lessons.length).toBeGreaterThanOrEqual(20);
      const exams = lessons.filter((l) => l.isExam);
      expect(exams.length).toBeGreaterThanOrEqual(7);
      for (const e of exams) {
        expect(e.exercises.length).toBeGreaterThanOrEqual(4);
      }
    });

    it("css_layout has flex + grid units", () => {
      const slugs = cssLayoutContent.units.map((u) => u.slug);
      expect(slugs.some((s) => s.includes("flex"))).toBe(true);
      expect(slugs.some((s) => s.includes("grid"))).toBe(true);
      const lessons = cssLayoutContent.units.flatMap((u) => u.lessons);
      expect(lessons.length).toBeGreaterThanOrEqual(22);
      expect(lessons.filter((l) => l.isExam).length).toBeGreaterThanOrEqual(7);
    });

    it("qa_theory deep volume", () => {
      expect(qaTheoryContent.units.length).toBeGreaterThanOrEqual(12);
      const lessons = qaTheoryContent.units.flatMap((u) => u.lessons);
      expect(lessons.length).toBeGreaterThanOrEqual(40);
      expect(lessons.filter((l) => l.isExam).length).toBeGreaterThanOrEqual(10);
    });

    it("every deep-track unit has an exam", () => {
      for (const c of [
        htmlSemanticsContent,
        cssLayoutContent,
        qaTheoryContent,
        jsFundamentalsContent,
        reactFundamentalsContent,
        sqlFundamentalsContent,
        nodeFundamentalsContent,
        expressFundamentalsContent,
        embeddedCppContent,
      ]) {
        for (const u of c.units) {
          expect(u.lessons.some((l) => l.isExam)).toBe(true);
        }
      }
    });

    it("js_fundamentals volume", () => {
      expect(jsFundamentalsContent.units.length).toBeGreaterThanOrEqual(7);
      const lessons = jsFundamentalsContent.units.flatMap((u) => u.lessons);
      expect(lessons.length).toBeGreaterThanOrEqual(18);
      expect(lessons.filter((l) => l.isExam).length).toBeGreaterThanOrEqual(7);
    });

    it("react_fundamentals volume", () => {
      expect(reactFundamentalsContent.units.length).toBeGreaterThanOrEqual(6);
      const lessons = reactFundamentalsContent.units.flatMap((u) => u.lessons);
      expect(lessons.length).toBeGreaterThanOrEqual(14);
      expect(lessons.filter((l) => l.isExam).length).toBeGreaterThanOrEqual(6);
    });

    it("sql_fundamentals volume", () => {
      expect(sqlFundamentalsContent.units.length).toBeGreaterThanOrEqual(14);
      const lessons = sqlFundamentalsContent.units.flatMap((u) => u.lessons);
      expect(lessons.length).toBeGreaterThanOrEqual(45);
      const exams = lessons.filter((l) => l.isExam);
      expect(exams.length).toBeGreaterThanOrEqual(14);
      for (const e of exams) {
        expect(e.exercises.length).toBeGreaterThanOrEqual(4);
      }
      const slugs = sqlFundamentalsContent.units.map((u) => u.slug);
      expect(slugs).toContain("single-row");
      expect(slugs).toContain("conversion");
      expect(slugs).toContain("subqueries");
      expect(slugs).toContain("set-ops");
      expect(slugs).toContain("schema-objects");
      expect(slugs).toContain("access-dict");
      expect(slugs.at(-1)).toBe("sql_profiling");
      expect(slugs).toContain("dba-operations");
      expect(slugs.indexOf("sql_profiling")).toBeGreaterThan(slugs.indexOf("dba-operations"));
      const capstoneAt = slugs.indexOf("capstone");
      expect(capstoneAt).toBeGreaterThan(0);
      expect(slugs[capstoneAt + 1]).toBe("plsql-blocks");
      for (const ex of collectExercises(sqlFundamentalsContent)) {
        if (ex.type === "code_order") {
          expect(ex.lines.length).toBe(ex.correct.length);
          expect([...ex.lines].sort()).toEqual([...ex.correct].sort());
        }
        if (ex.type === "mcq" || ex.type === "code_read" || ex.type === "code_output") {
          expect(ex.correctIndex).toBeGreaterThanOrEqual(0);
          expect(ex.correctIndex).toBeLessThan(ex.options.length);
        }
      }
    });

    it("node_fundamentals volume", () => {
      expect(nodeFundamentalsContent.units.length).toBeGreaterThanOrEqual(6);
      const lessons = nodeFundamentalsContent.units.flatMap((u) => u.lessons);
      expect(lessons.length).toBeGreaterThanOrEqual(16);
      expect(lessons.filter((l) => l.isExam).length).toBeGreaterThanOrEqual(6);
    });

    it("express_fundamentals volume", () => {
      expect(expressFundamentalsContent.units.length).toBeGreaterThanOrEqual(6);
      const lessons = expressFundamentalsContent.units.flatMap((u) => u.lessons);
      expect(lessons.length).toBeGreaterThanOrEqual(16);
      expect(lessons.filter((l) => l.isExam).length).toBeGreaterThanOrEqual(6);
    });

    it("sysadmin volume", () => {
      expect(sysadminContent.units.length).toBeGreaterThanOrEqual(13);
      const lessons = sysadminContent.units.flatMap((u) => u.lessons);
      expect(lessons.length).toBeGreaterThanOrEqual(64);
      const exams = lessons.filter((l) => l.isExam);
      expect(exams.length).toBeGreaterThanOrEqual(13);
      for (const e of exams) {
        expect(e.exercises.length).toBeGreaterThanOrEqual(6);
      }
      expect(lessons).toHaveLength(77);
      const bySlug = Object.fromEntries(lessons.map((l) => [l.slug, l]));
      expect(bySlug["sa-etc"]?.titleEn).toBe("Git for configs");
      expect(bySlug["sa-least"]?.titleEn).toBe("VPN instead of an open port");
      const prompts = collectExercises(sysadminContent).map((e) => e.promptEn).join("\n");
      expect(prompts).toContain("RAID 1");
      expect(prompts).toContain("Tailscale");
      expect(prompts).toContain("git init");
      const slugs = sysadminContent.units.map((u) => u.slug);
      expect(slugs).toContain("foundations");
      expect(slugs).toContain("soho-network");
      expect(slugs).toContain("shell");
      expect(slugs).toContain("capstone");
      for (const u of sysadminContent.units) {
        expect(u.lessons.some((l) => l.isExam)).toBe(true);
      }
      for (const ex of collectExercises(sysadminContent)) {
        if (ex.type === "code_order") {
          expect(ex.lines.length).toBe(ex.correct.length);
          expect([...ex.lines].sort()).toEqual([...ex.correct].sort());
        }
        if (ex.type === "mcq" || ex.type === "code_read" || ex.type === "code_output") {
          expect(ex.correctIndex).toBeGreaterThanOrEqual(0);
          expect(ex.correctIndex).toBeLessThan(
            (ex.type === "code_output" ? ex.options?.length : ex.options.length) ?? 0,
          );
        }
        if (ex.type === "match") {
          const rights = ex.pairs.map((p) => p.right);
          expect(new Set(rights).size).toBe(rights.length);
        }
      }
    });

    it("devops volume", () => {
      const advanced = new Set(["k8s-workloads", "traffic-identity", "gitops-delivery", "data-plane", "alerts-runbooks", "incident-drills"]);
      const advancedLessons: Record<string, string[]> = {
        "k8s-workloads": ["do-w-config", "do-w-roll", "do-w-probes", "do-w-qos", "do-w-hpa", "do-w-pdb", "do-w-exam"],
        "traffic-identity": ["do-edge-svc", "do-edge-ingress", "do-edge-netpol", "do-edge-sa", "do-edge-tls", "do-edge-quota", "do-edge-exam"],
        "gitops-delivery": ["do-del-env", "do-del-digest", "do-del-app", "do-del-drift", "do-del-undo", "do-del-gate", "do-del-exam"],
        "data-plane": ["do-data-place", "do-data-migrate", "do-data-backup", "do-data-pool", "do-data-rpo", "do-data-dsn", "do-data-exam"],
        "alerts-runbooks": ["do-alert-symptom", "do-alert-burn", "do-alert-use", "do-alert-labels", "do-alert-trace", "do-alert-book", "do-alert-exam"],
        "incident-drills": ["do-drill-cert", "do-drill-digest", "do-drill-disk", "do-drill-5xx", "do-drill-secret", "do-drill-write", "do-drill-exam"],
      };
      expect(devopsContent.units).toHaveLength(22);
      const lessons = devopsContent.units.flatMap((u) => u.lessons);
      expect(lessons).toHaveLength(123);
      const exams = lessons.filter((l) => l.isExam);
      expect(exams).toHaveLength(22);
      for (const e of exams) {
        expect(e.exercises.length).toBeGreaterThanOrEqual(6);
      }
      for (const lesson of lessons.filter((l) => !l.isExam)) {
        expect(lesson.exercises.length).toBeGreaterThanOrEqual(4);
      }
      expect(devopsContent.units.map((u) => u.slug)).toEqual([
        "git-workstation",
        "linux-base",
        "bash",
        "networks",
        "python-ops",
        "containers",
        "aws-survival",
        "iac",
        "ci",
        "kubernetes",
        "observability",
        "devsecops-gitops",
        "k8s-workloads",
        "traffic-identity",
        "gitops-delivery",
        "finops_cost",
        "supply_chain_builds",
        "policy_as_code",
        "data-plane",
        "alerts-runbooks",
        "incident-drills",
        "sre-capstone",
      ]);
      for (const u of devopsContent.units) {
        if (advanced.has(u.slug)) expect(u.lessons.map((l) => l.slug)).toEqual(advancedLessons[u.slug]);
        expect(u.lessons.some((l) => l.isExam)).toBe(true);
        const expectedNonExam = u.slug === "sre-capstone" ? 5 : advanced.has(u.slug) ? 6 : 4;
        expect(u.lessons.filter((l) => !l.isExam)).toHaveLength(expectedNonExam);
        for (const l of u.lessons) {
          expect(l.slug.length).toBeLessThanOrEqual(64);
          if (!advanced.has(u.slug)) {
            if (!l.isExam) expect(l.exercises.length).toBeGreaterThanOrEqual(4);
            continue;
          }
          expect([4, 5]).toContain(l.difficulty);
          expect(l.isFree).toBe(false);
          expect(l.exercises).toHaveLength(l.isExam ? 8 : 7);
          for (const exercise of l.exercises) {
            expect(exercise.promptUk.trim().length).toBeGreaterThan(0);
            expect(exercise.promptEn?.trim().length).toBeGreaterThan(0);
            if (exercise.type === "concept") {
              expect(exercise.bodyUk.trim().length).toBeGreaterThan(0);
              expect(exercise.bodyEn?.trim().length).toBeGreaterThan(0);
            } else {
              expect("explanationUk" in exercise && !!exercise.explanationUk?.trim()).toBe(true);
              expect("explanationEn" in exercise && !!exercise.explanationEn?.trim()).toBe(true);
            }
          }
          const types = l.exercises.map((e) => e.type);
          if (l.isExam) {
            expect(l.passThreshold).toBe(0.7);
            expect(types.filter((t) => t === "code_order").length).toBeGreaterThanOrEqual(2);
            expect(types.filter((t) => t === "code_read").length).toBeGreaterThanOrEqual(2);
          } else {
            expect(types[0]).toBe("concept");
            expect(types.filter((t) => t === "mcq").length).toBeLessThanOrEqual(2);
            expect(types.some((t) => t === "code_read" || t === "code_output")).toBe(true);
            expect(types.some((t) => t === "code_fill" || t === "code_order")).toBe(true);
            expect(types.some((t) => t === "match" || t === "comprehension")).toBe(true);
            if (u.slug === "incident-drills") {
              expect(types[1]).toBe("comprehension");
              expect(types[2]).toBe("code_order");
            }
          }
        }
      }
      const prompts = collectExercises(devopsContent).map((e) => e.promptEn).join("\n");
      expect(prompts).toContain("OIDC");
      expect(prompts).toContain("readiness probe");
      expect(prompts).toContain("cosign");
      expect(prompts).toContain("Argo CD");
      expect(prompts).toContain("error budget");
      for (const marker of ["cert-manager", "NetworkPolicy", "PITR", "burn rate", "image digest"]) {
        expect(JSON.stringify(devopsContent)).toContain(marker);
      }
      expect(lessons.filter((l) => !l.isExam).slice(0, 5).map((l) => l.slug)).toEqual([
        "do-ssh", "do-git-objects", "do-git-branch", "do-git-hooks", "do-distro",
      ]);
      const ciUnit = devopsContent.units.find((u) => u.slug === "ci");
      const ciText = ciUnit!.lessons
        .flatMap((l) => l.exercises)
        .map((e) => `${e.promptEn ?? ""}\n${"explanationEn" in e ? (e.explanationEn ?? "") : ""}`)
        .join("\n")
        .toLowerCase();
      expect(ciText).not.toContain("production");
      expect(ciText).not.toContain("deploy to");
      for (const ex of collectExercises(devopsContent)) {
        if (ex.type === "comprehension") {
          expect(ex.passage.trim().length).toBeGreaterThan(0);
          expect(ex.questions.length).toBeGreaterThan(0);
          for (const question of ex.questions) {
            expect(question.q.trim().length).toBeGreaterThan(0);
            expect(question.qEn?.trim().length).toBeGreaterThan(0);
            expect(question.correctIndex).toBeGreaterThanOrEqual(0);
            expect(question.correctIndex).toBeLessThan(question.options.length);
          }
        }
        if (ex.type === "code_order") {
          expect(ex.lines.length).toBe(ex.correct.length);
          expect([...ex.lines].sort()).toEqual([...ex.correct].sort());
        }
        if (ex.type === "mcq" || ex.type === "code_read" || ex.type === "code_output") {
          expect(ex.correctIndex).toBeGreaterThanOrEqual(0);
          expect(ex.correctIndex).toBeLessThan(
            (ex.type === "code_output" ? ex.options?.length : ex.options.length) ?? 0,
          );
        }
        if (ex.type === "match") {
          const rights = ex.pairs.map((p) => p.right);
          expect(new Set(rights).size).toBe(rights.length);
        }
      }
    });

    it("embedded_cpp volume", () => {
      expect(embeddedCppContent.units.length).toBeGreaterThanOrEqual(14);
      const lessons = embeddedCppContent.units.flatMap((u) => u.lessons);
      expect(lessons.length).toBeGreaterThanOrEqual(55);
      const exams = lessons.filter((l) => l.isExam);
      expect(exams.length).toBeGreaterThanOrEqual(14);
      for (const e of exams) {
        expect(e.exercises.length).toBeGreaterThanOrEqual(6);
      }
      expect(lessons.some((l) => l.isFree)).toBe(true);
      const slugs = embeddedCppContent.units.map((u) => u.slug);
      expect(slugs).toContain("miltech-intro");
      expect(slugs).toContain("miltech-checkpoint");
      expect(slugs).toContain("embedded-rtos");
      expect(slugs).toContain("uav-stack");
      expect(slugs).toContain("safety-reliability");
      expect(slugs).toContain("datalink-ops");
      expect(slugs).toContain("mission-autonomy");
      expect(slugs).toContain("systems-capstone");
      const allEx = collectExercises(embeddedCppContent);
      expect(allEx.filter((e) => e.type === "code_run").length).toBeGreaterThanOrEqual(15);
      expect(allEx.filter((e) => e.type === "code_project").length).toBeGreaterThanOrEqual(3);
    });
  });

  it("typescript course has units, lessons, and exams", () => {
    expect(typescriptContent.units.length).toBeGreaterThanOrEqual(6);
    const lessons = typescriptContent.units.flatMap((u) => u.lessons);
    expect(lessons.length).toBeGreaterThanOrEqual(15);
    const exams = lessons.filter((l) => l.isExam);
    expect(exams.length).toBeGreaterThanOrEqual(6);
    for (const e of exams) {
      expect(e.exercises.length).toBeGreaterThanOrEqual(4);
      expect(e.passThreshold ?? 0.7).toBeGreaterThanOrEqual(0.7);
    }
  });

  it("programming units have control exams", () => {
    for (const u of programmingContent.units) {
      const exam = u.lessons.find((l) => l.isExam);
      expect(exam).toBeTruthy();
      expect(exam!.exercises.length).toBeGreaterThanOrEqual(4);
    }
  });

  it("each course has units and lessons", () => {
    for (const c of courses) {
      expect(c.units.length).toBeGreaterThan(0);
      expect(c.titleUk.length).toBeGreaterThan(0);
      expect(c.titleEn.length).toBeGreaterThan(0);
      for (const u of c.units) {
        expect(u.lessons.length).toBeGreaterThan(0);
        expect(u.slug).toBeTruthy();
      }
    }
  });

  it("lesson slugs are unique within a course", () => {
    for (const c of courses) {
      const slugs = c.units.flatMap((u) => u.lessons.map((l) => l.slug));
      expect(new Set(slugs).size).toBe(slugs.length);
    }
  });

  it("exercise ids are unique within a course", () => {
    for (const c of courses) {
      const ids = collectExercises(c).map((e) => e.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  it("every exercise has a known type and id", () => {
    for (const c of courses) {
      for (const ex of collectExercises(c)) {
        expect(ex.id).toBeTruthy();
        expect(EXERCISE_TYPES.has(ex.type)).toBe(true);
      }
    }
  });

  it("EN gate: course / unit / lesson titles have titleEn", () => {
    for (const c of courses) {
      expect(c.titleEn.trim().length).toBeGreaterThan(0);
      for (const u of c.units) {
        expect(u.titleEn?.trim().length ?? 0).toBeGreaterThan(0);
        for (const l of u.lessons) {
          expect(l.titleEn?.trim().length ?? 0).toBeGreaterThan(0);
        }
      }
    }
  });

  it("EN gate: all course exercises with promptUk have promptEn", () => {
    for (const c of courses) {
      for (const ex of collectExercises(c)) {
        if (ex.promptUk?.trim()) {
          expect(
            (ex as { promptEn?: string }).promptEn?.trim().length ?? 0,
            `${c.slug}/${ex.id}`,
          ).toBeGreaterThan(0);
        }
      }
    }
  });

  it("mcq / logic / code_read have valid correctIndex", () => {
    for (const c of courses) {
      for (const ex of collectExercises(c)) {
        if (ex.type === "mcq" || ex.type === "logic_puzzle" || ex.type === "code_read") {
          expect(ex.options.length).toBeGreaterThan(1);
          expect(ex.correctIndex).toBeGreaterThanOrEqual(0);
          expect(ex.correctIndex).toBeLessThan(ex.options.length);
        }
        if (ex.type === "code_output" && ex.options) {
          expect(ex.correctIndex).toBeGreaterThanOrEqual(0);
          expect(ex.correctIndex!).toBeLessThan(ex.options.length);
        }
      }
    }
  });

  it("typing lessons include text", () => {
    const typing = collectExercises(typingContent).filter((e) => e.type === "typing");
    expect(typing.length).toBeGreaterThan(10);
    for (const t of typing) {
      if (t.type === "typing") expect(t.text.length).toBeGreaterThan(0);
    }
  });

  it("all lessons accessible: every course has at least 5 lessons", () => {
    const MIN_LESSONS = 5;
    for (const c of courses) {
      const all = c.units.flatMap((u) => u.lessons);
      expect(all.length, `${c.slug} lessons`).toBeGreaterThanOrEqual(MIN_LESSONS);
    }
  });

  it("help surface: free-path drills expose hint or explanation", () => {
    const CODE_DRILLS = new Set(["code_fill", "code_run", "code_project", "code_output"]);
    const LANG_DRILLS = new Set(["fill_blank", "translate", "mcq"]);

    function hasHelp(e: Exercise): boolean {
      const x = e as {
        hints?: unknown;
        hintUk?: string;
        hintEn?: string;
        explanationUk?: string;
        explanationEn?: string;
        promptUk?: string;
        promptEn?: string;
      };
      return Boolean(
        (Array.isArray(x.hints) && x.hints.length > 0) ||
          x.hintUk ||
          x.hintEn ||
          x.explanationUk ||
          x.explanationEn ||
          (x.promptUk && x.promptEn),
      );
    }

    // Programming starter path: code drills with bilingual prompt and/or explanation
    {
      const starterLessons = programmingContent.units
        .flatMap((u) => u.lessons)
        .filter((l) => !l.isExam)
        .slice(0, 10);
      const drills = starterLessons.flatMap((l) => l.exercises).filter((e) => CODE_DRILLS.has(e.type));
      expect(drills.length).toBeGreaterThan(0);
      const withHelp = drills.filter(hasHelp);
      expect(withHelp.length / drills.length).toBeGreaterThanOrEqual(0.5);
      // At least some code drills have post-answer explanation (deeper help)
      const withExplain = drills.filter(
        (e) =>
          Boolean((e as { explanationUk?: string }).explanationUk) ||
          Boolean((e as { hintUk?: string }).hintUk),
      );
      expect(withExplain.length).toBeGreaterThanOrEqual(3);
    }

    // English starter path: bilingual prompts on language drills
    {
      const starterLessons = englishContent.units
        .flatMap((u) => u.lessons)
        .filter((l) => !l.isExam)
        .slice(0, 5);
      const drills = starterLessons.flatMap((l) => l.exercises).filter((e) => LANG_DRILLS.has(e.type));
      expect(drills.length).toBeGreaterThan(0);
      expect(drills.filter(hasHelp).length / drills.length).toBeGreaterThanOrEqual(0.5);
    }
  });

  it("core starter path lessons have bilingual titles and ≥1 exercise", () => {
    for (const slug of ["english", "programming", "chess"] as const) {
      const c = courses.find((x) => x.slug === slug)!;
      const starter = c.units
        .flatMap((u) => u.lessons)
        .filter((l) => !l.isExam)
        .slice(0, 5);
      expect(starter.length).toBeGreaterThanOrEqual(5);
      for (const l of starter) {
        expect(l.titleUk.trim().length).toBeGreaterThan(0);
        expect(l.titleEn?.trim().length ?? 0).toBeGreaterThan(0);
        expect(l.exercises.length).toBeGreaterThanOrEqual(1);
      }
    }
  });

  it("typing has EN unit titles and daily-drills unit", () => {
    expect(typingContent.units.some((u) => u.slug === "daily-drills")).toBe(true);
    expect(typingContent.units[0]!.titleEn).toBe("Home row");
    for (const u of typingContent.units) {
      expect(u.titleEn?.trim().length ?? 0).toBeGreaterThan(0);
    }
  });

  it("programming includes map/filter lesson", () => {
    const lessons = programmingContent.units.flatMap((u) => u.lessons);
    const map = lessons.find((l) => l.slug === "js-map-filter");
    expect(map).toBeTruthy();
    expect(map!.exercises.length).toBeGreaterThanOrEqual(3);
  });

  it("sql includes NULL coalesce lesson", () => {
    const lessons = sqlFundamentalsContent.units.flatMap((u) => u.lessons);
    expect(lessons.some((l) => l.slug === "sqlf-null-coalesce")).toBe(true);
  });

  it("english meetings unit + node/express practice lessons", () => {
    expect(englishContent.units.some((u) => u.slug === "meetings-phone")).toBe(true);
    const nodeLessons = nodeFundamentalsContent.units.flatMap((u) => u.lessons);
    expect(nodeLessons.some((l) => l.slug === "nf-json-errors")).toBe(true);
    expect(expressFundamentalsContent.units.some((u) => u.slug === "json-body")).toBe(true);
    const jsonUnit = expressFundamentalsContent.units.find((u) => u.slug === "json-body")!;
    expect(jsonUnit.lessons.some((l) => l.isExam)).toBe(true);
  });

  it("wave 169 practice lessons exist", () => {
    const ts = typescriptContent.units.flatMap((u) => u.lessons);
    expect(ts.some((l) => l.slug === "tsc-pick-required")).toBe(true);
    const qa = qaTheoryContent.units.flatMap((u) => u.lessons);
    expect(qa.some((l) => l.slug === "qt-df-report-practice")).toBe(true);
    const css = cssLayoutContent.units.flatMap((u) => u.lessons);
    expect(css.some((l) => l.slug === "cl-flex-gap-center")).toBe(true);
  });

  it("wave 170 practice lessons + flashcard decks", () => {
    const chessLessons = chessContent.units.flatMap((u) => u.lessons);
    expect(chessLessons.some((l) => l.slug === "opposition-basics")).toBe(true);
    const logicLessons = logicContent.units.flatMap((u) => u.lessons);
    expect(logicLessons.some((l) => l.slug === "ded-0")).toBe(true);
    const htmlLessons = htmlSemanticsContent.units.flatMap((u) => u.lessons);
    expect(htmlLessons.some((l) => l.slug === "hs-doc-semantics-intro")).toBe(true);
    expect(FLASHCARD_DECKS.some((d) => d.slug === "english-meetings")).toBe(true);
    expect(FLASHCARD_DECKS.some((d) => d.slug === "sql-oracle-071")).toBe(true);
  });

  it("exercise types include only known set (no silent unknown)", () => {
    for (const c of courses) {
      for (const ex of collectExercises(c)) {
        expect(EXERCISE_TYPES.has(ex.type), `${c.slug}/${ex.id} type=${ex.type}`).toBe(
          true,
        );
      }
    }
  });

  it("chess puzzles include fen + solution", () => {
    const puzzles = collectExercises(chessContent).filter((e) => e.type === "chess_puzzle");
    expect(puzzles.length).toBeGreaterThan(0);
    for (const p of puzzles) {
      if (p.type === "chess_puzzle") {
        expect(p.fen.split(" ").length).toBeGreaterThanOrEqual(4);
        expect(p.solutionSans.length).toBeGreaterThan(0);
      }
    }
  });

  it("programming path has expected units and volume", () => {
    const slugs = programmingContent.units.map((u) => u.slug);
    expect(slugs).toEqual([...PROGRAMMING_UNIT_ORDER]);
    const lessons = programmingContent.units.flatMap((u) => u.lessons);
    expect(lessons.length).toBeGreaterThanOrEqual(20);
    const free = lessons.filter((l) => l.isFree);
    expect(free.length).toBeGreaterThanOrEqual(5);
    const codeEx = collectExercises(programmingContent).filter((e) =>
      ["code_read", "code_output", "code_fill", "code_order", "code_project"].includes(
        e.type,
      ),
    );
    expect(codeEx.length).toBeGreaterThan(10);
  });

  it("code_fill exercises have accepted answers", () => {
    for (const ex of collectExercises(programmingContent)) {
      if (ex.type === "code_fill") {
        expect(ex.accepted.length).toBeGreaterThan(0);
        expect(ex.code.includes("___") || ex.code.length > 0).toBe(true);
      }
      if (ex.type === "code_order") {
        expect(ex.lines.length).toBe(ex.correct.length);
        expect(ex.correct.length).toBeGreaterThan(1);
      }
      if (ex.type === "code_project") {
        expect(ex.files.length).toBeGreaterThanOrEqual(2);
        expect(ex.checks.length).toBeGreaterThan(0);
        for (const ch of ex.checks) {
          expect(ex.files.some((f) => f.id === ch.fileId)).toBe(true);
          expect(ch.contains.length).toBeGreaterThan(0);
        }
      }
    }
  });

  it("includes several code_project mini lessons", () => {
    const projects = collectExercises(programmingContent).filter(
      (e) => e.type === "code_project",
    );
    expect(projects.length).toBeGreaterThanOrEqual(6);
    const lessons = programmingContent.units.flatMap((u) => u.lessons);
    const miniSlugs = lessons
      .filter((l) => l.slug.includes("mini"))
      .map((l) => l.slug);
    expect(miniSlugs).toEqual(expect.arrayContaining([...PROGRAMMING_MINI_SLUGS]));
    expect(miniSlugs.length).toBeGreaterThanOrEqual(PROGRAMMING_MINI_SLUGS.length);
  });

  it("full-stack curriculum expansion: 7 new courses + unit counts + exams + free lessons + ForgeBoard milestones", () => {
    const expectedNew: Array<[CourseContent, number, string]> = [
      [softwareTestingContent, 9, "st-forgeboard-suite-lab"],
      [postgresqlAppsContent, 9, "pg-forgeboard-db-lab"],
      [gitWorkflowsContent, 8, "gw-forgeboard-conflict-lab"],
      [webSecurityContent, 9, "ws-forgeboard-security-lab"],
      [aiDevelopmentContent, 10, "ai-forgeboard-review-lab"],
      [nextjsFullstackContent, 10, "nx-forgeboard-app-lab"],
      [appliedAlgorithmsContent, 9, "aa-forgeboard-perf-lab"],
    ];
    for (const [course, unitCount, labSlug] of expectedNew) {
      expect(course.units.length, course.slug).toBe(unitCount);
      for (const u of course.units) {
        expect(u.lessons.some((l) => l.isExam), `${course.slug}/${u.slug}`).toBe(true);
      }
      const allLessons = course.units.flatMap((u) => u.lessons);
      expect(allLessons.some((l) => l.slug === labSlug && !l.isExam), `${course.slug}/${labSlug}`).toBe(
        true,
      );
    }

    const expectedExistingLabs: Array<[CourseContent, string]> = [
      [htmlSemanticsContent, "hs-forgeboard-a11y-lab"],
      [jsFundamentalsContent, "jsf-forgeboard-board-lab"],
      [typescriptContent, "tsc-forgeboard-models-lab"],
      [reactFundamentalsContent, "rf-forgeboard-client-lab"],
      [expressFundamentalsContent, "ef-forgeboard-api-lab"],
      [devopsContent, "do-forgeboard-delivery-lab"],
    ];
    for (const [course, labSlug] of expectedExistingLabs) {
      const allLessons = course.units.flatMap((u) => u.lessons);
      expect(allLessons.some((l) => l.slug === labSlug && !l.isExam), `${course.slug}/${labSlug}`).toBe(
        true,
      );
    }
  });

  it("AI skills stack: 5 deep tracks + ai_coder_control unit integrity", () => {
    const expectedAiTracks: Array<[CourseContent, number]> = [
      [pythonForAiContent, 10],
      [agenticSystemsContent, 10],
      [llmopsContent, 10],
      [aiSecurityContent, 10],
      [aiProductContent, 9],
    ];
    for (const [course, unitCount] of expectedAiTracks) {
      expect(course.units.length, course.slug).toBe(unitCount);
      for (const u of course.units) {
        expect(u.lessons.filter((l) => !l.isExam).length, `${course.slug}/${u.slug} non-exam`).toBeGreaterThanOrEqual(2);
        expect(u.lessons.filter((l) => l.isExam).length, `${course.slug}/${u.slug} exam`).toBe(1);
      }
      for (const ex of collectExercises(course)) {
        if (ex.type === "code_order") {
          expect(ex.lines.length, `${course.slug}/${ex.id}`).toBe(ex.correct.length);
          expect([...ex.lines].sort(), `${course.slug}/${ex.id}`).toEqual([...ex.correct].sort());
        }
        if (ex.type === "match") {
          const rights = ex.pairs.map((p) => p.right);
          expect(new Set(rights).size, `${course.slug}/${ex.id}`).toBe(rights.length);
        }
        if (ex.type === "code_fill") {
          expect(ex.accepted.length, `${course.slug}/${ex.id}`).toBeGreaterThan(0);
          expect(ex.code.includes("___"), `${course.slug}/${ex.id}`).toBe(true);
        }
      }
    }

    const coderControlUnit = aiDevelopmentContent.units.find((u) => u.slug === "ai_coder_control");
    expect(coderControlUnit).toBeTruthy();
    expect(coderControlUnit!.lessons.filter((l) => !l.isExam)).toHaveLength(2);
    expect(coderControlUnit!.lessons.filter((l) => l.isExam)).toHaveLength(1);
  });
});

describe("deep-learning units (SPEC 90/91)", () => {
  const wired: [CourseContent, string][] = [
    [jsFundamentalsContent, "closures_event_loop"],
    [typescriptContent, "advanced_types"],
    [sqlFundamentalsContent, "cte-performance"],
    [englishContent, "learning-skills"],
  ];

  it("new units are wired into their courses", () => {
    for (const [course, slug] of wired) {
      expect(course.units.map((u) => u.slug), course.slug).toContain(slug);
    }
  });

  it("every non-exam lesson opens with a bilingual concept card; exams have none", () => {
    for (const [course, slug] of wired) {
      const u = course.units.find((x) => x.slug === slug)!;
      for (const l of u.lessons) {
        if (l.isExam) {
          expect(l.exercises.some((e) => e.type === "concept"), l.slug).toBe(false);
          expect(l.exercises.length).toBeGreaterThanOrEqual(4);
          continue;
        }
        const first = l.exercises[0]!;
        expect(first.type, `${course.slug}/${l.slug}`).toBe("concept");
        if (first.type === "concept") {
          expect(first.bodyUk.length).toBeGreaterThan(40);
          expect(first.bodyEn?.length ?? 0).toBeGreaterThan(40);
          if (first.check) {
            expect(first.check.correctIndex).toBeLessThan(first.check.options.length);
            expect(first.check.qEn).toBeTruthy();
          }
        }
        expect(l.exercises.length).toBeGreaterThanOrEqual(4);
      }
    }
  });

  it("code_order / order_words in new units are permutations", () => {
    for (const [course, slug] of wired) {
      const u = course.units.find((x) => x.slug === slug)!;
      for (const ex of u.lessons.flatMap((l) => l.exercises)) {
        if (ex.type === "code_order") {
          expect([...ex.lines].sort()).toEqual([...ex.correct].sort());
        }
        if (ex.type === "order_words") {
          expect([...ex.words].sort()).toEqual([...ex.correct].sort());
        }
      }
    }
  });
});

describe("explain exercises (SPEC 92)", async () => {
  const { gradeExercise } = await import("@eduforge/shared");
  it("sample answers pass their own rubric; empty answers fail", () => {
    let n = 0;
    for (const c of courses) {
      for (const ex of collectExercises(c)) {
        if (ex.type !== "explain") continue;
        n += 1;
        expect(ex.keyIdeas.length, ex.id).toBeGreaterThan(0);
        for (const sample of [ex.sampleAnswerUk, ex.sampleAnswerEn]) {
          if (!sample) continue;
          expect(gradeExercise(ex, { text: sample }).correct, `${ex.id}: ${sample}`).toBe(true);
        }
        expect(gradeExercise(ex, { text: "" }).correct).toBe(false);
      }
    }
    expect(n).toBeGreaterThanOrEqual(5);
  });
});

describe("QA exercise localization", async () => {
  const { localizeMatchPairs } = await import("@eduforge/shared");

  it("keeps translated match labels attached to their canonical answers", () => {
    const exercises = collectExercises(qaTheoryContent);
    const ids = ["qt-f6", "qt-art-1", "qt-art-6", "qt-art-8", "qt-art-11", "qt-art-14", "qt-art-15", "qt-bb8", "qt-st2", "qt-art-20", "qt-art-23", "qt-art-24", "qt-df-p4", "qt-df7", "qt-art-27", "qa-scen-2", "qa-scen-3", "qa-scen-5", "qa-scen-8", "qa-scen-10", "qt-rpr2"];
    for (const id of ids) {
      const ex = exercises.find((item) => item.id === id);
      expect(ex?.type, id).toBe("match");
      if (!ex || ex.type !== "match") throw new Error(`Missing match: ${id}`);
      expect(ex.pairsEn?.length, id).toBe(ex.pairs.length);
      const uk = localizeMatchPairs("uk", ex);
      const en = localizeMatchPairs("en", ex);
      for (let i = 0; i < ex.pairs.length; i++) {
        expect({ left: en[i]!.left, right: en[i]!.right }, id).toEqual(ex.pairs[i]);
        expect({ left: uk[i]!.labelLeft, right: uk[i]!.labelRight }, id).toEqual(ex.pairs[i]);
        expect({ left: en[i]!.labelLeft, right: en[i]!.labelRight }, id).toEqual(ex.pairsEn![i]);
        expect(en[i]!.labelLeft + en[i]!.labelRight, id).not.toMatch(/[А-Яа-яІіЇїЄєҐґ]/u);
      }
    }
  });

  it("aligns localized report sections with their canonical order values", () => {
    const ex = collectExercises(qaTheoryContent).find((item) => item.id === "qt-rpr3");
    expect(ex?.type).toBe("code_order");
    if (!ex || ex.type !== "code_order") throw new Error("Missing report order exercise");
    expect(ex.linesUk).toEqual([
      "Надати передумови та кроки відтворення",
      "Порівняти очікуваний і фактичний результат",
      "Вказати тяжкість і вплив",
      "Зафіксувати середовище: версію, браузер, ОС та роль",
    ]);
    expect(ex.lines.map((line) => ex.correct.indexOf(line))).toEqual([1, 2, 3, 0]);
  });
});

describe("js_fundamentals prompt quality (SPEC 92)", () => {
  it("exercises have distinct, descriptive UK and EN prompts", () => {
    for (const u of jsFundamentalsContent.units) {
      for (const l of u.lessons) {
        for (const ex of l.exercises) {
          if (ex.type === "code_project" || ex.type === "concept" || ex.type === "explain") continue;
          expect(ex.promptUk, ex.id).not.toBe(ex.promptEn);
          expect(ex.promptUk.length, ex.id).toBeGreaterThanOrEqual(12);
          expect((ex.promptEn ?? "").length, ex.id).toBeGreaterThanOrEqual(12);
        }
      }
    }
  });
});


describe("new and extended deep tracks (learning-improvements)", () => {
  it("keeps English choices aligned in the assembled applied-track courses", () => {
    for (const course of [
      goFundamentalsContent,
      frontendPerformanceContent,
      restApiDesignContent,
      browserWebApisContent,
      webAccessibilityContent,
    ]) {
      for (const unit of course.units) {
        for (const lesson of unit.lessons) {
          for (const exercise of lesson.exercises) {
            if (exercise.type !== "mcq" && exercise.type !== "code_read") continue;
            expect(exercise.optionsEn, exercise.id).toHaveLength(exercise.options.length);
            for (const option of exercise.optionsEn ?? []) {
              expect(option.trim(), exercise.id).not.toBe("");
              expect(option, exercise.id).not.toMatch(/[\u0400-\u04ff]/u);
            }
          }
        }
      }
    }
  });

  it("applied capstones teach before four-question transfer exams", () => {
    for (const course of [
      goFundamentalsContent,
      webAccessibilityContent,
      restApiDesignContent,
      frontendPerformanceContent,
      browserWebApisContent,
    ]) {
      const applied = course.units.at(-1)!;
      expect(applied.lessons.length, course.slug).toBeGreaterThanOrEqual(3);
      const control = applied.lessons.at(-1)!;
      const taughtLessons = applied.lessons.slice(0, -1);
      for (const taught of taughtLessons) {
        expect(taught.isExam, taught.slug).not.toBe(true);
        expect(taught.exercises[0]?.type, taught.slug).toBe("concept");
        expect(taught.exercises.length, taught.slug).toBeGreaterThanOrEqual(4);
      }
      expect(control.isExam, control.slug).toBe(true);
      expect(control.exercises, control.slug).toHaveLength(4);
      const taughtPrompts = new Set(taughtLessons.flatMap((row) => row.exercises.map((ex) => ex.promptUk)));
      for (const exercise of control!.exercises) {
        expect(taughtPrompts.has(exercise.promptUk), exercise.id).toBe(false);
      }
    }
  });

  it("REST API Design has 29 bilingual lessons across 7 units", () => {
    expect(restApiDesignContent.units).toHaveLength(7);
    const lessons = restApiDesignContent.units.flatMap((u) => u.lessons);
    expect(lessons).toHaveLength(29);
    expect(lessons.filter((l) => l.isExam)).toHaveLength(7);
    for (const l of lessons) {
      expect(l.titleUk.trim().length).toBeGreaterThan(0);
      expect(l.titleEn?.trim().length ?? 0).toBeGreaterThan(0);
    }
  });

  it("Frontend Performance and Browser Web APIs have 29 bilingual lessons each", () => {
    for (const c of [frontendPerformanceContent, browserWebApisContent]) {
      expect(c.units, c.slug).toHaveLength(7);
      const lessons = c.units.flatMap((u) => u.lessons);
      expect(lessons, c.slug).toHaveLength(29);
      expect(lessons.filter((l) => l.isExam), c.slug).toHaveLength(7);
      for (const l of lessons) {
        expect(l.titleUk.trim().length).toBeGreaterThan(0);
        expect(l.titleEn?.trim().length ?? 0).toBeGreaterThan(0);
      }
    }
  });

  it("Electrical Engineering has 60 units, 360 lessons, and 10-task exams", () => {
    expect(electricalEngineeringContent.units).toHaveLength(60);
    const lessons = electricalEngineeringContent.units.flatMap((u) => u.lessons);
    expect(lessons).toHaveLength(360);
    const exams = lessons.filter((l) => l.isExam);
    expect(exams).toHaveLength(60);

    for (const unit of electricalEngineeringContent.units) {
      expect(unit.lessons).toHaveLength(6);
      const exam = unit.lessons[5];
      expect(exam?.isExam).toBe(true);
      const formA = exam?.exercises.filter((e) => e.examVariant === "A") ?? [];
      const formB = exam?.exercises.filter((e) => e.examVariant === "B") ?? [];
      expect(formA, unit.slug).toHaveLength(10);
      expect(formB, unit.slug).toHaveLength(10);
      for (const form of [formA, formB]) {
        expect(form.filter((e) => e.type === "mcq").length, unit.slug).toBeLessThanOrEqual(4);
        expect(form.some((e) => e.type === "concept" || e.type === "explain"), unit.slug).toBe(false);
      }
    }

    // Projects 58, 59, 60 have 1.0 passThreshold
    const projectUnits = electricalEngineeringContent.units.slice(57, 60);
    for (const pu of projectUnits) {
      const exam = pu.lessons[5];
      expect(exam?.passThreshold).toBe(1.0);
    }
  });

  it("electrical engineering lessons are original version-2 instruction", () => {
    const banned = /коефіцієнті 1\.5|factor 1\.5|базовому значенні|Частина \d|Part \d/i;
    const bodies = new Set<string>();
    for (const unit of electricalEngineeringContent.units) {
      expect(unit.titleUk, unit.slug).not.toMatch(banned);
      expect(unit.titleEn, unit.slug).not.toMatch(banned);
      for (const lesson of unit.lessons) {
        expect(lesson.contentVersion, lesson.slug).toBe(2);
        expect(lesson.titleUk, lesson.slug).not.toMatch(banned);
        expect(lesson.titleEn ?? "", lesson.slug).not.toMatch(banned);
        if (lesson.isExam) continue;
        const concept = lesson.exercises.find((e) => e.type === "concept");
        const explain = lesson.exercises.find((e) => e.type === "explain");
        const checks = lesson.exercises.filter((e) => e.type !== "concept" && e.type !== "explain");
        expect(concept, lesson.slug).toBeTruthy();
        expect(explain, lesson.slug).toBeTruthy();
        expect(checks.length, lesson.slug).toBeGreaterThanOrEqual(3);
        expect(new Set(checks.map((e) => e.type)).size, lesson.slug).toBeGreaterThanOrEqual(2);
        const body = "bodyUk" in (concept ?? {}) ? String((concept as { bodyUk?: string }).bodyUk ?? "") : "";
        expect(body.length, lesson.slug).toBeGreaterThan(400);
        expect(bodies.has(body), lesson.slug).toBe(false);
        bodies.add(body);
        expect(body, lesson.slug).not.toMatch(banned);
        if (unit.slug === "ee-01-matter-charge") {
          const blob = JSON.stringify(lesson);
          expect(blob, lesson.slug).not.toMatch(/Ом|Ohm|Кірхгоф|Kirchhoff/);
        }
        for (const ex of lesson.exercises) {
          expect(ex.id, lesson.slug).toMatch(/v2/);
          expect(ex.contentVersion, ex.id).toBe("2");
          if (ex.promptEn) expect(ex.promptUk, ex.id).not.toBe(ex.promptEn);
        }
      }
    }
  });
});
