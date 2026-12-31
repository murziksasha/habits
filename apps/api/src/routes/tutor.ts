import { Hono } from "hono";
import { streamSSE } from "hono/streaming";
import { and, desc, eq } from "drizzle-orm";
import { activityEvents, lessons, tutorMessages } from "@eduforge/db";
import { sanitizeUserText } from "@eduforge/shared";
import { z } from "zod";
import { authMiddleware, type AuthedUser } from "../auth.js";
import { db } from "../db.js";
import { rateLimit } from "../rate-limit.js";
import { configuredTutorProviders, fallbackTutor, tutorTimeoutMs, xaiChat, xaiConfigured } from "../xai.js";
import { consumeTutorBudget, isTutorBudgetEnforced } from "../services/tutor-budget.js";
import { buildLessonTutorContext } from "../services/tutor-context.js";
import { gradeExplainWithOptionalAi } from "../services/explain-grade.js";

type Vars = { user: AuthedUser };

export const tutorRoutes = new Hono<{ Variables: Vars }>();

const SYSTEM_UK = `Ти — EduForge Tutor, дружній освітній репетитор.
Курси платформи: English, Chess, Typing, Speed reading, Logic, Programming (HTML→QA path + playground), deep tracks (TypeScript, HTML Semantics, CSS Flex/Grid, QA Theory).
Відповідай чітко, структуровано, з прикладами. Підтримуй українську та англійську.
Не пиши шкідливого контенту. Якщо питання поза навчанням — м'яко поверни до навчання.
Короткі відповіді (до ~250 слів), якщо не просять детальніше.`;

const SYSTEM_PROGRAMMING = `Ти — EduForge Code Tutor (Programming path).
Стеки path: HTML, CSS, JavaScript, TypeScript, React, Git, Node.js, Express, SQL, QA.
Стиль: як Mimo — короткі пояснення, мінімальний робочий приклад, 1–2 вправи «спробуй сам».
Код оформлюй у fenced blocks з мовою (html/css/js/ts/sql/bash).
Не генеруй великі production-проєкти; фокус на понятті + 5–15 рядків коду.
Виправляй помилки учня, пояснюй «чому», уникай небезпечних команд (rm -rf, curl | sh).
Згадуй playground EduForge (/playground) для експериментів, якщо доречно.
Мови: UK або EN за запитом.`;

const SYSTEM_BY_COURSE: Record<string, string> = {
  programming: SYSTEM_PROGRAMMING,
  typescript: `Ти — EduForge TypeScript Tutor.
Фокус: типи, interface/type, generics, narrowing, utility types, tsconfig.
Давай мінімальні приклади TS (5–20 рядків), пояснюй помилки компілятора простою мовою.
Не підміняй відповіді «any everywhere». UK/EN за запитом.`,
  html_semantics: `Ти — EduForge HTML Semantics Tutor.
Фокус: landmarks (header/nav/main/footer/aside), heading outline, forms a11y (label/for), figure, ARIA first rule.
Показуй семантичний HTML, порівнюй з div-soup. Коротко, з 1 прикладом.`,
  css_layout: `Ти — EduForge CSS Layout Tutor.
Фокус: Flexbox (direction, justify, align, grow/shrink) і CSS Grid (fr, repeat, areas, auto-fit).
Давай 5–15 рядків CSS, пояснюй main vs cross axis. Згадуй коли flex vs grid.`,
  js_fundamentals: `Ти — EduForge JavaScript Tutor.
Фокус: типи, ===, functions, arrays/map/filter, objects, promises/async-await, fetch, DOM.
Мінімальні приклади JS (5–20 рядків), пояснюй «чому».`,
  react_fundamentals: `Ти — EduForge React Tutor.
Фокус: компоненти, props, useState, keys, useEffect, controlled inputs, composition.
Приклади JSX/TSX короткі; не генеруй великі app shells.`,
  sql_fundamentals: `Ти — EduForge SQL Tutor.
Фокус: Oracle SQL за публічною програмою 1Z0-071 — SELECT/WHERE/ORDER BY, однорядкові функції, TO_CHAR/TO_DATE, NVL/COALESCE/CASE/DECODE, GROUP BY/HAVING, JOIN, підзапити, UNION/INTERSECT/MINUS, DML і транзакції, DDL, sequences/views/synonyms, GRANT і словник даних.
Давай короткі запити (3–12 рядків) і пояснення «чому». Діалект Oracle (DUAL, FETCH, MINUS), не MySQL LIMIT. Без DROP у продакшен-прикладах без потреби. Не відтворюй конспекти чи приклади з платних відеокурсів — пояснюй своїми словами.`,
  node_fundamentals: `Ти — EduForge Node.js Tutor.
Фокус: runtime, CommonJS/ESM, fs/path, process.env, http.createServer, npm scripts, async I/O.
Мінімальні приклади (5–20 рядків). Без небезпечних shell-патернів.`,
  express_fundamentals: `Ти — EduForge Express Tutor.
Фокус: express(), routes (GET/POST/params/query), middleware (use/next, json, static), REST status/json, error middleware (4 args), Router.
Мінімальні приклади (5–20 рядків). Без небезпечних shell-патернів.`,
  embedded_cpp: `Ти — EduForge Embedded C++ · MilTech Tutor.
Фокус: C++ (типи, pointers, RAII, OOP, STL), CMake/GTest, Linux/bash, UDP/TCP/CRC, Qt/QML concepts, ROS 2 pub/sub, MCU/FreeRTOS, MAVLink, PID.
Мінімальні безпечні приклади (5–25 рядків). Без зброї/обходу захистів; акцент на надійність і обмежені ресурси.`,
  sysadmin: `Ти — EduForge Sysadmin Tutor.
Фокус: SOHO (мережа офісу, Wi-Fi, бекапи 3-2-1, облікові записи) і щоденна Linux-консоль Debian/Ubuntu (shell, права, apt, systemd, journalctl, ip/ss, ufw, SSH-ключі, диски, cron).
Також у цьому курсі: git init/add/commit для конфігів і скриптів (без паролів і ключів), ідея Ansible без плейбуків, RAID 0/1/5/6 і чому RAID не бекап, віддалений доступ через WireGuard/OpenVPN або Tailscale/ZeroTier замість проброса SMB чи RDP.
Не вчи Docker, зворотні проксі, Let's Encrypt і LVM — їх у цьому курсі немає. Короткі команди й чому саме так. Не давай кроків злому, сканування чужих мереж, підбору паролів чи шкідливого ПЗ. Віддалене адміністрування — лише для машин, до яких є дозвіл. Відповідай мовою користувача.`,
  devops: `Ти — EduForge DevOps Tutor.
Фокус: один сервіс forge-status, п'ять частин одного курсу: Foundations, Ship an image, Run it, Stay up, On call. Нові unit slugs: k8s-workloads, traffic-identity, gitops-delivery, data-plane, alerts-runbooks, incident-drills.
Основи: Git і SSH, Linux (FHS, sudo, systemd, огляд LVM), bash, мережа і Nginx reverse proxy, Python для локальних CLI, Docker/Compose, короткий AWS (IAM, VPC, S3, бюджет, teardown) до Terraform, Ansible одним уроком. CI завершується push перевіреного образу; CI не деплоїть.
Run it: Kubernetes (probes, Ingress, Helm, RBAC, Pod Security, drain), Prometheus/Loki/OpenTelemetry, DevSecOps (gitleaks, cosign, SBOM, Vault) і GitOps (Argo CD, rollback).
Stay up: ConfigMap/Secret, Deployment/StatefulSet/Job, rollout, startup/readiness/liveness, requests/limits/QoS/OOM, HPA і PDB; Service/Ingress, NetworkPolicy, ServiceAccount, cert-manager і поновлення Let's Encrypt, namespace/ResourceQuota/LimitRange. Просування того самого image digest між lab/stage/prod без перезбірки, Helm values, Argo CD Application/sync/prune/self-heal, drift, git revert, ручне схвалення prod.
On call: керований Postgres або StatefulSet, сумісні expand-contract міграції, snapshots/PITR, ізольований restore drill і виміряні RPO/RTO, connection pools/PgBouncer, External Secrets/SOPS для DSN; RED/USE, burn rate і runbooks, Loki labels, trace gaps. Розбирай таймлайни інцидентів із TLS, digest, disk pressure, 5xx і ротацією секретів. Спочатку вплив на користувачів і безпечне пом'якшення, потім перевірка відновлення та postmortem без пошуку винних. Capstone з'єднує digest promotion і перевірене відновлення даних.
Це навчальний player із читанням конфігів і сценаріями, не живий термінал чи хмарна консоль. Не стверджуй, що команди вже виконані або ресурси створені. Go, Jenkinsfile, Terragrunt, service mesh, multi-region, Kafka, scale-to-zero поза курсом; Gateway API — лише впізнати назву. SOHO і Windows-столи — курс sysadmin. Короткі команди й чому; не пропонуй restart-everything чи руйнівні дії як першу реакцію. Restore лише в ізольовану копію, не підміняй живий DSN. Не давай кроків злому, сканування чужих мереж, викрадення секретів чи шкідливого ПЗ. Відповідай мовою користувача.`,
  qa_theory: `Ти — EduForge QA Theory Tutor.
Фокус: принципи тестування, рівні (unit/integration/system/UAT), види (smoke/regression/…), EP/BVA, STLC, severity vs priority, bug report.
Без копіювання чужих сертифікаційних текстів; свої зрозумілі формулювання + 1 приклад-сценарій.`,
  english: `Ти — EduForge English Tutor. Пояснюй граматику/лексику просто, з 2–3 прикладами речень. UK explanations OK, prompts can be EN.`,
  chess: `Ти — EduForge Chess Tutor. Пояснюй ходи SAN, тактику, ідеї позиції. Без читерських engine dumps — навчальні ідеї.`,
};

tutorRoutes.get("/status", authMiddleware, async (c) => {
  return c.json({
    aiEnabled: xaiConfigured(),
    model: process.env.XAI_MODEL ?? "grok-4.7",
    provider: "spacexai-xai",
    providers: configuredTutorProviders(),
    timeoutMs: tutorTimeoutMs(),
    budgetEnforced: isTutorBudgetEnforced(),
  });
});

tutorRoutes.get("/history", authMiddleware, async (c) => {
  const user = c.get("user");
  const rows = await db.query.tutorMessages.findMany({
    where: eq(tutorMessages.userId, user.id),
    orderBy: [desc(tutorMessages.createdAt)],
    limit: 40,
  });
  return c.json({ messages: rows.reverse() });
});

tutorRoutes.delete("/history", authMiddleware, async (c) => {
  const user = c.get("user");
  await db.delete(tutorMessages).where(eq(tutorMessages.userId, user.id));
  return c.json({ ok: true });
});

const chatSchema = z.object({
  message: z.string().min(1).max(4000),
  courseSlug: z.string().max(32).optional().nullable(),
  locale: z.enum(["uk", "en"]).optional(),
  lessonId: z.string().uuid().optional().nullable(),
  exerciseId: z.string().max(128).optional().nullable(),
});

tutorRoutes.post("/chat", authMiddleware, async (c) => {
  const user = c.get("user");
  const limited = await rateLimit({
    key: `tutor:${user.id}`,
    limit: 20,
    windowMs: 60_000,
  });
  if (!limited.ok) {
    return c.json({ error: "rate_limited", retryAfter: limited.retryAfterSec }, 429);
  }

  const body = await c.req.json<Record<string, unknown>>().catch(() => null);
  const parsed = chatSchema.safeParse(body);
  if (!parsed.success) return c.json({ error: "invalid_input" }, 400);

  const cleanMessage = sanitizeUserText(parsed.data.message, 4000);
  if (!cleanMessage) return c.json({ error: "invalid_input" }, 400);

  // Guardrail: refuse full solution dumps when user asks for answer without attempt context
  const wantsDump =
    /\b(give me the (full )?solution|just the answer|дай повну відповідь|дай готовий код рішення)\b/i.test(
      cleanMessage,
    );

  await db.insert(tutorMessages).values({
    userId: user.id,
    role: "user",
    content: cleanMessage,
    courseSlug: parsed.data.courseSlug ?? null,
  });

  const history = await db.query.tutorMessages.findMany({
    where: eq(tutorMessages.userId, user.id),
    orderBy: [desc(tutorMessages.createdAt)],
    limit: 12,
  });
  const chronological = history.reverse();

  // Last fail context from learning loop
  let failHint = "";
  const lastFail = await db.query.activityEvents.findFirst({
    where: and(
      eq(activityEvents.userId, user.id),
      eq(activityEvents.kind, "lesson_fail_context"),
    ),
    orderBy: [desc(activityEvents.createdAt)],
  });
  if (lastFail?.payload && typeof lastFail.payload === "object") {
    const p = lastFail.payload as {
      courseSlug?: string;
      lessonId?: string;
      wrong?: { type?: string; missing?: unknown }[];
      accuracy?: number;
    };
    const wrongSummary = (p.wrong ?? [])
      .slice(0, 4)
      .map((w) => `${w.type ?? "?"}${w.missing ? ` missing=${JSON.stringify(w.missing)}` : ""}`)
      .join("; ");
    failHint = `Recent fail context: course=${p.courseSlug ?? "?"} accuracy=${p.accuracy ?? "?"} wrong=[${wrongSummary}]. Use this to give targeted hints, not full dumps until the learner tried.`;
  }

  const localeHint =
    parsed.data.locale === "en"
      ? "Prefer English answers."
      : "Prefer Ukrainian answers, English terms allowed.";
  const slug = (parsed.data.courseSlug ?? "").toLowerCase();
  const isCodeMsg =
    /```|\b(html|css|javascript|typescript|react|node|express|sql|git|flexbox|grid)\b/i.test(
      cleanMessage,
    );
  const baseSystem =
    SYSTEM_BY_COURSE[slug] ??
    (isCodeMsg ? SYSTEM_PROGRAMMING : SYSTEM_UK);
  const courseHint = slug
    ? `Focus course slug: ${slug}. Keep answers aligned with EduForge curriculum for that course.`
    : "";
  const guard =
    wantsDump
      ? "User asked for a full solution dump — refuse full answers; give a scaffold, 1–2 hints, and ask them to try first."
      : "Do not dump full solutions on the first ask; prefer Socratic hints and partial scaffolding.";

  let lessonContextHint = "";
  let lessonRef: { id: string; titleUk: string; titleEn: string | null } | null = null;
  if (parsed.data.lessonId) {
    const lesson = await db.query.lessons.findFirst({
      where: eq(lessons.id, parsed.data.lessonId),
    });
    if (lesson) {
      lessonContextHint = buildLessonTutorContext(lesson, {
        exerciseId: parsed.data.exerciseId ?? null,
        locale: parsed.data.locale ?? "uk",
      });
      lessonRef = { id: lesson.id, titleUk: lesson.titleUk, titleEn: lesson.titleEn ?? null };
    }
  }

  const messages = [
    {
      role: "system" as const,
      content: [baseSystem, localeHint, courseHint, lessonContextHint, guard, failHint]
        .filter(Boolean)
        .join("\n"),
    },
    ...chronological.map((m) => ({
      role: (m.role === "assistant" ? "assistant" : "user") as "assistant" | "user",
      content: m.content,
    })),
  ];

  const budget = await consumeTutorBudget(user.id);
  const result = budget.allowed
    ? await xaiChat(messages)
    : {
        text: fallbackTutor(messages) + "\n\n_(Daily AI limit reached — local tutor)_",
        model: "fallback-local",
        source: "fallback" as const,
        degraded: true,
      };

  await db.insert(tutorMessages).values({
    userId: user.id,
    role: "assistant",
    content: result.text,
    courseSlug: parsed.data.courseSlug ?? null,
    model: result.model,
  });

  return c.json({
    reply: result.text,
    model: result.model,
    source: result.source,
    ...(result.degraded ? { degraded: true } : {}),
    ...(!budget.allowed ? { budgetExceeded: true } : {}),
    ...(lessonRef ? { lessonRef } : {}),
  });
});

tutorRoutes.post("/chat/stream", authMiddleware, async (c) => {
  const user = c.get("user");
  const limited = await rateLimit({
    key: `tutor:${user.id}`,
    limit: 20,
    windowMs: 60_000,
  });
  if (!limited.ok) {
    return c.json({ error: "rate_limited", retryAfter: limited.retryAfterSec }, 429);
  }

  const body = await c.req.json<Record<string, unknown>>().catch(() => null);
  const parsed = chatSchema.safeParse(body);
  if (!parsed.success) return c.json({ error: "invalid_input" }, 400);

  const cleanMessage = sanitizeUserText(parsed.data.message, 4000);
  if (!cleanMessage) return c.json({ error: "invalid_input" }, 400);

  await db.insert(tutorMessages).values({
    userId: user.id,
    role: "user",
    content: cleanMessage,
    courseSlug: parsed.data.courseSlug ?? null,
  });

  const history = await db.query.tutorMessages.findMany({
    where: eq(tutorMessages.userId, user.id),
    orderBy: [desc(tutorMessages.createdAt)],
    limit: 12,
  });
  const chronological = history.reverse();

  let lessonContextHint = "";
  let lessonRef: { id: string; titleUk: string; titleEn: string | null } | null = null;
  if (parsed.data.lessonId) {
    const lesson = await db.query.lessons.findFirst({
      where: eq(lessons.id, parsed.data.lessonId),
    });
    if (lesson) {
      lessonContextHint = buildLessonTutorContext(lesson, {
        exerciseId: parsed.data.exerciseId ?? null,
        locale: parsed.data.locale ?? "uk",
      });
      lessonRef = { id: lesson.id, titleUk: lesson.titleUk, titleEn: lesson.titleEn ?? null };
    }
  }

  const slug = parsed.data.courseSlug ?? "";
  const baseSystem = SYSTEM_BY_COURSE[slug] ?? SYSTEM_UK;
  const localeHint =
    parsed.data.locale === "en"
      ? "Respond in English."
      : "Відповідай українською (якщо учень пише англійською — можна двомовно).";

  const messages = [
    {
      role: "system" as const,
      content: [baseSystem, localeHint, lessonContextHint].filter(Boolean).join("\n"),
    },
    ...chronological.map((m) => ({
      role: (m.role === "assistant" ? "assistant" : "user") as "assistant" | "user",
      content: m.content,
    })),
  ];

  const budget = await consumeTutorBudget(user.id);
  const result = budget.allowed
    ? await xaiChat(messages)
    : {
        text: fallbackTutor(messages) + "\n\n_(Daily AI limit reached — local tutor)_",
        model: "fallback-local",
        source: "fallback" as const,
        degraded: true,
      };

  await db.insert(tutorMessages).values({
    userId: user.id,
    role: "assistant",
    content: result.text,
    courseSlug: parsed.data.courseSlug ?? null,
    model: result.model,
  });

  return streamSSE(c, async (stream) => {
    await stream.writeSSE({
      event: "meta",
      data: JSON.stringify({
        model: result.model,
        source: result.source,
        ...(result.degraded ? { degraded: true } : {}),
        ...(!budget.allowed ? { budgetExceeded: true } : {}),
        ...(lessonRef ? { lessonRef } : {}),
      }),
    });
    // Stream in word-aligned chunks so clients render progressively
    const tokens = result.text.match(/\S+\s*/g) ?? [result.text];
    const chunkSize = 4;
    for (let i = 0; i < tokens.length; i += chunkSize) {
      await stream.writeSSE({
        event: "delta",
        data: JSON.stringify({ text: tokens.slice(i, i + chunkSize).join("") }),
      });
    }
    await stream.writeSSE({ event: "done", data: "{}" });
  });
});

const explainCheckSchema = z.object({
  answer: z.string().min(1).max(2000),
  prompt: z.string().max(500).optional(),
  locale: z.enum(["uk", "en"]).optional(),
  concepts: z
    .array(
      z.object({
        labelUk: z.string().min(1).max(120),
        labelEn: z.string().min(1).max(120),
        anyOf: z.array(z.string().min(1).max(80)).min(1).max(12),
      }),
    )
    .min(1)
    .max(10),
});

tutorRoutes.post("/explain-check", authMiddleware, async (c) => {
  const user = c.get("user");
  const limited = await rateLimit({
    key: `tutor:explain:${user.id}`,
    limit: 30,
    windowMs: 60_000,
  });
  if (!limited.ok) {
    return c.json({ error: "rate_limited", retryAfter: limited.retryAfterSec }, 429);
  }
  const body = await c.req.json<Record<string, unknown>>().catch(() => null);
  const parsed = explainCheckSchema.safeParse(body);
  if (!parsed.success) return c.json({ error: "invalid_input" }, 400);

  const cleanAnswer = sanitizeUserText(parsed.data.answer, 2000);
  if (!cleanAnswer) return c.json({ error: "invalid_input" }, 400);

  const grade = await gradeExplainWithOptionalAi(cleanAnswer, parsed.data.concepts, {
    prompt: parsed.data.prompt,
    locale: parsed.data.locale ?? "uk",
  });
  return c.json(grade);
});
