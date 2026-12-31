# CURRENT — Product surface freeze & IA map

**Status:** Active; learning-quality review updated 2026-11-15

**Access:** EduForge is free. There is no subscription, Stripe checkout, trial, or premium unlock.  
**Scope:** Consolidation after SPECs 01–71. Prefer quality, IA, and platform over new surface area.

## North star

EduForge is a free learning place for many subjects: English, thinking, reading, chess, and technology.

Primary journeys:

1. Register → confirm email (7d/30d policy) → first free lesson → daily return (streak / next step)
2. Programming path + playground (+ deep tracks via hub)
3. Keep practicing (hearts regen; the legacy plan label is gone and nothing is locked)
4. Schools / homework / parents (B2B, supporting)

## Feature classification

| Class | Meaning | Examples |
|-------|---------|----------|
| **Core** | Always surfaced in primary IA | Auth, `/learn`, courses, programming path, playground, XP/hearts/streak, lesson player |
| **Supporting** | Discoverable, secondary nav | Chess play, friends, leaderboard, flashcards, review, quests, tutor, certificates, homework, schools, parents |
| **Labs** | Keep API/UI routes; not primary nav | Chat, referrals, export, focus timer, reports email, shop cosmetics |
| **Ops** | Role-gated | Admin CMS, metrics, digests, audit |

Deep tracks (`typescript`, `html_semantics`, `css_layout`, `qa_theory`, `js_*`, `react_*`, `sql_*`, `node_*`, `express_*`) are **Core content** but **not** primary nav entries — reach via `/learn`, `/courses`, `/programming`.

`electrical_engineering` stays one course at `/courses/electrical_engineering`: 10 stages, 60 units, 360 lessons including 60 exams, twenty-nine graded circuit lab cards, and three capstones. Electrical machines are part of this course, not a separate electromechanics slug. The lab is `/courses/electrical_engineering/lab` and is linked from the course page. It is not a new primary-nav slot. Version 2, its model boundaries, and publication policy are specified in [the course document](./courses/electrical_engineering.md). Publication requires review; seed/content sync does not republish a course moved back to draft. This document does not assert the live publication state of any instance.

Skill tracks `sysadmin` and `devops` are accessed via `/learn` and `/courses`, not a new primary-nav slot. `sysadmin` covers workstation and SOHO administration, Linux console, local service troubleshooting, and local container operations (Podman/rootless Docker, systemd unit integration). `devops` owns the delivery pipeline, CI/CD, registries, infrastructure-as-code, orchestration (Kubernetes, AWS), observability, and on-call reliability runbooks. Per-course depth is `SPEC/courses/`.

`devops` is still reached from `/learn` and `/courses`; Stay up and On call are more units on that course page, not a new nav slot.

## Information architecture (target)

### Desktop primary (≤6 + More)

| Slot | Route | Notes |
|------|-------|--------|
| Home | `/dashboard` | Thin shell: next action, streak, progress |
| Learn | `/learn` | One continue action, then subjects. Quests stay below the catalog |
| Courses | `/courses` | Searchable grid. Filters: Languages, Thinking & Strategy, Learning Skills, Technology |
| Practice | `/review` | Spaced review. Programming and chess stay in Courses and More |
| Friends | `/friends` | Friends + light social |

**More (student):** Programming (`/programming`) and chess (`/play`), plus toolkit (flashcards, review, quests, tutor), certificates, leaderboard, search, feedback, admin (role). Parent and teacher primary nav stay as they were.

### Mobile bottom (5)

`Learn · Courses · Practice · Friends · Profile` — Home stays on the logo. Programming and chess are not bottom tabs.

### SQL & Oracle Database

`sql_fundamentals` stays one course at `/sql-fundamentals`. Learners browse three sections: SQL & Modern Oracle, PL/SQL, and Database Administration. Prerequisites are advice, not locks. Modern syntax is labeled with the Oracle version. Examples follow the Oracle Database 26 documentation and are not claimed as live-server runs unless a check actually executed them.

### Explicitly removed from global nav clutter

- Per-deep-track top-level links (`/js-fundamentals`, `/react-fundamentals`, …)
- Labs items (chat, export, referrals, focus) — still routable, under More → Toolkit / lower priority or omitted from default More

## Non-goals (near term)

- Full multi-language Docker code judge
- Native mobile apps
- Video LMS / AI-generated full courses
- New deep track without content DX + IA justification

## Platform priorities (see improvement program)

1. ~~IA + onboarding consolidation~~ (nav + CURRENT freeze)  
2. ~~Auth session hygiene~~ (cookie-first + Bearer dual-support), error contract, `/me/home`  
2b. Email verification + unverified lifecycle (7d inactive / 30d delete) — SPEC 89  
3. Backend modularization of learning core:  
   `services/exam-board`, `next-steps`, `minis-race`, `home`, `submit-lesson`  
4. Exercise type safety + EN gate (all courses; skill tracks via `skill-prompt-en` map)  
5. Strict CI: frozen-lockfile + integration(Redis) + **e2e stack on every push**  
6. Realtime: Redis seek queue + optional Socket.IO redis adapter  
7. Observability: structured JSON logs, `x-request-id`, `/ready` (DB+Redis), latency on `/metrics`  
8. Shared `gradeExercise` (API + client soft-grade aligned)  
9. DB schema domain barrels under `packages/db/src/schema/`  
10. Course slugs: **varchar + app registry** (`isCourseSlug` / `COURSE_SLUGS`) — no ALTER TYPE per course  
11. Onboarding v2: 4 core steps + primary CTA  
12. Mastery: weak lessons → next-steps priority + `/review` queue when ≥2 weak  
13. ~~Freemium matrix + `/billing/entitlements` + PaywallCard~~ — removed; the app is free  
14. Design system light: `components/ui` (Button, Card, EmptyState, Skeleton, Badge)  
15. Content DX guide: `SPEC/CONTENT-DX.md`  
16. Retention emails: CTA buttons, exams in parent digest, inactive nudge  
17. ~~Stripe Customer Portal~~ — removed; the app is free  
18. A11y: skip link, focus-visible rings, MCQ + text + order keyboard  
19. Push re-engage: `POST /admin/ops/push-reengage` (inactive ≥3d)  
20. Admin content: live ExercisePlayer preview + open lesson link  
21. Match keyboard + lesson Esc exit + share profile card  
22. Cron runbook: `SPEC/CRON.md`  
23. OG metadata: `/u/[id]`, `/certificates/[code]` via public APIs  
24. Friend invite deep link `/friends?add=userId` + share cards  
25. Certificate share UI + e2e smoke for profile/friends/cert  
26. Guest friend growth: `/register?friend=` + `/login?friend=` auto-request; guest `/friends?add=` → register  
27. Session security: `GET /auth/sessions`, `POST /auth/logout-others` + profile UI  
28. Dynamic OG images: `opengraph-image.tsx` for public profile + certificate  
29. Lesson focus mode: hide nav chrome + notes/comments (toggle **F** / button)  
30. Lesson submit idempotency: `idempotencyKey` body or header (Redis or memory, 180s)  
31. Lesson summary: per-exercise misses + check `missing` meta  
32. Labs soft-hide: referrals/export/focus/reports only with `?labs=1` or More toggle  
33. Mastery v2: exam fail → review `?from=exam` + wrong types; leeches; spaced re-practice in next-steps  
34. Grade partial credit (projects, comprehension, staticAsserts) used in lesson accuracy  
35. JS static checks + playground hazard preflight + iframe timeout cap  
36. XSS sanitize (comments/notes/tutor/chat); `FEATURE_STRICT_CSRF` **on by default in production**  
37. Feature flags (`resolveFeatureFlags`, `GET /me/flags`, metrics flags)  
38. Ops runbook `SPEC/OPS.md` + course registry `SPEC/COURSE-REGISTRY.md`  
39. Tutor: last-fail context + no-solution-dump guardrail  

### Security & retention pack (2026-08 audit)

48. Judge fail-closed: prod default `JUDGE_MODE=off` unless `docker`; no silent docker→local fallback  
49. ~~Dev billing~~ — removed; the app is free  
50. Security headers: Next CSP baseline + API `X-Content-Type-Options` / `X-Frame-Options` / HSTS prod; nginx headers  
51. Cookie-first web: session `token` omitted from JSON in production unless `X-Issue-Bearer: 1`  
52. Email verification: `email_verified_at` + tokens; resend; soft banner; optional hard gate  
53. Parent invite entropy (16 hex) + claim rate limit; password letter+digit policy  
54. Continue CTA + unified Review inbox (weak lessons + flashcards)  
55. Progressive hints L1–L3; skill tree `/programming/tree`; portfolio `/portfolio`; teacher desk `/teacher`  
56. Landing honesty (core loop only); compact More menu  
57. Account privacy: change password, GDPR JSON export on profile, `POST /auth/account/delete`  
58. Lesson summary `nextLesson` one-tap continue; Learn “mission of the day”  
59. ~~Pricing / dev billing flag~~ — removed; there is no pricing page  
60. Google OAuth (`/auth/oauth/google/*`, `oauth_accounts`)  
61. User TOTP 2FA for all accounts (login challenge + profile enroll/disable)  
62. Family group (seats, invites). A seat does not change access  
63. Teacher homework heat board (`GET /homework/teacher/board`, `/teacher` UI)  
64. Daily mission card (`DailyQuestsCard` on dashboard + learn)  
65. Teacher quick-assign homework from desk; family activate is `POST /family/activate`  
66. ~~Family plan expiry / paid gates~~ — removed  

### UX user pack (SPEC 79)

67. Thin dashboard + single `PrimaryMission`; Learn owns quests/toolkit  
68. Register → `postRegisterPath` (intent/friend/learn); onboarding wizard persona/track  
69. Persona nav (student/parent/teacher) desktop + mobile bottom  
70. Lesson: human miss labels, celebration, share summary, skeleton/retry, hearts low, a11y progress  
71. ~~Course lock labels and paywall recovery~~ — removed; lessons stay open  
72. ⌘K command palette + search tools hub; landing guest trial + persona cards  
73. Streak calendar (dashboard/profile); parent/teacher home shells  
74. Shared `packages/shared/src/ux.ts` pure helpers + unit tests  

### UX polish wave (SPEC 80)

75. Lesson result sheet + explanation delay; coach tip F/Esc  
76. `safeNextPath` + login default `/learn`; `useRequireAuth` deep links  
77. Programming hub continue CTA + freemium + skeleton  
78. Heart regen estimate; review/friends empty states  
79. Profile change role wizard; onboarding complete `value` + exclusive persona  

### UX chrome pack (SPEC 81)

80. PageLoading: quests, flashcards, certificates, play  
81. Sticky Continue on secondary surfaces  
82. `GET /me/hearts` + nav HeartsChrome regen countdown  
83. Offline/network toast + lesson submit retry  

### UX surface quality (SPEC 82)

84. PageLoading: achievements, bookmarks, shop, tutor, leaderboard, challenges, calendar  
85. Courses catalog progress chips + Continue card  
86. Hearts chrome mobile + refresh event after submit  
87. Auto-retry lesson submit on `online`  

### UX hubs / errors / keys (SPEC 83)

88. DeepCourseHub PageLoading for all deep tracks + stack/tree  
89. `error.tsx` toast + bilingual + `global-error.tsx`  
90. Lesson keyboard help modal (`?`)  
91. Sticky Continue hidden during live chess match  

### UX PageLoading sweep (SPEC 84)

92. PageLoading: notes, focus, feedback, portfolio, homework, placement, export, schools, family  
93. Empty states: notes, homework  
94. Sticky hidden during play seek + match  

### Admin / schools / labs / a11y (SPEC 85)

95. AdminShell PageLoading + a11y drawer / landmarks  
96. Admin pages PageLoading (home, users, metrics, feedback, audit, content)  
97. Schools detail + class PageLoading / empty  
98. Referrals + export Labs polish (badge, share, toast)  
99. A11y: muted contrast, reduced-motion, aria-current, sticky complement  

### Labs / tournaments / auth a11y (SPEC 86)

100. Reports Labs polish (badge, toast, PageLoading)  
101. Tournaments list/detail shells  
102. 404 bilingual recovery CTAs  
103. Parent child EmptyState; admin security/courses loading  
104. Login/register alert live regions  

### Studio / classroom / visual (SPEC 87)

105. Node Studio shell (Labs badge, auth, PageLoading)  
106. Live classroom shell (connection status, sticky hide, chat a11y)  
107. Admin appearance polish  
108. Playwright visual regression baseline (`e2e/visual.spec.ts`)  

### Improvement program waves (2026-08)

109. Product funnel: `POST /analytics/events`, first_lesson_complete, exams (no paywall events)  
110. Metrics `productFunnel7d` + admin `GET /analytics/funnel`  
111. Review inbox reasons (`buildReviewReasons` + UI Why)  
112. Freemium content normalize + CI content-gate + e2e-smoke job  
113. MDX `mdxToLesson` + fill/translate markers  
114. Judge queue (memory/Redis) + async run path  
115. Lazy Chessboard; PWA sw.js offline shell; OTel compose profile  
116. Docs sync README/SPEC 01–87 + P2 strategic status  
117. Judge result store + `GET /judge/result/:id` + `POST /judge/worker/drain`  
118. ~~Pricing page and billing service~~ — removed  
119. Classroom live: reconnect + outbound chat buffer  
120. E2E smoke: review, openapi analytics/judge paths  
121. RSC shells: login, register, certificate, public profile, embed playground  
122. Admin metrics product funnel (+ CSV columns)  
123. Visual regression workflow (nightly / path / dispatch)  
124. RSC: `/courses` + `/forgot-password`; funnel bar charts on admin metrics  
125. Visual baselines committed under `e2e/__snapshots__` (public + learn + admin)  
126. E2E loginAsAdmin: API cookie path (robust vs MFA form)  
127. RSC: `/search`, `/certificates`, `/verify-email`  
128. Funnel history: current vs prior window (`productFunnelCompare`, admin UI deltas)  
129. RSC: `/leaderboard`, `/reset-password`  
130. Funnel CSV: `GET /admin/metrics/funnel.csv` + admin download button  
131. RSC: `/challenges`, `/achievements`, `/quests`  
132. Admin home funnel teaser (7d); ops `/metrics` includes `productFunnelHistory7d`  
133. RSC primary: `/dashboard`, `/learn`, `/friends`, `/play`, `/flashcards`, `/review`  
134. RSC core hubs: `/programming`, `/profile`, `/playground`  
135. RSC toolkit: `/shop`, `/tutor`, `/bookmarks`, `/portfolio`  
136. RSC B2B: `/homework`, `/teacher`, `/parents`, `/parents/child/*`, `/family`, schools  
137. RSC labs/secondary: notes, focus, calendar, feedback, export, referrals, reports, placement, tournaments, studio  
138. RSC deep hubs + programming tree/stack + course/lesson shells  
139. RSC admin shells (home + metrics/users/content/… )  
140. Character talent tree (`/character/*`): skill points on level-up, 6 talents, titles/frames  
141. Friend gifts (`/gifts/*`): cheer, hearts, XP, shields, epic avatars/frames, mystery box  
142. Course expansion: logic advanced unit; JS errors/proto; React hooks advanced; shop avatars  
143. Public profile cosmetics (title/frame) + OG card title; friends list title chip  
144. OpenAPI + e2e smoke for `/character/*` and `/gifts/*`; gift claim notifies sender (push)  
145. Achievements: gift_first_send/claim, talent_first/three; evaluate on gift/talent routes  
146. Global leaderboard titles; share card title; dashboard skill-points + Build chip  
147. `/auth/me` backfills progression skill points; character-progression service unit tests  
148. Daily quests: gifts / talents / login (+ titles on API); bump on gift/talent/login  
149. Daily login bonus `POST /me/login-bonus` (streak-scaled XP, dashboard toast)  
150. Level-up loot drops on lesson XP; shop mystery crate + skill-point packs  
151. Content: English travel/email/idioms; speed-reading news/tech units  
152. Character v2: vitality+mentor talents, milestones bonus SP, respec, recommend talent, XP bar UI  
153. Hearts regen respects vitality; next-steps build/gifts CTAs  
154. Courses: SQL windows; Node events/streams; Chess tactics boost; Logic combinatorics  
155. Path badges (course thresholds → SP + notify); profile build panel  
156. Mentor talent deeper progressive hints in lesson player (L4 mentor tip)  
157. Weekly quests: build 3 talents + 5 lessons (`/character/weekly`)  
158. Public profile + OG path badges; weekly card on learn/dashboard  
159. Mentor soft-grade: extra attempts + coach line on wrong  
160. Leaderboard global: path badge icons + count chip  
161. Path badge achievements (first / 3 / all 8)  
162. Ops weekly quest remind cron (`POST /admin/ops/weekly-quest-remind`)  

### Deep improvement program (2026-08) — waves 163–165

163. **Foundation:** batch `buildExamBoard` (units/lessons `inArray`); home BFF prefetches courses + lesson progress for next-steps/exams; explore-course cap; submit side-effects isolated (`submit-side-effects.ts`, best-effort); route latency tags on `/metrics` (`latency.byRoute`); `useApiQuery` / `useApiQueries` on dashboard + learn; idempotency full-body tests  
164. **Learning quality:** mastery priority table + spaced interval tests; adaptive weights numeric validation; review leech primary CTA; soft-grade parity tests (web); content freemium/hints gates; exam fail → review CTA (existing)  
165. **Polish / closeout:** PageLoading review suspense; CRON dry-run notes; no DailyQuests on dashboard (Learn-only); embedded_cpp in deep-track next-steps; program non-goals unchanged (no new primary nav, no CRDT, no store binaries)
166. **Courses + character v3:** path badges expanded (TS/Node/Express/embedded/typing/speed_read); archetypes apply API; synergies Iron Will / Deep Study / Friendly Fire; power score + effective stats UI; lesson/learn Build CTAs; content: english conversation, chess tactics-practice-2, logic deduction, programming forms polish, JS async-fetch-lite, React custom-hook pattern
167. **Student experience + content:** typing daily-drills + EN titles; speed_reading EN free path; programming free js-map-filter; SQL NULL/COALESCE; course detail Continue + unit progress + sticky next; PrimaryMission icons/SP; lesson near-end encouragement
168. **Courses + UX loop:** english meetings/phone unit; node JSON/errors free lesson; express JSON body unit + exam; dashboard course strip + review/quests; ContinueCta icons; programming sticky continue + path bar; lesson wrong-answer nudge; learn course cards color rail
169. **Deep hubs + content:** TS Pick/Required free; QA bug-report practice free; CSS flex gap/center free; DeepCourseHub path bar, unit next, exams ready, sticky continue; review leech-first sort + sticky; profile SP banner → #build
170. **Retention surfaces:** chess opposition free + EN endgame; logic deduction intro free; HTML semantics intro free; flashcards meetings deck + programming map/filter/SQL; quests claim-all + metric deep-links; search quick links; certificates empty CTAs; playground sticky run + next challenge
171. **Campfire syllabus alignment:** JS scope/closures, recursion, this/classes, collections, time, page widgets units; React hooks_more (useRef, useReducer, derived state); programming delegation, classList, fetch/json lessons; CSS positioning & specificity lesson.
172. **Curriculum expansion (waves 1–3):** Wave 1 core skill practice (English everyday dialogues & workplace communication with 2 checkpoints; Chess mixed tactics & endgame conversions with 2 checkpoints; Typing progressive punctuation & sustained accuracy checkpoints; Speed reading WPM tiers & RSVP comprehension checkpoints; Logic multi-step deduction & fallacy checkpoints); Wave 2 applied programming (Programming form/fetch flow; JS async race conditions & DOM debugging; React async state, derived state & error fallbacks; HTML accessible forms, dialogs & landmarks; CSS flex overflow, grid auto-fit & stacking contexts; TypeScript assignability, narrowing & generic constraints); Wave 3 specialist depth (QA Theory 31 lessons enriched to >=3 items with realistic bug/test artifacts + applied scenarios unit; SQL query repair for GROUP BY, Cartesian joins & NULL subqueries; Node process resilience, backpressure & atomic fs; Express validation middleware, async errors & centralized error handler; Embedded C++ safe ISR, buffer guards, failsafe state machine & MISRA guidelines).
173. **Full-stack employability expansion + ForgeBoard local labs:** Added 7 full-stack roadmap deep tracks (`software_testing`, `postgresql_apps`, `git_workflows`, `web_security`, `ai_development`, `nextjs_fullstack`, `applied_algorithms`) routed via `/learn`, `/courses`, `/programming`, and dedicated hub shells (`RSC_SHELL_ROUTES`, no new primary nav slots). Deepened all 18 existing tracks (connected `nodeResilienceScenarios`, `expressResilienceScenarios`, `queryRepairScenarios`, added early terminal/HTTP/Git in Programming, WCAG dialog/live regions in HTML, `@layer`/logical/@container CSS, event loop/`AbortController` JS, strict discriminated unions TS, Thinking in React/URL state/RTL React, fail-fast/shutdown/logs Node, REST/authz Express, Postgres comparison/dataset diagnosis SQL, risk/test-plan QA Theory, local troubleshooting Sysadmin, rollout/restore DevOps, host sim vs MCU debug Embedded C++, engineering comms English, invariants/De Morgan Logic, accuracy-first code/docs drills Typing, spec scanning Speed Reading, endgame review Chess). Delivered 13 runnable `ForgeBoard` local practice packs (`LOCAL_LAB_MANIFESTS`, `/labs/forgeboard-m1..m13-v1.0.0.zip`, `assessmentMode: "local_practice"` — starter/solution/broken verified cleanly with zero solution leakage or self-reported XP).
174. **AI skills stack:** Added 5 deep tracks (`python_for_ai`, `agentic_systems`, `llmops`, `ai_security`, `ai_product`) plus unit `ai_coder_control` on `ai_development` so the IT-AI engineering skills stack is learnable offline inside EduForge without paid model keys, external vector databases, new primary nav items, or new ForgeBoard zip labs (`LOCAL_LAB_MANIFESTS` stays 13). Reached via `/learn`, `/courses`, `/programming`, and `RoadmapCourseHub` RSC shells.
175. **My progress, history & clearer level-ups:** Upgraded `/calendar` into **My progress** backed by shared `learning-progress` aggregation (`GET /learning/progress`, `GET /learning/history`, `PUT /learning/goal`, study-day `GET /learning/calendar`), Dashboard/Profile small calendars switched to recorded study dates (`skill_attempts`), linked from Dashboard/Learn/Profile without new primary nav items, nullable `characters.weekly_target` (`0031_weekly_learning_goal`), daily XP cap applied before level rewards, and explicit course vs character level-up + granted rewards metadata and lesson result UX.

### Deep learning pack (SPEC 90–93)

176. **Learning depth (SPEC 90–91):** `concept` exercise type (theory + key points + code + self-check) · forgetting-curve memory model (`retentionPct` / `dueInDays` on `/review`) · interleaved mixed practice (`/review/mixed`, `GET /review/mixed`, `POST /review/mixed/check`) · 14 new lessons: JS closures/this/event loop, TS conditional/mapped/template-literal types, SQL CTE/indexes/EXPLAIN, English learning skills. Backlog delivered in wave 172.  
177. **Learning depth 2 (SPEC 92):** confidence ratings + calibration card · mistake notebook `/review/mistakes` (exercise-level SRS, migration 0032) · mastery map `/courses/[slug]/mastery` · `explain` exercise type (rubric + tutor feedback `POST /deep/explain-feedback`) · MDX `<!-- concept -->` / `<!-- explain -->` markers + admin forms · capped XP for mixed/mistake practice · js_fundamentals prompt rewrite · CI on `deepImprovements`.  
178. **Admin God Mode (`/admin/users`):** Any admin can hard-delete another account (with school-owner cascade, detaching teacher and pairing seats), set password (destroys sessions, audits `user_set_password`), turn 2FA off (clears TOTP/backup hashes, sets `mfa_exempt = true` for admins, kills sessions, audits `user_mfa_off`), and require 2FA (clears `mfa_exempt`, kills sessions, audits `user_mfa_require`). Own row hides controls; API rejects self-target (`400 self_target`). Step-up enforced with auto-pass when admin 2FA is off. Migration `0035_admin_mfa_exempt`.  
179. **Smarter chess practice & tighter Learn session:**
   - **Chess bot practice (Phase A):** Move selection moved into `@eduforge/chess-core` as `chooseBotMove(fen, level)`. Three calibrated levels:
     - `Learner`: 1-ply search scoring hanging pieces/safe captures and development, with ~25% random blunder moves.
     - `Club`: Depth-2 alpha-beta search with MVV-LVA capture ordering, piece-square tables (development, center control, castling), and occasional second-best move selection (~35%) among moves within 35 cp of best score.
     - `Strong`: Depth-3 alpha-beta search with near-zero noise, offloaded in the browser to a Web Worker (`chess-bot-worker.ts`) to keep board rendering smooth, falling back to Club on failure.
     - Natural opening book for first moves (1. e4, d4, c4, Nf3 and principal replies).
     - Pre-game color selection (White or Black) and level selector (`/play?level=club|learner|strong`).
     - Bot displays level name with no fake Elo; invariant preserved (no DB `chess_games` rows, no Elo changes for bot matches).
   - **Learn UX session fold:**
     - One focused session above the fold: `PrimaryMission` paired with a dedicated explanation line showing recommendation reasoning (weak lesson review, spaced repetition due, exam ready, course progress).
     - Quests start collapsed: Daily and weekly quest cards on `/learn` show compact summaries (e.g. `2 of 3 today`, `1 of 2 this week`) and expand on tap.
     - Course catalog groups remain directly accessible below the session fold.
     - Extra "Practice vs Club bot" link in the Chess course group directly deep-linking to `/play?level=club`.
180. **Clear tasks, robust grading & editor keyboard isolation (SPEC 93):**
   - **Clarity of exercise conditions:** Defined input data, expected outcome, mandatory elements, and validation limits without solution leakage across built-in courses; exercise IDs and student progress preserved.
   - **Expanded normalization & equivalence:** `@eduforge/shared` `normText` unifies Ukrainian apostrophes (`’`, `‘`, `ʼ`, `'`) and quotation styles; `normCode` and `isCodeEquivalent` accept formatting variations in quotes, operator spacing, semicolons, and CSS properties (`font-size`).
   - **Server behavior verification (`code_judge`):** Zero trust for client-reported test passes; execution isolated to Docker sandbox; 503 `judge_unavailable` fallback with retry/switch without heart penalty; dual-mode toggle (behavior vs text) persisted in `localStorage`.
   - **Editor keyboard event isolation (`isTypingTarget`):** Deep detection of Monaco editor, ARIA text entry roles, and text inputs prevents global hotkeys (`f`, `?`, `Esc`, digits) from firing when typing code such as `font-size`.
   - **Open lesson reload detection:** Real-time hash comparison prompts learner to reload updated lesson structure without loss of completed progress.
   - **CMS builder & safe synchronization:** CMS exercise builder supports `code_judge` authoring; `pnpm content:sync` updates `seed` courses safely without touching accounts, progress, or CMS materials.
181. **Comprehensive Learning Quality & Mastery Verification Program (Waves 0–10):**
   - **Canonical skill objectives for all 35 courses:** `packages/shared/src/skills.ts` defines explicit Bloom-level taxonomies, bilingual descriptions, criteria, outcomes, and common learner remediation errors across all 35 courses in the registry. Enforced by automated test gate `verifyAllCoursesHaveObjectives()`.
   - **Four-tier mastery evidence model:** `MasteryEvidenceLevel` (`insufficient_data`, `assisted`, `self_verified`, `retained_verified`) is separate from completion counts. Lesson evidence now excludes non-evaluative formats and theory-only concept acknowledgements and consumes reported hint use, solution views, and wrong attempts. Assistance caps newly earned evidence at `assisted`; prior verified evidence is retained. Persistence and mastery-map inconsistencies remain in the follow-up list below.
   - **Structured feedback contract & environment waiver:** `DetailedFeedback` categorizes errors (`knowledge_gap`, `incomplete`, `accepted_alternative`, `environment_error`). Environment and judge runner failures (`environment_error`) strictly waive heart deductions (`penaltyWaived: true`).
   - **High-signal exercise formats:** Added `composite_artifact` (multi-file projects), `dataset_query` (analytical database queries), and `incident_step` (production incident triage ordering) to the assessment bank.
   - **Deterministic unit exam variants:** `resolveExamVariantId` deterministically hashes `(userId, lessonId, attemptNumber)` across `variant_A`, `variant_B`, and `variant_C` preventing browser-refresh exploitation while rotating across re-takes.
   - **Spaced retention transfer checks:** `isTransferCheckDue(lastVerifiedAt, now)` triggers spaced transfer verification checks at 7-day and 30-day retention intervals to promote `self_verified` mastery to `retained_verified`.
   - **Self-verification sessions & attempt tracking:** Endpoints `POST /learning/self-verify/start` and `POST /learning/self-verify/submit` backed by migration `0038_learning_evidence_and_verification.sql` for recording verification attempts and evidence levels.
   - **Learner agency & UX:**
     - Session duration presets (5m, 10m [default], 20m) persisted in `localStorage`.
     - Real-time syllabus search & filter (by title, exam, lab) on course detail pages.
     - Granular draft persistence and recovery in Monaco / input fields with explicit reset confirmation (↺).
     - Four-tier stepped graduated hints (Principle → Diagnostic → Partial Step → Mentor Tip).
     - Mobile responsive code execution tabs (📋 Task, 💻 Code, ▶️ Output).
     - Contextual ambiguity / issue reporting modal (🚩) sending direct feedback to `/feedback`.
   - **Actionable parent report cards:** 3-part card ("🎯 Чому навчився", "🤝 Де потрібна підтримка", "🚀 Наступний крок") providing clear, human-understandable guidance without raw grade jargon.
   - **ForgeBoard local practice labs validation:** All 13 local practice labs verified with automated lifecycle testing (starter fail, solution pass, broken fail) via `scripts/verify-labs.mjs`.
   - **Dual-locale CMS authoring validation:** CMS `ExerciseBuilder` and `validateExercises` strictly enforce presence of both Ukrainian and English prompts before publication.
   - **Fail-closed judge integrity:** Docker runner isolates student code; production mode strictly enforces fail-closed without silent local fallback.

**What not to build next:** native store apps, full multi-worker judge pool, trained ML ranking, new deep track without CONTENT-DX + IA justification, extra primary nav slots.

### Learning-quality fixes reviewed on 2026-11-15

Commit `2bc27f6` implements numeric tolerances scaled to the quantity, deterministic choice display order with canonical answer indices, assistance-aware lesson evidence, current-version Continue targets, and authenticated submit checks for course visibility, matching slug, and unit exam readiness. Search and the exam board filter unpublished/hidden courses; the board checks current content versions. Laboratory document replacement, analysis settings, and conflict save-as-copy are implemented. Course-specific details are in [Electrical Engineering](./courses/electrical_engineering.md); verification is recorded in [Testing](./11-testing.md#learning-quality-review-2026-11-15).

### Learning-quality follow-up

The first full 36-course depth pass and reproducible audit are in [COURSE-DEPTH](./COURSE-DEPTH.md). It adds foundation transfer lessons, cross-stack and AI applied units, specialist transfer cases, and DevOps/electrical final checks. The audit remains a diagnostic for subsequent per-unit improvements.

Delivered after the review of `2bc27f6`:

- **Last practice:** `user_lesson_progress.last_practiced_at` (migration `0041`) records a successful pass and does not overwrite the first `completedAt`. The mastery map, `/review` retention, and spaced-review due dates use that timestamp when it exists. The map also shows the evidence label.
- **Sessions:** the 5/10/20 control on `/learn` builds the mission from the existing recommendation list: one review, review plus a new lesson, or those plus a close.
- **Review queue:** a failed `/review` request shows a retry state. `?from=exam` names the missed skill, links one short practice, and returns to the interrupted exam. The queue and mixed practice skip unpublished or hidden courses.
- **Lab draft:** a successful project save writes the returned revision into the account-scoped local draft. Logout clears the project list and does not restore another account's draft.
- **Attempt marks:** hint, solution, and wrong-attempt counts are stored with the lesson and restored into the submit payload after reload.
- **Locale:** electrical match cards have `pairsEn`. Laboratory chrome, criterion labels, palette part names, and save errors use the shared `circuitLab` strings. The match keyboard hint uses `lesson.matchKeys`.
- **Streak shield:** a missed day with shields left asks on the dashboard and the lesson summary (`POST /me/streak-shield/use`). Lesson submit no longer spends a shield by itself. `POST /admin/ops/push-reengage` accepts `x-cron-secret` as well as an admin session. Lesson submit bodies are Zod-checked. API logs redact secret-shaped meta keys.
- **Explain restatement:** `gradeExplanation` accepts a long answer that misses the planted stems when it restates the sample's worked numbers (Ukrainian and English cardinals, comma decimals) or reuses enough of one sample's technical words. A bare number list, keyword padding, and a pure synonym essay still fail. The sample is not returned in the grade and is not sent to the tutor. See [SPEC 92](./92-deep-learning-2.md).
- **Early DC labs:** modules 5–8 now have a graded `circuit_lab` on the lesson's own numbers (one resistor, power example, series node, three-resistor loop, parallel pair). The reference schematic passes SPICE, and changing R1 fails.
- **Later circuit labs:** modules whose lesson already states a lumped network now have a graded card on those numbers: power balance (`ee-10-l4`), nodal join (`ee-11-l1`), wiper divider (`ee-13-l4`), sine on one resistor (`ee-19-l4`), series RL (`ee-21-l3`), reactance divider (`ee-22-l2`), resistive power branch (`ee-23-l5`), series resonance (`ee-24-l2`, capacitor-node magnitude I·X at 1000 Hz), constant diode drop (`ee-25-l1`), Zener dropout divider (`ee-27-l4`), square-wave resistor (`ee-41-l4`, 48 V and 12 Ω), fault loop (`ee-52-l1`), resistive line (`ee-53-l1`, 230 V, 0.3 Ω, 11.2 Ω, far end 224 V), and sealed DC coil (`ee-54-l1`). The reference passes SPICE, and changing R1 fails. The constant-drop card uses an ideal 0.7 V source, not a SPICE diode curve. The line card does not add a second resistor for the return conductor.

Still open:

- A graded lab in modules that still have no honest lumped circuit: modules 1–4, and later modules whose lesson is charge, a formula, a device curve, a machine, or a measurement error rather than a network the existing grader can check. Modules 24, 41, and 53 now have one card. Do not copy the divider into a module whose lesson is a different circuit.
- Browser walkthrough of the full lesson and lab flow in UK and EN on desktop and mobile. Unit tests do not replace that check. The streak-shield card, the explain restatement check, and the palette labels have not had that walkthrough.

Run migration `0041_last_practiced_at` before the new column is read in a live database.

### P2 strategic foundations (scaffolds live — see SPEC/P2-STRATEGIC.md)

40. Multi-lang judge `@eduforge/judge` + `POST /judge/run` (`JUDGE_MODE=local|docker|off`)  
41. Video LMS exercise type + player; MDX `videoUrl` authoring  
42. Landing RSC + client islands (strangler, not full rewrite)  
43. MDX pipeline `parseMdxLesson` / `mdxToExercises`  
44. OTel-compatible spans + optional OTLP export  
45. Adaptive next-step re-rank (`adaptiveScore`)  
46. Live classroom Socket.IO + `/classroom/live/[classId]`  
47. Native mobile WebView shell `apps/mobile`  

Still later: CRDT collab, judge worker pool, OAuth/SSO, store binaries, trained ML, full RSC migration, video CDN.

### Auth model (current)

- Primary: **httpOnly** `eduforge_session` cookie (`credentials: include`)  
- Dual-support: `Authorization: Bearer` still accepted; successful Bearer **promotes** cookie  
- Web: no session secret in `localStorage` (legacy key cleared on migrate)  
- Production responses omit raw `token` unless `X-Issue-Bearer: 1` or `ISSUE_BEARER_TOKENS=1`  
- Email verify soft-banner when `emailVerified === false`; hard gate via `FEATURE_REQUIRE_EMAIL_VERIFY`

## KPIs

- Time to first completed lesson  
- D1 / D7 retention  
- Lessons / user / week  
- Exam pass rate  
- Homework completion (B2B)  

## Rules for new work

1. No new primary nav item without removing another or moving to More.  
2. New courses should not require a dedicated root nav entry.  
3. Prefer extending `/learning/next` and `/learn` over new “hub” pages.  
4. Every feature needs a KPI or explicit “labs” label.  
5. SPEC docs: update this file + relevant existing SPEC; avoid unbounded SPEC N+1 for tiny UX tweaks.

## Related

- [01-product-overview.md](./01-product-overview.md)  
- [57-nav-primary.md](./57-nav-primary.md)  
- [65-learning-maturity.md](./65-learning-maturity.md)  
- [58-docs-freeze.md](./58-docs-freeze.md) (historical closeout 01–58; product continued through 71)  
- [COURSE-REGISTRY.md](./COURSE-REGISTRY.md)  
- [OPS.md](./OPS.md) · [CRON.md](./CRON.md) · [CONTENT-DX.md](./CONTENT-DX.md)

### FSRS-4.5 review & cohort metrics

- FSRS-4.5 wired into `/review` queue, spaced review due checks, mistake notebook (`exercise_reviews`), and admin cohort comparison (`GET /admin/metrics/fsrs-cohorts`), gated by `FSRS_SHADOW_ENABLED` / `FSRS_ROLLOUT_PERCENT` (default 0).

### Placement & adaptive difficulty

- Placement test CTA surfaced on large course pages (`sql_fundamentals`, `js_fundamentals`, `chess`, `english`, `programming`, and courses with ≥12 lessons) plus adaptive next-lesson/difficulty suggestions (`review` vs `skip_ahead`, gated in `next-steps.ts` by `ADAPTIVE_DIFFICULTY_ENABLED=0`).

### Certificates with capstone project

- Generic capstone/project lesson detection (`isCapstoneLesson`, `evaluateCertificateEligibility`) in `apps/api/src/services/certificate-rules.ts`, optional passing requirement gated by `CERT_REQUIRE_CAPSTONE=0`, and capstone title displayed on certificates (`CertificateArt`).
### English voice dialogues UI & listening exercises (2026-12-31)

- **Voice dialogues UI (`/courses/english/dialogues`):** RSC shell + client role-play experience for English CEFR A1–C1 with **15 scenarios** (3 per level) in `packages/shared/src/voice-dialogues.ts`, browser `SpeechRecognition` + `speechSynthesis` (`apps/web/src/lib/speech.ts`) with typed text fallback, live target-phrase checklist/feedback, and accessible `aria-live` chat log. Gated behind `VOICE_DIALOGUES_ENABLED=1` (defaults OFF; optional client kill-switch `NEXT_PUBLIC_VOICE_DIALOGUES_ENABLED=0`); course and lesson CTAs stay hidden when disabled. English lessons expose `unitSlug` and link directly to a CEFR-matched scenario via `findRecommendedVoiceScenario`.
- **Listening (dictation) exercise type (`listening`):** added to `ExerciseType`, `exerciseSchema`, `gradeExercise` (`normListeningText` with punctuation/case/whitespace tolerance), `exerciseTypeLabel`, admin exercise builder, and `ListeningExercise` (`apps/web/src/components/exercises/listening.tsx`) with normal/slow browser TTS playback and transcript fallback when TTS is unavailable. Added **44 listening exercises** (at least one in every English language unit across `english.ts`, `english-exp.ts`, and `english-deep.ts`).
