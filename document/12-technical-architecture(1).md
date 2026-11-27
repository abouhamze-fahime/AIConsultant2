# 12 — Technical Architecture

**Project:** AI Assistant — AI consulting website  
**Version:** 1.0 | **Status:** Draft for founder approval  
**Decision owner:** Fahime Abouhamze

## 1. Authority and scope

Reviewed the original AI Assistant Brand Guide and Website Project Brief (9 November 2026), and documents 07–11. The founder approved the website plan structure, design system, UX wireframes, content direction and asset specifications in conversation. Those approvals do not verify business claims or approve individual assets. The brief governs scope and behavior; the brand guide governs identity and voice; documents 07–11 govern page composition, visual rules, interaction, copy and assets respectively. Record conflicts and obtain founder approval rather than silently changing requirements.

Primary conversion is a durably saved consultation request, not a booking or an email delivery. English, LTR, light mode, mobile-first. Five public pages plus custom 404. No accounts, admin panel, chatbot, CRM, payments, cart, public pricing, blog, dark mode or localization at launch. No separate backend service, CMS or microservices unless a documented requirement later justifies them.

## 2. Architecture decision and stack

Use one modular Next.js application and managed external services. Public pages are static where possible; consultation submission and notification retry are dynamic server-only operations. A single repository, one application deployment, versioned database migrations and small typed modules are sufficient.

| Layer | Choice | Status / rationale |
|---|---|---|
| Framework | Next.js App Router, candidate 16.x | Requested framework; candidate major, not verified current |
| UI runtime | React version supported by selected Next.js | Pin compatible versions together |
| Language | TypeScript, strict mode | Requested; explicit contracts |
| Styling | Tailwind CSS, candidate 4.x | Requested; semantic CSS variables, no theme toggle |
| Runtime | Node.js supported LTS, candidate 24.x | Verify hosting and framework compatibility |
| Package manager | npm, committed package-lock.json | Proposed; reproducible npm ci |
| Database | Supabase PostgreSQL, @supabase/supabase-js | Requested; durable records and transactional operations |
| Email | Resend SDK | Requested; notification only |
| Hosting | Vercel Node runtime | Requested; verify plan, region, function limits and scheduler |
| Validation | Zod | Proposed; shared schemas, authoritative server validation |
| Icons | lucide-react | Approved asset specification |
| Quality | ESLint, TypeScript, Vitest, Playwright, axe-core integration | Proposed; minimal focused test suite |

Before scaffolding, verify supported stable releases, peer dependencies, Node support, provider limits, security advisories and licenses against official documentation. Record exact versions in package.json, lockfile and README; pin runtime in .nvmrc and engines and configure Vercel accordingly. Do not use canary builds, floating latest in CI, or blindly upgrade dependencies. No version compatibility or provider plan has been live-verified in this draft. Prefer native HTML/CSS and framework primitives over extra UI libraries. No global state library, ORM, authentication SDK, animation framework or external queue initially.

## 3. System boundaries

```mermaid
flowchart LR
  V[Visitor] --> P[Next.js public pages]
  V --> F[Consultation form]
  F --> A[POST /api/consultation]
  A --> G[Validation and abuse protection]
  G --> S[Consultation service]
  S --> D[(Supabase: request and notification job)]
  S --> N[Notification dispatcher]
  N --> R[Resend]
  N --> D
  C[Authenticated scheduler] --> W[Retry route]
  W --> N
  O[Authorized operator] --> D
```

Browser receives only public content, assets and sanitized form responses. Next.js owns validation, orchestration and all privileged credentials. Supabase is the source of truth for saved requests and notification state. Resend is a downstream notification provider; its failure must not undo persistence. Scheduler triggers bounded retries; operator handles exhausted or ambiguous cases. No public database reads, direct browser writes, or visitor access to operational routes.

## 4. Routes and rendering

| Route | Implementation | Rendering / cache |
|---|---|---|
| `/` | app/page.tsx | Static public content |
| `/services` | app/services/page.tsx | Static |
| `/about` | app/about/page.tsx | Static |
| `/consultation` | app/consultation/page.tsx | Static shell + interactive form |
| `/privacy` | app/privacy/page.tsx | Static approved legal content |
| Invalid URL | app/not-found.tsx | Framework 404; verify actual HTTP status |
| `/api/consultation` | POST route handler | Dynamic Node runtime; no-store |
| `/api/internal/notifications/retry` | GET route handler for proposed Vercel Cron | Dynamic Node runtime; authenticated, no-store |
| `/sitemap.xml`, `/robots.txt` | metadata routes | Environment-aware |

Use shared root layout, lang=en, semantic header/main/footer, skip link, unique H1 and page metadata. CTA everywhere points directly to `/consultation#consultation-form`, local anchor on consultation page. Preserve 360×800 hero comprehension requirement without fixed heights. No request-specific cookies or headers in public layouts unless justified; keep static optimization. No static export because server endpoints are required. Never cache form responses or personal data. Verify metadata routes, canonical URLs, social image and preview noindex; production indexing only after launch approval. Robots rules are not access control.

## 5. Repository structure

```text
project/
├── AGENTS.md                     # later approved coding instructions
├── README.md                     # setup, commands, architecture and operations
├── package.json
├── package-lock.json
├── .nvmrc
├── .env.example                  # names and safe examples only
├── .gitignore
├── next.config.ts
├── tsconfig.json
├── eslint.config.mjs
├── postcss.config.mjs
├── vercel.json                   # scheduler only after plan validation
├── public/assets/{brand,images,illustrations}/
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── globals.css
│   │   ├── page.tsx
│   │   ├── services/page.tsx
│   │   ├── about/page.tsx
│   │   ├── consultation/page.tsx
│   │   ├── privacy/page.tsx
│   │   ├── not-found.tsx
│   │   ├── error.tsx
│   │   ├── sitemap.ts
│   │   ├── robots.ts
│   │   ├── favicon.ico
│   │   ├── icon.svg
│   │   ├── apple-icon.png
│   │   ├── opengraph-image.jpg
│   │   └── api/
│   │       ├── consultation/route.ts
│   │       └── internal/notifications/retry/route.ts
│   ├── components/
│   │   ├── ui/                  # buttons, links, field primitives, status
│   │   ├── layout/              # Header, MobileNavigation, Footer, PageContainer
│   │   ├── sections/            # Hero, ProblemCard, ServiceCard, ProcessSteps, FounderProfile, FAQ, ConsultationCTA
│   │   └── forms/               # ConsultationForm, FieldError, SubmissionStatus
│   ├── content/                 # typed page copy, FAQ, approved service data
│   ├── config/site.ts           # public identity, routes, metadata
│   ├── features/consultation/
│   │   ├── schema.ts            # browser-safe validation and field definitions
│   │   ├── contracts.ts         # request/response types and status codes
│   │   └── server/
│   │       ├── service.ts       # orchestration and business invariants
│   │       ├── repository.ts    # persistence and atomic job operations
│   │       ├── notifications.ts # dispatcher, retry and reconciliation
│   │       └── abuse.ts         # distributed abuse protection
│   ├── lib/server/
│   │   ├── env.ts
│   │   ├── supabase.ts
│   │   ├── resend.ts
│   │   └── logger.ts
│   └── types/database.ts        # generated from migration schema
├── supabase/migrations/
├── tests/{unit,integration,e2e}/
└── docs/                        # original documents, 07–16, decision log, asset register
```

Paths are proposed; do not create empty abstractions merely to match the tree. Use @/* alias to src. Route handlers parse and map HTTP only; feature service owns workflow; repository owns database operations; provider adapters own SDK calls. UI must not import server modules. Mark privileged modules with `import 'server-only'`. Use type-only imports for contracts. No secrets in shared config or client bundles. Avoid barrel exports that mix server and client modules.

## 6. UI and content implementation

Server Components by default. Client boundaries only for mobile menu, consultation form, interactive FAQ if native details/summary is insufficient, and error boundary where framework requires. No root-level client provider without a demonstrated need. Local form state retains values during recoverable errors; no localStorage or sessionStorage for consultation PII. Native HTML labels, autocomplete, error associations, live region, focus management and disabled pending submit. Confirmation replaces form after verified persistence; no appointment promise. Mobile menu inline disclosure, Escape and focus return, non-sticky header.

Use globals.css semantic tokens from 08; Tailwind mapping appropriate to selected version (v4 candidate uses CSS-first theme mapping). Inter headings and Work Sans body via next/font or licensed local WOFF2; no Persian font at launch. Preserve approved 640/768/1024/1280 breakpoints, 1200px container, 640px form, 20px mobile gutters and 48px desktop gutters where space permits. Use Next Image for suitable raster assets, explicit dimensions/sizes, lazy loading below fold and measured LCP optimization. Initial mobile image budget 250 KB, fonts 150 KB; no decorative asset required to understand hero. Use approved Lucide icons and accessible text labels. No unapproved artwork, external image hotlinks or fictional evidence.

Keep page copy in typed content modules, not duplicated in components. Do not parse draft Markdown into production automatically. Internal CONFIRM/BLOCKED/OPTIONAL markers stay in documentation; unresolved optional sections omitted; required legal/identity/service facts block production launch. Preview may use clearly internal text-only prototypes. Use a release checklist rather than inventing a CMS or runtime approval workflow.

## 7. Consultation transaction and failure semantics

Proposed POST JSON contract; detailed field limits, schema, SQL, status codes and retry rules follow in document 13. Required fields: name, work email (personal domains accepted), business name, team size, main challenge; optional website. Team bands 1–4, 5–10, 11–25, 26–50, 51+ remain subject to founder confirmation. No confidential information, marketing opt-in or calendar.

1. Browser creates a cryptographically random idempotency key per logical submission. Keep it through timeout, network error and unknown outcomes. Disable repeated clicks while pending; server deduplication remains authoritative.
2. Handler checks method, content type, body size, origin policy and abuse limits. Validate/normalize fields server-side; return safe field errors. Never trust client validation.
3. Atomically insert request and one pending notification job in a database transaction (e.g. restricted Postgres RPC). Unique idempotency key and canonical payload fingerprint distinguish identical retry from conflicting payload. On same key/same payload return existing state; on different payload return conflict, never overwrite. Do not create a new key automatically after an ambiguous save; resolve existing attempt first. A definitively rejected unsaved request may be corrected and retried as a new logical attempt.
4. Only after commit, attempt to claim the job and send notification within a bounded request time. If provider fails, times out, or job cannot be dispatched, return saved-delayed. A crash after commit leaves recoverable pending work. Never rely on unawaited background promises.
5. Record provider acceptance and message ID, or failure category and next retry time. Provider acceptance is not inbox delivery. Return saved-success only after durable save and recorded acceptance; otherwise saved-delayed when save is confirmed. Unknown database outcome is not a definite failure or success; retry same key.
6. Scheduler claims due jobs atomically using leases/row locking; dispatches small batches; records outcomes and releases/recovers expired claims. Stable provider idempotency key per notification; verify provider retention window and retry within it where possible. If acceptance is ambiguous beyond that window, stop automatic retries and reconcile manually to reduce duplicate emails. Exactly-once external email delivery cannot be guaranteed.

| Outcome | UI behavior |
|---|---|
| Invalid fields | Inline errors, focus first invalid field, retain values |
| Saved and notification accepted | “Thank you. Your consultation request has been received. We’ll contact you using the email address you provided.” |
| Saved but notification delayed | “Your request has been saved. A notification is delayed, but you do not need to submit it again.” |
| Confirmed save failure | “We couldn’t save your request. Please try again. Your details are still here.” |
| Unknown outcome | Explain inability to confirm; retain values and retry same key |
| Rate limited | Safe retry guidance; retain values |

No automatic email to visitor is in scope. Notification should contain minimum necessary information, preferably request reference and restricted review instructions; confirm operational usability and approved data handling before choosing payload. Never put visitor input into email headers without validation; escape HTML or use plain text. Do not fetch visitor-provided website URLs.

## 8. Data and security architecture

Proposed tables: consultation_requests (UUID, created_at, normalized fields, idempotency key, payload fingerprint) and notification_jobs (unique request reference, state, attempts, next_attempt_at, lease, provider ID, sanitized failure category). Separate job state from business review state. Atomic insert and claim operations, foreign key, unique constraints and indexes for due jobs. Exact DDL and retention process deferred to 13. Enable RLS and deny anon/authenticated access; explicitly restrict grants and RPC execution (including PUBLIC). Use server-only privileged client; service role bypasses RLS, so isolate it and never treat RLS as protection from privileged code. Prefer narrowly scoped database role/RPC where supported. No browser Supabase client needed. Operator access via restricted Supabase dashboard or approved secure method, MFA and least privilege; no admin UI.

Abuse protection: proposed shared durable rate limiter using atomic database counters with expiry, not process memory; combine trusted platform IP signal (verify proxy semantics), global limits and optional honeypot. Hash IP with server secret, short retention; do not log raw IP or rely on spoofable headers. Set body and field size limits, reject unexpected content types, no permissive CORS; same-origin policy and Origin checks are defense in depth, not bot protection. Escalate to accessible challenge only if justified. Define thresholds and failure behavior in 13; fail safely with retry guidance if limiter unavailable. Never silently discard legitimate requests. Avoid collecting extra PII.

Use HTTPS, security headers (CSP tested with Next.js scripts, frame-ancestors, nosniff, referrer policy, permissions policy; HSTS after domain verification). Avoid unsafe HTML rendering; validate URLs and allow only http/https where needed. No user-controlled redirects or outbound fetches. Keep dependencies audited; review advisories before release. Sanitize errors and structured logs; never log form body, email, challenge, credentials or raw provider payload. Protect scheduler with bearer CRON_SECRET, constant-time comparison where practical, reject unauthorized calls before database work. Scheduler GET is a machine-only side effect required by proposed provider; no public links or caching. Verify platform authorization behavior.

## 9. Configuration and environments

| Variable | Exposure | Purpose |
|---|---|---|
| SITE_URL | Server/build, nonsecret | Approved canonical origin |
| SITE_ENV | Server/build | local, preview, production |
| SUPABASE_URL | Server only by convention | Environment-specific project |
| SUPABASE_SERVICE_ROLE_KEY | Secret | Privileged server operations; confirm chosen key type |
| RESEND_API_KEY | Secret | Email sending |
| NOTIFICATION_FROM | Server config | Verified sender |
| NOTIFICATION_TO | Server config, restricted | Approved recipient |
| CRON_SECRET | Secret | Retry endpoint authentication |
| RATE_LIMIT_HASH_SECRET | Secret | Pseudonymize rate-limit identifiers |

Validate environment lazily at server entry points or startup checks; static builds must not need production secrets. Validate production configuration in release gate. No NEXT_PUBLIC secrets; .env.example contains names only. .env.local ignored. Use separate local Supabase or test project, isolated preview project and production project. Preview emails go only to test recipient or mocked adapter; disable production scheduler in preview. Never copy production personal data to test. Vercel environment scopes, secret rotation, MFA, restricted access, protected previews and production deployment approvals. Confirm data regions, provider terms, costs and account ownership before launch.

## 10. Notification operations and deployment

Proposed retry policy: immediate attempt plus up to three automatic retries (e.g. 5 minutes, 30 minutes, 2 hours after preceding failure), with bounded backoff and jitter, respect provider retry-after; permanent errors stop early. Final values depend on provider idempotency window and scheduler plan. Due-time is earliest eligible time, not guaranteed execution time. Vercel Cron candidate every 5 minutes; verify plan supports cadence, duration and authentication; if not, choose approved plan or authenticated external scheduler before launch. No assumption free tier supports this. Prevent overlapping runs through database leases; cap batch size and runtime. Record exhausted/ambiguous jobs and make them visible through restricted dashboard query; operator reviews daily as proposed, with independent alerting or documented manual checks even when Resend fails. No public response-time promise. Confirm owner, monitoring cadence, recipient, verified sender and escalation before launch.

Deploy from protected main branch after CI and preview approval. Apply versioned migrations to isolated environment first, then production using controlled release step; backward-compatible schema changes before app deploy, destructive changes separately after backup and approval. Never run migrations on every function invocation. Rollback app deployment does not roll back database; maintain compatible schema and documented recovery. Verify backup availability and restore procedure against selected Supabase plan; no assumed recovery guarantee. Retention and deletion policy approved before production; include jobs, logs, backups and email copies. Handover source access, configuration names, migrations, access rules, retry/reconciliation runbook and operating guide.

## 11. Quality gates and implementation sequence

Suggested npm scripts: dev, build, start, lint (`eslint .`), typecheck (`tsc --noEmit`), test (Vitest run), test:e2e (Playwright). Use npm ci in CI; lint, typecheck, unit/integration tests, production build, browser smoke tests. Do not assume next lint exists. Test real database transaction/RLS with isolated Supabase; mock Resend failures and run controlled provider smoke test. Verify concurrent identical requests, conflicting keys, timeout after commit, crash before notification, overlapping retry workers, expired lease, provider ambiguity, rate limiting, invalid inputs, unauthorized endpoint and no PII in logs. Verify saved requests survive email failure. Test all routes and CTA anchors, mobile menu, form keyboard/focus/status, 320–1440px reflow, 360×800 first screen, contrast 4.5:1 normal and 3:1 large/essential UI, reduced motion, metadata and actual 404 status. Three representative users submit within two minutes per brief. Measure LCP ≤2.5s, INP ≤200ms, CLS ≤0.1 as goals, not measured results; use lab diagnostics before launch and field data when available. Build alone is insufficient.

Implementation order: (1) approve architecture and 13 contracts; verify versions/provider plans; (2) scaffold and CI; (3) shared tokens/layout and static pages with internal approved copy; (4) migrations, access rules, transaction and integration tests; (5) form and notification dispatcher; (6) retry scheduler and operator workflow; (7) approved assets/content/privacy and metadata; (8) accessibility, performance, security and deployment checks; (9) founder launch approval. No production data before privacy and operations approval.

## 12. AI-assisted development rules and open decisions

AI coding agent must read docs 07–13 and original brief/brand guide before editing; follow approved scope, document assumptions and ask before changing public behavior, schema, dependencies or provider configuration. Work in small reviewable changes; add tests for changed behavior; run checks and report actual results, not claimed success. Never invent credentials, service claims, legal text or assets; never expose secrets, disable RLS, bypass validation or use production data in tests. Do not add features outside scope. Keep architecture decisions in docs/decision-log.md and update README when commands/config change. Detailed AGENTS.md follows later.

| Decision | Status |
|---|---|
| Modular monolith, App Router, static-first rendering, route handlers | Proposed for approval |
| Candidate versions, npm, Zod, test tooling | Proposed; compatibility verification pending |
| Transactional notification job, idempotency and retry leases | Proposed; detailed SQL/API in 13 |
| Database-backed rate limiting and security controls | Proposed; thresholds and privacy review pending |
| Scheduler cadence, retry count, hosting plan and regions | Proposed; provider validation and owner approval pending |
| Final brand name/logo, domain, service scope, founder biography and evidence | Open business decisions |
| Consultation duration, team bands, follow-up and delivery responsibilities | Open business decisions |
| Privacy identity, jurisdiction, retention, provider terms, contact | Launch blockers |
| Sender, recipient, review owner, monitoring, restricted access and recovery | Operational launch blockers |

No application code, database, deployment or provider accounts have been created or tested by this document. Exact versions, hosting limits, costs, legal requirements and security effectiveness remain unverified. Approval establishes architecture direction, not production readiness. Next: 13-database-api-specification.md with concrete schema, migration/RLS, API contracts, validation, idempotency, rate limits and notification state machine.
