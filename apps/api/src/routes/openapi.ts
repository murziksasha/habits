import { Hono } from "hono";

/** OpenAPI 3 document — expanded for production discoverability */
export const openapiRoutes = new Hono();

function path(
  summary: string,
  opts?: { auth?: boolean; method?: string; body?: boolean },
) {
  const op: Record<string, unknown> = {
    summary,
    responses: { "200": { description: "OK" } },
  };
  if (opts?.auth) op.security = [{ bearerAuth: [] }];
  if (opts?.body) {
    op.requestBody = {
      content: {
        "application/json": { schema: { type: "object" } },
      },
    };
  }
  return { [opts?.method ?? "get"]: op };
}

const doc = {
  openapi: "3.0.3",
  info: {
    title: "EduForge API",
    version: "2.5.0",
    description:
      "Educational SaaS: learn map, exams, deep tracks, admin platform v2 (TOTP MFA, theming, CMS draft/publish, backup codes), feedback, minis, playground, schools, parents, metrics, chess, SRS, tutor. BFF: GET /me/home.",
  },
  servers: [{ url: "/", description: "Current host" }],
  tags: [
    { name: "auth" },
    { name: "me" },
    { name: "courses" },
    { name: "engagement" },
    { name: "social" },
    { name: "schools" },
    { name: "learning" },
    { name: "flashcards" },
    { name: "tutor" },
    { name: "push" },
    { name: "analytics" },
    { name: "judge" },
    { name: "character" },
    { name: "family" },
    { name: "speech" },
    { name: "ops" },
    { name: "parents" },
    { name: "admin" },
  ],
  paths: {
    "/health": {
      get: {
        tags: ["ops"],
        summary: "Health check",
        responses: { "200": { description: "OK" } },
      },
    },
    "/ready": {
      get: {
        tags: ["ops"],
        summary: "Readiness probe (DB required; Redis if REDIS_URL set)",
        responses: {
          "200": { description: "Ready" },
          "503": { description: "Not ready" },
        },
      },
    },
    "/circuits/projects": {
      get: {
        tags: ["circuits"],
        summary: "List the caller's circuit projects as { projects }",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "{ projects }" } },
      },
      post: {
        tags: ["circuits"],
        summary: "Create a project. Body is a canonical CircuitDocument. Returns { project }",
        security: [{ bearerAuth: [] }],
        responses: {
          "201": { description: "{ project }" },
          "400": { description: "project_limit_reached or invalid_circuit" },
        },
      },
    },
    "/circuits/projects/{id}": {
      get: {
        tags: ["circuits"],
        summary: "Load one project document as { project }",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "{ project }" } },
      },
      patch: {
        tags: ["circuits"],
        summary: "Update by owner, id, and expectedRevision. Revision increments in SQL",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": { description: "{ project }" },
          "409": { description: "project_conflict" },
        },
      },
    },
    "/circuits/simulate": {
      post: {
        tags: ["circuits"],
        summary: "Authenticated preview. Body { circuit, analysis }. Success { ok: true, result }",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": { description: "{ ok: true, result }" },
          "503": { description: "circuit_engine_unavailable" },
        },
      },
    },
    "/me/home": {
      get: {
        tags: ["me"],
        summary: "Dashboard home aggregate (progress, next, exams, race, activity)",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "OK" } },
      },
    },
    "/me/flags": {
      get: {
        tags: ["me"],
        summary: "Non-secret feature flags for clients",
        responses: { "200": { description: "flags object" } },
      },
    },
    "/judge/status": {
      get: {
        tags: ["judge"],
        summary: "Code judge mode, languages, queue stats",
        responses: { "200": { description: "mode + langs + queue" } },
      },
    },
    "/judge/run": {
      post: {
        tags: ["judge"],
        summary: "Run or enqueue multi-lang code job (body.async / processInline)",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "JudgeResult or queued jobId + poll path" } },
      },
    },
    "/judge/result/{jobId}": {
      get: {
        tags: ["judge"],
        summary: "Poll async judge job result (TTL ~10m)",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": { description: "status queued|running|done|error + result" },
          "404": { description: "not_found" },
        },
      },
    },
    "/judge/worker/drain": {
      post: {
        tags: ["judge"],
        summary: "Worker tick: process up to N queued jobs (JUDGE_WORKER_SECRET / CRON_SECRET)",
        responses: { "200": { description: "processed count + queue stats" }, "401": { description: "unauthorized" } },
      },
    },
    "/review": {
      get: {
        tags: ["learning"],
        summary: "Review queue with reasons; ?from=exam adds exam fail context",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "items + reasons + optional examContext" } },
      },
    },
    "/review/mixed": {
      get: {
        tags: ["learning"],
        summary: "Interleaved retrieval practice set from completed lessons (?course=&count=&seed=)",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "seed + items[{ lessonId, courseSlug, exercise }]" } },
      },
    },
    "/review/mixed/check": {
      post: {
        tags: ["learning"],
        summary: "Grade a mixed practice session server-side (answers[{ lessonId, exerciseId, answer }])",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": { description: "results + correct/total/accuracy" },
          "400": { description: "no_answers" },
          "429": { description: "rate_limited" },
        },
      },
    },
    "/review/mistakes": {
      get: {
        tags: ["learning"],
        summary: "Mistake notebook: due exercise-level SRS items (?limit=)",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "items + due/total/graduated counts" } },
      },
    },
    "/review/mistakes/check": {
      post: {
        tags: ["learning"],
        summary: "Grade mistake review answers; applies SM-2 per exercise; capped XP",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "results + correct/total/accuracy/xpGain" }, "400": { description: "no_answers" } },
      },
    },
    "/deep/calibration": {
      get: {
        tags: ["learning"],
        summary: "Confidence calibration over last ?days= (default 30)",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "buckets + overconfidence/underconfidence + tip" } },
      },
    },
    "/deep/mastery-map/{slug}": {
      get: {
        tags: ["learning"],
        summary: "Per-unit mastery map with retention for a course",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "slug", in: "path", required: true, schema: { type: "string" } }],
        responses: { "200": { description: "units[] + totals" }, "404": { description: "not_found" } },
      },
    },
    "/deep/explain-feedback": {
      post: {
        tags: ["learning"],
        summary: "Rubric grade + tutor feedback for an explain-in-your-own-words answer",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "correct/partial/matched/missing/feedback/source" }, "404": { description: "not_found" } },
      },
    },
    "/metrics": {
      get: {
        tags: ["ops"],
        summary: "Ops metrics",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Counts and uptime" } },
      },
    },
    "/auth/register": {
      post: {
        tags: ["auth"],
        summary: "Register (sends verification email; 7d/30d policy)",
        requestBody: {
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["email", "password", "displayName"],
                properties: {
                  email: { type: "string" },
                  password: { type: "string" },
                  displayName: { type: "string" },
                  referralCode: { type: "string" },
                },
              },
            },
          },
        },
        responses: {
          "200": {
            description: "User + token; emailVerified false; dev may include verifyUrl",
          },
        },
      },
    },
    "/auth/login": {
      post: {
        tags: ["auth"],
        summary: "Login",
        responses: {
          "200": { description: "User + token" },
          "403": { description: "account_inactive" },
        },
      },
    },
    "/auth/verify-email": {
      post: {
        tags: ["auth"],
        summary: "Confirm email from registration link",
        requestBody: {
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["token"],
                properties: { token: { type: "string" } },
              },
            },
          },
        },
        responses: { "200": { description: "Verified user + session" } },
      },
    },
    "/auth/resend-verification": {
      post: {
        tags: ["auth"],
        summary: "Resend verification email (no enumeration)",
        requestBody: {
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["email"],
                properties: { email: { type: "string" } },
              },
            },
          },
        },
        responses: { "200": { description: "Generic ok" } },
      },
    },
    "/auth/cron/unverified-lifecycle": {
      post: {
        tags: ["ops"],
        summary: "Inactivate 7d+ unverified; delete 30d+ (CRON_SECRET)",
        responses: { "200": { description: "inactivated + deleted counts" } },
      },
    },
    "/auth/me": {
      get: {
        tags: ["auth"],
        summary: "Current user (includes emailVerified, accountStatus)",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "User + character" } },
      },
    },
    "/auth/mfa/status": {
      get: {
        tags: ["auth"],
        summary: "Admin MFA status",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "totpEnabled, backupCodesRemaining" } },
      },
    },
    "/auth/mfa/totp/setup": {
      post: {
        tags: ["auth"],
        summary: "Start TOTP enroll",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "secret + otpauthUrl" } },
      },
    },
    "/auth/mfa/totp/confirm": {
      post: {
        tags: ["auth"],
        summary: "Confirm TOTP enroll (returns backup codes once)",
        security: [{ bearerAuth: [] }],
        requestBody: {
          content: {
            "application/json": {
              schema: { type: "object", properties: { code: { type: "string" } } },
            },
          },
        },
        responses: { "200": { description: "ok + backupCodes" } },
      },
    },
    "/auth/mfa/totp/verify": {
      post: {
        tags: ["auth"],
        summary: "Complete login with TOTP or backup code",
        requestBody: {
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  mfaToken: { type: "string" },
                  code: { type: "string" },
                },
              },
            },
          },
        },
        responses: { "200": { description: "session token" } },
      },
    },
    "/auth/mfa/step-up": {
      post: {
        tags: ["auth"],
        summary: "Issue short-lived admin step-up token",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "stepUpToken" } },
      },
    },
    "/auth/mfa/backup-codes/regenerate": {
      post: {
        tags: ["auth"],
        summary: "Regenerate backup codes (TOTP required)",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "new backupCodes" } },
      },
    },
    "/auth/sessions": {
      get: {
        tags: ["auth"],
        summary: "List active sessions (current device flagged)",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "sessions[] + count" } },
      },
    },
    "/auth/sessions/{id}": {
      delete: {
        tags: ["auth"],
        summary: "Revoke a session",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: { "200": { description: "ok" } },
      },
    },
    "/auth/logout-others": {
      post: {
        tags: ["auth"],
        summary: "Revoke other sessions; body { all: true } also ends current",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "revoked count" } },
      },
    },
    "/auth/sessions/revoke-others": {
      post: {
        tags: ["auth"],
        summary: "Alias of logout-others",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "revoked count" } },
      },
    },
    "/public/branding": {
      get: {
        tags: ["ops"],
        summary: "Published theme + product branding",
        responses: { "200": { description: "theme" } },
      },
    },
    "/courses": path("List courses"),
    "/courses/{slug}": {
      get: {
        tags: ["courses"],
        summary: "Course detail + units + local lab summary badges",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "slug", in: "path", required: true, schema: { type: "string" } }],
        responses: { "200": { description: "Course tree" } },
      },
    },
    "/courses/{slug}/lessons/{lessonId}": {
      get: {
        tags: ["courses"],
        summary: "Lesson detail + optional local ForgeBoard lab manifest (local_practice)",
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "slug", in: "path", required: true, schema: { type: "string" } },
          { name: "lessonId", in: "path", required: true, schema: { type: "string" } },
        ],
        responses: { "200": { description: "Lesson payload + optional localLab manifest" } },
      },
    },
    "/courses/{slug}/lessons/{lessonId}/submit": {
      post: {
        tags: ["courses"],
        summary: "Submit lesson answers (optional idempotencyKey body/header)",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "Idempotency-Key",
            in: "header",
            required: false,
            schema: { type: "string", maxLength: 64 },
          },
        ],
        responses: {
          "200": {
            description:
              "Graded result + explicit courseXp/characterXpGain, courseLevelBefore/After, characterLevelBefore/After, levelUp (course), characterLevelUp, levelChangeTrigger, grantedRewards; replay sets idempotentReplay=true",
          },
        },
      },
    },
    "/coach/hint": {
      post: {
        tags: ["courses"],
        summary: "Chess coach hint",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Best move + eval" } },
      },
    },
    "/friends": {
      get: {
        tags: ["social"],
        summary: "List friends",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Friends + pending" } },
      },
    },
    "/friends/request": {
      post: {
        tags: ["social"],
        summary: "Send friend request",
        security: [{ bearerAuth: [] }],
        responses: { "201": { description: "Created" } },
      },
    },
    "/challenges/current": {
      get: {
        tags: ["engagement"],
        summary: "Current weekly challenge",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Challenge + progress" } },
      },
    },
    "/certificates/mine": {
      get: {
        tags: ["engagement"],
        summary: "My certificates",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Certificates" } },
      },
    },
    "/certificates/verify/{code}": {
      get: {
        tags: ["engagement"],
        summary: "Public certificate verify",
        responses: { "200": { description: "Certificate payload" } },
      },
    },
    "/tournaments": path("List tournaments"),
    "/orgs/mine": {
      get: {
        tags: ["schools"],
        summary: "My organizations",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Orgs" } },
      },
    },
    "/engagement/achievements": {
      get: {
        tags: ["engagement"],
        summary: "Achievements",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Catalog + unlocks" } },
      },
    },
    "/homework/mine": {
      get: {
        tags: ["schools"],
        summary: "My homework",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Student homework" } },
      },
    },
    "/homework": {
      post: {
        tags: ["schools"],
        summary: "Create assignment",
        security: [{ bearerAuth: [] }],
        responses: { "201": { description: "Created" } },
      },
    },
    "/homework/class/{classId}": {
      get: {
        tags: ["schools"],
        summary: "Class homework board",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Assignments" } },
      },
    },
    "/flashcards/decks": {
      get: {
        tags: ["flashcards"],
        summary: "List SRS decks",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Decks + due counts" } },
      },
    },
    "/flashcards/due": {
      get: {
        tags: ["flashcards"],
        summary: "Due cards",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Card queue" } },
      },
    },
    "/flashcards/review": {
      post: {
        tags: ["flashcards"],
        summary: "Review card (SRS rating 1–4)",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Updated state" } },
      },
    },
    "/tutor/chat": {
      post: {
        tags: ["tutor"],
        summary: "AI tutor message (SpaceXAI / fallback)",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Reply" } },
      },
    },
    "/learning/calendar": {
      get: {
        tags: ["learning"],
        summary: "UTC study heatmap from submitted lessons (days=14..120, default 84)",
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "days", in: "query", required: false, schema: { type: "integer", minimum: 14, maximum: 120, default: 84 } },
        ],
        responses: { "200": { description: "UTC day series + activeDays + maxStreakInWindow" } },
      },
    },
    "/learning/progress": {
      get: {
        tags: ["learning"],
        summary: "My progress: overview, daily series, course breakdown, character progression, weekly recap, personal bests, and goal state",
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "days", in: "query", required: false, schema: { type: "integer", enum: [7, 30, 90], default: 30 } },
          { name: "course", in: "query", required: false, schema: { type: "string" } },
        ],
        responses: {
          "200": { description: "LearningProgressResponse" },
          "400": { description: "invalid_input" },
          "401": { description: "unauthorized" },
        },
      },
    },
    "/learning/history": {
      get: {
        tags: ["learning"],
        summary: "Newest-first paginated lesson & exam attempt history with reconstructed older outcomes",
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "days", in: "query", required: false, schema: { type: "string", enum: ["7", "30", "90", "all"], default: "all" } },
          { name: "course", in: "query", required: false, schema: { type: "string" } },
          { name: "limit", in: "query", required: false, schema: { type: "integer", minimum: 1, maximum: 50, default: 20 } },
          { name: "cursor", in: "query", required: false, schema: { type: "string" } },
        ],
        responses: {
          "200": { description: "LearningHistoryResponse" },
          "400": { description: "invalid_input | invalid_cursor" },
          "401": { description: "unauthorized" },
        },
      },
    },
    "/learning/goal": {
      put: {
        tags: ["learning"],
        summary: "Save, update, or remove recurring weekly target of successful attempts (1..1000 or null)",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["weeklyTarget"],
                properties: {
                  weeklyTarget: { type: "integer", minimum: 1, maximum: 1000, nullable: true },
                },
              },
            },
          },
        },
        responses: {
          "200": { description: "Updated weeklyTarget + goal state" },
          "400": { description: "invalid_input" },
          "401": { description: "unauthorized" },
          "404": { description: "no_character" },
        },
      },
    },
    "/learning/self-verify/start": {
      post: {
        tags: ["learning"],
        summary: "Start a server-governed self-verification session",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["courseSlug", "lessonSlug"],
                properties: {
                  courseSlug: { type: "string" },
                  lessonSlug: { type: "string" },
                  exerciseIndex: { type: "integer", default: 0 },
                  datasetVersion: { type: "string", default: "1" },
                },
              },
            },
          },
        },
        responses: {
          "200": { description: "Session started" },
          "400": { description: "invalid_input" },
          "401": { description: "unauthorized" },
          "404": { description: "not_found" },
        },
      },
    },
    "/learning/self-verify/submit": {
      post: {
        tags: ["learning"],
        summary: "Submit first answer for self-verification before disclosing grading",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["sessionId", "answer"],
                properties: {
                  sessionId: { type: "string", format: "uuid" },
                  answer: {},
                  hintsUsed: { type: "integer", default: 0 },
                  solutionRevealed: { type: "boolean", default: false },
                },
              },
            },
          },
        },
        responses: {
          "200": { description: "Verified and graded with mastery evidence" },
          "400": { description: "invalid_input" },
          "401": { description: "unauthorized" },
          "404": { description: "session_not_found" },
        },
      },
    },
    "/learning/next": {
      get: {
        tags: ["learning"],
        summary: "Smart next steps (exams ready, minis, courses, deep tracks)",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Recommendations" } },
      },
    },
    "/learning/exams/me": {
      get: {
        tags: ["learning"],
        summary: "Unit exam board (locked/ready/passed) across courses",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "summary + courses[].exams" } },
      },
    },
    "/learning/programming/minis": {
      get: {
        tags: ["learning"],
        summary: "Programming mini-project completion board",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "minis[] + completed count" } },
      },
    },
    "/learning/programming/units": {
      get: {
        tags: ["learning"],
        summary: "Programming unit completion stats",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "units[]" } },
      },
    },
    "/learning/programming/minis/leaderboard": {
      get: {
        tags: ["learning"],
        summary: "Leaderboard by programming mini-projects completed",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "entries + me" } },
      },
    },
    "/learning/programming/minis/race": {
      get: {
        tags: ["learning"],
        summary: "Weekly minis race (3 featured minis this week)",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "raceMeta + entries + me" } },
      },
    },
    "/learning/programming/minis/race/claim-bonus": {
      post: {
        tags: ["learning"],
        summary: "Claim top-3 weekly minis race XP bonus",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "xpGain" } },
      },
    },
    "/learning/export": {
      get: {
        tags: ["learning"],
        summary: "Export learner progress JSON",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Export payload" } },
      },
    },
    "/learning/placement/english": {
      get: {
        tags: ["learning"],
        summary: "Placement questions",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Questions" } },
      },
      post: {
        tags: ["learning"],
        summary: "Submit placement",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Level result" } },
      },
    },
    "/push/vapid-public-key": {
      get: {
        tags: ["push"],
        summary: "VAPID public key for Web Push",
        responses: { "200": { description: "{ publicKey }" } },
      },
    },
    "/push/subscribe": {
      post: {
        tags: ["push"],
        summary: "Store push subscription",
        security: [{ bearerAuth: [] }],
        responses: { "201": { description: "Saved" } },
      },
      delete: {
        tags: ["push"],
        summary: "Remove push subscription",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "OK" } },
      },
    },
    "/push/test": {
      post: {
        tags: ["push"],
        summary: "Send test push to self",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "sent/failed counts" } },
      },
    },
    "/analytics/events": {
      post: {
        tags: ["analytics"],
        summary: "Track product funnel event (first_lesson_complete, lesson_completed, exam_*)",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": { description: "{ ok, tracked, deduped? }" },
          "400": { description: "unknown_event / invalid_input" },
        },
      },
    },
    "/analytics/funnel": {
      get: {
        tags: ["analytics"],
        summary: "Admin product funnel aggregates (7d default); compare=1 for prior window deltas",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "days",
            in: "query",
            schema: { type: "integer", default: 7 },
          },
          {
            name: "compare",
            in: "query",
            schema: { type: "string", enum: ["1", "true"] },
            description: "Include previous equal window + percent deltas",
          },
        ],
        responses: {
          "200": { description: "funnel counts; optional history" },
          "403": { description: "admin only" },
        },
      },
    },
    "/analytics/class/{classId}": {
      get: {
        tags: ["analytics"],
        summary: "Teacher class analytics",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Summary + students + homework" } },
      },
    },
    "/analytics/org/{orgId}": {
      get: {
        tags: ["analytics"],
        summary: "Org-level class rollup",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Classes" } },
      },
    },
    "/speech/pronounce-tip": {
      post: {
        tags: ["speech"],
        summary: "Pronunciation tips (use with client TTS)",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Tips + speak settings" } },
      },
    },
    "/speech/score": {
      post: {
        tags: ["speech"],
        summary: "Score heard vs expected transcript",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "score 0–1" } },
      },
    },
    "/playground/meta": {
      get: {
        tags: ["learning"],
        summary: "Playground languages + examples",
        responses: { "200": { description: "Catalog" } },
      },
    },
    "/playground/log": {
      post: {
        tags: ["learning"],
        summary: "Log playground run (client-executed)",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "OK" } },
      },
    },
    "/playground/challenges": {
      get: {
        tags: ["learning"],
        summary: "Playground challenges + solved flags",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Challenges" } },
      },
    },
    "/playground/challenge/submit": {
      post: {
        tags: ["learning"],
        summary: "Submit challenge stdout for XP",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "pass + xpGain" } },
      },
    },
    "/playground/leaderboard": {
      get: {
        tags: ["learning"],
        summary: "Playground XP leaderboard",
        responses: { "200": { description: "Entries" } },
      },
    },
    "/playground/race/weekly": {
      get: {
        tags: ["learning"],
        summary: "Weekly playground race",
        responses: { "200": { description: "Race entries" } },
      },
    },
    "/parents/children": {
      get: {
        tags: ["parents"],
        summary: "List linked children",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Children" } },
      },
    },
    "/parents/children/{studentId}/progress": {
      get: {
        tags: ["parents"],
        summary: "Child progress (courses, programming, playground)",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Progress" } },
      },
    },
    "/parents/children/{studentId}/digest": {
      get: {
        tags: ["parents"],
        summary: "7-day parent digest for child",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Digest metrics" } },
      },
    },
    "/parents/children/{studentId}/digest/send": {
      post: {
        tags: ["parents"],
        summary: "Email parent digest",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Sent + preview" } },
      },
    },
    "/parents/digest/run": {
      post: {
        tags: ["parents", "ops"],
        summary: "Cron batch parent digests (CRON_SECRET or admin)",
        responses: { "200": { description: "sent/skipped counts" } },
      },
    },
    "/admin/backup/status": {
      get: {
        tags: ["admin"],
        summary: "Instance backup age and whether a local undo file exists",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "lastDownloadedAt, safetyAvailable, warning, migrationTag" } },
      },
    },
    "/admin/backup/download": {
      get: {
        tags: ["admin"],
        summary: "Download gzipped whole-school backup (admin, step-up when MFA is enforced)",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "application/gzip attachment" } },
      },
    },
    "/admin/backup/restore": {
      post: {
        tags: ["admin"],
        summary: "Replace this PC database from an uploaded .gz. Body field confirm must be RESTORE",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Replaced. Sessions cleared." } },
      },
    },
    "/admin/backup/undo": {
      post: {
        tags: ["admin"],
        summary: "Put back the local safety snapshot taken before the last restore. confirm=RESTORE",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Undone. Sessions cleared." } },
      },
    },
    "/admin/courses": {
      get: {
        tags: ["admin"],
        summary: "List all courses (any status)",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "courses" } },
      },
      post: {
        tags: ["admin"],
        summary: "Create draft course",
        security: [{ bearerAuth: [] }],
        responses: { "201": { description: "course" } },
      },
    },
    "/admin/courses/{id}/publish": {
      post: {
        tags: ["admin"],
        summary: "Publish course (step-up)",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: { "200": { description: "course" } },
      },
    },
    "/admin/units": {
      post: {
        tags: ["admin"],
        summary: "Create unit",
        security: [{ bearerAuth: [] }],
        responses: { "201": { description: "unit" } },
      },
    },
    "/admin/units/{id}": {
      patch: {
        tags: ["admin"],
        summary: "Patch unit",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: { "200": { description: "unit" } },
      },
      delete: {
        tags: ["admin"],
        summary: "Delete unit (step-up)",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: { "200": { description: "ok" } },
      },
    },
    "/admin/units/reorder": {
      post: {
        tags: ["admin"],
        summary: "Reorder units",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "ok" } },
      },
    },
    "/admin/lessons/reorder": {
      post: {
        tags: ["admin"],
        summary: "Reorder lessons",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "ok" } },
      },
    },
    "/admin/appearance": {
      get: {
        tags: ["admin"],
        summary: "Theme draft + published",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "appearance" } },
      },
    },
    "/admin/appearance/draft": {
      put: {
        tags: ["admin"],
        summary: "Save theme draft",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "ok" } },
      },
    },
    "/admin/appearance/publish": {
      post: {
        tags: ["admin"],
        summary: "Publish theme (step-up)",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "published" } },
      },
    },
    "/admin/overview/parents": {
      get: {
        tags: ["admin"],
        summary: "Parents links + digests overview",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "counts" } },
      },
    },
    "/admin/metrics": {
      get: {
        tags: ["admin"],
        summary: "Product metrics (programming, playground, engagement)",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Metrics JSON" } },
      },
    },
    "/admin/metrics/funnel.csv": {
      get: {
        tags: ["admin"],
        summary: "Product funnel current vs previous window CSV",
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "days", in: "query", schema: { type: "integer", default: 7 } },
        ],
        responses: { "200": { description: "text/csv" } },
      },
    },
    "/admin/metrics.csv": {
      get: {
        tags: ["admin"],
        summary: "Product metrics as CSV",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "text/csv" } },
      },
    },
    "/admin/ops/summary": {
      get: {
        tags: ["admin"],
        summary: "Ops summary (parent links, digests)",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Summary" } },
      },
    },
    "/admin/ops/push-reengage": {
      post: {
        tags: ["admin"],
        summary: "Web push re-engage inactive learners (default 3d)",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "OK" } },
      },
    },
    "/admin/ops/parent-digests": {
      post: {
        tags: ["admin"],
        summary: "Run parent digest batch",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Batch result" } },
      },
    },
    "/admin/ops/homework-reminders": {
      post: {
        tags: ["admin"],
        summary: "Run homework due/overdue reminders",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Reminder counts" } },
      },
    },
    "/gradebook/class/{classId}.csv": {
      get: {
        tags: ["schools"],
        summary: "Class gradebook CSV (incl. programming/playground)",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "text/csv" } },
      },
    },
    "/friends/minis": {
      get: {
        tags: ["social"],
        summary: "Compare programming minis with friends",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "entries ranked by minis completed" } },
      },
    },
    "/friends/race": {
      get: {
        tags: ["social"],
        summary: "Weekly programming minis race among friends",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": {
            description: "weekKey, raceSlugs, entries ranked by this-week race score",
          },
        },
      },
    },
    "/admin/audit": {
      get: {
        tags: ["admin"],
        summary: "Recent admin audit log",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "entries[]" } },
      },
    },
    "/feedback": {
      post: {
        tags: ["engagement"],
        summary: "Submit user feedback to developers",
        security: [{ bearerAuth: [] }],
        responses: { "201": { description: "Created feedback" } },
      },
    },
    "/feedback/mine": {
      get: {
        tags: ["engagement"],
        summary: "List my feedback",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "feedback[]" } },
      },
    },
    "/feedback/admin": {
      get: {
        tags: ["admin"],
        summary: "List all feedback (admin)",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "feedback[]" } },
      },
    },
    "/feedback/admin/{id}": {
      patch: {
        tags: ["admin"],
        summary: "Update feedback status (admin)",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Updated" } },
      },
    },
    "/learning/placement/programming": {
      get: {
        tags: ["learning"],
        summary: "Programming placement questions",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Questions" } },
      },
      post: {
        tags: ["learning"],
        summary: "Submit programming placement",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Recommended unit / level" } },
      },
    },

    "/homework/catalog": {
      get: {
        tags: ["schools"],
        summary: "Homework lesson catalog by course",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Units + lessons" } },
      },
    },
    "/homework/bulk": {
      post: {
        tags: ["schools"],
        summary: "Bulk-assign lessons to class",
        security: [{ bearerAuth: [] }],
        responses: { "201": { description: "Created assignments" } },
      },
    },
    "/shop": {
      get: {
        tags: ["engagement"],
        summary: "XP shop catalog",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Items + balance" } },
      },
    },
    "/reports/weekly": {
      get: {
        tags: ["engagement"],
        summary: "Weekly report stats",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Stats" } },
      },
    },
    "/search": {
      get: {
        tags: ["social"],
        summary: "Search courses and users",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Results" } },
      },
    },
    "/character/progression": {
      get: {
        tags: ["character"],
        summary: "Talent tree, skill points, titles/frames",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "progression + catalogs" } },
      },
    },
    "/character/talents/spend": {
      post: {
        tags: ["character"],
        summary: "Spend skill points on a talent rank",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": { description: "updated character" },
          "400": { description: "no_skill_points | max_rank" },
        },
      },
    },
    "/character/cosmetics/equip": {
      post: {
        tags: ["character"],
        summary: "Equip unlocked title or avatar frame",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "updated progression" }, "400": { description: "locked" } },
      },
    },
    "/character/talents/respec": {
      post: {
        tags: ["character"],
        summary: "Refund all talent ranks into skill points (XP cost scales)",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": { description: "refunded + character" },
          "402": { description: "insufficient_xp" },
          "400": { description: "nothing_to_respec" },
        },
      },
    },
    "/character/weekly": {
      get: {
        tags: ["character"],
        summary: "Weekly build/lesson quests for current ISO week",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "weekKey + quests[]" } },
      },
    },
    "/character/weekly/{questKey}/claim": {
      post: {
        tags: ["character"],
        summary: "Claim weekly quest XP",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": { description: "rewardXp + character" },
          "400": { description: "not_completed | already_claimed" },
        },
      },
    },
    "/admin/ops/weekly-quest-remind": {
      post: {
        tags: ["ops"],
        summary: "Nudge users with open weekly quests (notify + push)",
        responses: { "200": { description: "scanned/eligible/notified/pushed" } },
      },
    },

    "/gifts/catalog": {
      get: {
        tags: ["social"],
        summary: "Friend gift catalog (cheer, XP, cosmetics, mystery)",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "gifts[]" } },
      },
    },
    "/gifts/inbox": {
      get: {
        tags: ["social"],
        summary: "Pending gifts to claim",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "gifts[]" } },
      },
    },
    "/gifts/send": {
      post: {
        tags: ["social"],
        summary: "Send gift to accepted friend (notify + optional push)",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": { description: "gift created" },
          "402": { description: "insufficient_xp" },
          "403": { description: "not_friends" },
          "429": { description: "daily_limit" },
        },
      },
    },
    "/gifts/claim/{id}": {
      post: {
        tags: ["social"],
        summary: "Claim pending gift rewards",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "character + payload" }, "404": { description: "not_found" } },
      },
    },
    "/me/login-bonus": {
      post: {
        tags: ["me"],
        summary: "Daily check-in XP (streak-scaled, once per UTC day)",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": { description: "rewardXp + character; alreadyClaimed if repeat" },
        },
      },
    },
    "/me/streak-shield/use": {
      post: {
        tags: ["me"],
        summary: "Spend or decline a streak shield after a missed day",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": { description: "shieldsLeft, streakProtected, character" },
          "400": { description: "invalid_input" },
        },
      },
    },
    "/quests/daily": {
      get: {
        tags: ["engagement"],
        summary: "Daily quests (lessons, XP, focus, exams, gifts, talents, login)",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "date + quests[]" } },
      },
    },
    "/family": {
      get: {
        tags: ["social"],
        summary: "Family plan seats and invites",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "family + members" } },
      },
    },
    "/family/invite": {
      post: {
        tags: ["social"],
        summary: "Create family seat invite",
        security: [{ bearerAuth: [] }],
        responses: { "201": { description: "invite code" } },
      },
    },
    "/classroom/live/{classId}": {
      get: {
        tags: ["schools"],
        summary: "Live classroom presence (Socket.IO class:{id} rooms)",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "room hint" } },
      },
    },
  },
  components: {
    securitySchemes: {
      bearerAuth: { type: "http", scheme: "bearer" },
    },
  },
};

openapiRoutes.get("/openapi.json", (c) => c.json(doc));
openapiRoutes.get("/docs", (c) =>
  c.html(`<!DOCTYPE html>
<html lang="en">
<head>
  <title>EduForge API Docs</title>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1"/>
  <style>
    :root { --bg:#0f172a; --card:#1e293b; --text:#f8fafc; --muted:#94a3b8; --accent:#58cc02; }
    body{font-family:system-ui,sans-serif;background:var(--bg);color:var(--text);max-width:880px;margin:0 auto;padding:2rem 1rem}
    a{color:var(--accent)} code{background:#334155;padding:.15rem .4rem;border-radius:6px;font-size:.9em}
    .card{background:var(--card);border-radius:16px;padding:1.25rem;margin:1rem 0}
    h1{font-weight:900} .muted{color:var(--muted)}
    ul{line-height:1.7}
  </style>
</head>
<body>
  <h1>EduForge API</h1>
  <p class="muted">v${doc.info.version} · OpenAPI 3</p>
  <div class="card">
    <p>Machine-readable: <a href="/openapi.json"><code>/openapi.json</code></a></p>
    <p>Auth: <code>Authorization: Bearer &lt;token&gt;</code> from <code>/auth/login</code>.</p>
  </div>
  <div class="card">
    <h2>Highlights</h2>
    <ul>
      <li><code>/health</code> · <code>/metrics</code></li>
      <li><code>/courses</code> · lesson submit · chess coach</li>
      <li><code>/flashcards/*</code> · <code>/tutor/chat</code></li>
      <li><code>/learning/*</code> calendar, placement, export</li>
      <li><code>/push/*</code> Web Push (VAPID)</li>
      <li><code>/analytics/class/{id}</code> teacher dashboard</li>
      <li><code>/speech/*</code> pronunciation helpers</li>
      <li>Schools, homework, parents, shop, reports</li>
    </ul>
  </div>
</body>
</html>`),
);
