# AGENTS.md — AI Assistant website development instructions

Version 1.0 | Final specification draft for founder review | Decision owner: Fahime Abouhamze

## 1. Mission and current status

Build a professional, English-language, mobile-first Next.js consultancy website for founders and managers of businesses with 5–50 employees. Explain practical AI adoption and invite a free, no-obligation initial consultation. The primary conversion is a **durably saved consultation request**, not a booking, click, email delivery or guaranteed response.

Documents 07–16 have been approved in conversation as specification directions. Their internal draft labels and unresolved decision registers are retained; approval does not confirm business facts, authorize spending or deployment, or prove that code works. This AGENTS.md itself awaits founder review. No implementation or test success is established by the documentation. Inspect the actual repository before assuming any work exists.

## 2. Read the source documents before editing

Keep the original files unchanged in `docs/` (or locate them in the supplied package before repository setup). Read all of them before implementation; reread the relevant sections before each task. Do not substitute this summary for detailed requirements.

| File | Authority |
|---|---|
| AI_Assistant_Brand_Guide.docx | Identity, positioning, voice and source palette |
| AI_Assistant_Website_Project_Brief.docx | Scope, behavior, mandatory acceptance and handover |
| 07-website-plan.md | Sitemap, page structure, journeys and CTA |
| 08-design-system.md | Semantic tokens, typography, layout, component states |
| 09-ux-wireframes.md | Desktop/mobile composition and interaction |
| 10-website-content.md | Draft copy, FAQ, metadata and publication blockers |
| 11-asset-library.md | Asset specifications, licensing, dimensions and placement |
| 12-technical-architecture.md | Stack, boundaries, repository and environment model |
| 13-database-api-specification.md | Schema, validation, HTTP contracts, idempotency and jobs |
| 14-seo-performance.md | Indexing, metadata, budgets and measurement |
| 15-testing-acceptance.md | Traceability, known implementation gaps, test matrix and release gates |
| 16-deployment-maintenance.md | Accounts, deployment, DNS, monitoring, recovery and operations |

The brief governs scope/behavior; the brand guide governs identity/voice; the numbered documents elaborate their respective domains. Later detail is not automatic permission to override earlier requirements. If requirements conflict, record both exact references, impact and proposed resolution in `docs/decision-log.md`; ask the founder before changing public behavior, data contracts, scope, dependencies or provider configuration. Do not silently reconcile conflicting requirements. If a source is missing, request it and identify blocked work.

## 3. Working agreement

- Inspect repository status, existing instructions, lockfile and tests before modifying anything. Preserve unrelated changes. Never overwrite user work or rewrite history without authorization.
- For each task, identify source requirements, propose a small implementation plan, list affected files, dependencies, risks and open decisions. Implement in reviewable increments. Ask only for decisions that actually block the current increment; use safe local placeholders for reversible work and label them.
- Use the approved architecture, avoid speculative abstractions, and do not add dependencies merely for convenience. Verify stable compatible versions, licenses and security advisories against official sources; pin versions and commit the lockfile.
- Do not invent business claims, credentials, assets, legal terms, contact details, costs, client evidence or test results. Keep CONFIRM/BLOCKED/OPTIONAL markers in documentation, never in public production copy.
- Add regression tests for changed behavior. Run applicable checks, report exact commands, results and blockers. Never describe unrun tests as passed. Do not weaken assertions, disable RLS, suppress errors or bypass validation to obtain a green build.
- Maintain `docs/decision-log.md` and an implementation status record with requirement references, changed files, test evidence, open issues and next step. Update README when setup or commands change. These are proposed implementation bookkeeping files, not new product features.
- Never purchase services, create production resources, change DNS, send real email, apply production migrations, delete real data or deploy/index production without explicit founder authorization for that action. Approval of this file is not such authorization.

## 4. Scope and visitor experience

Public routes: `/`, `/services`, `/about`, `/consultation`, `/privacy`, custom framework 404. Header Home, Services, About and consultation CTA; Privacy in footer. FAQ embedded in relevant pages. CTA on every page links directly to `/consultation#consultation-form` (local anchor on consultation page). No extra public pages unless approved.

Home sequence: hero (audience, offer, benefit, action), recognizable workflow problems, service explanation, four-stage process, founder/trust, FAQ, final CTA. Use draft headline “Put practical AI to work in your business.” and CTA “Request a consultation”. Initial conversation is free and without obligation; no appointment or response-time promise. At 360 × 800 CSS px, initial screen communicates identity, audience, benefit and form entry point without scrolling; do not force fixed heights or sacrifice accessible reflow. Follow 07 and 09 for each page and responsive layout. Non-sticky header, inline mobile disclosure, keyboard/Escape/focus behavior, text-first mobile hero and single-column form.

Out of scope: payments, shopping cart, public pricing pages, accounts, admin panel, chatbot, CRM, blog, calendar booking, automatic visitor email, dark mode, localization, CMS or separate backend service. Do not expand scope because a library offers a feature.

## 5. Brand, content and assets

Working name AI Assistant conflicts with revised Equip with AI logo; final identity is open. Do not publish inconsistent identity or recreate an unapproved logo. Founder-led, calm, practical, plain English, trust before persuasion. Use first-person founder copy where specified in 10. The four stages are diagnose, prioritize, implement, enable and review; actual service categories, deliverables and partner/support roles still need confirmation. Examples are illustrative, not client results. AI outputs may need human review; avoid guaranteed ROI, invented credentials, comparisons, proprietary-platform claims and unsupported expertise.

Use 10 as copy source, not an automatic Markdown-to-public-page pipeline. Store approved copy in typed content modules. Omit unapproved optional material; required identity, service and privacy facts block launch. No fabricated founder photo, testimonial, client logos or dashboard. Use typography-first fallback if hero assets are not approved. Use approved SVG logo/mark, Lucide line icons, authentic photography with permissions, local licensed Latin fonts, favicon/Apple icon and 1200×630 social image per 11. Keep asset register with source, license, permission, dimensions, size, alt text and approval. Decorative images have empty alt; meaningful images have appropriate descriptions. Do not hotlink or expose master assets containing private metadata.

## 6. Design and accessibility

Follow 08 exactly for semantic token definitions and responsive variants. Light mode only; restrained navy sections are allowed. Source palette: navy #102B55, blue #1769D2, cyan #27B9F5, pale #F4F7FC, purple #713CEB. Surface #FFFFFF, muted text #475569, decorative border #DCE3ED, control border #64748B, primary hover #0B2040, disabled background #E2E8F0, error #B42318, success #166534, warning #92400E. Purple selective, cyan decorative on light backgrounds; do not use low-contrast pairings for text or essential controls. Use semantic CSS variables and Tailwind mapping, not scattered hardcoded colors.

Inter headings, Work Sans body; no Persian font at launch. Desktop H1 56/64, H2 40/48, H3 24/32; mobile H1 36/44, H2 28/36, H3 22/30; body 16/26. Use full scale from 08. Four-pixel spacing basis, 20px mobile and 48px desktop gutters where space permits, 1200px container, 640px form, 48px primary controls, breakpoints 640/768/1024/1280. Use shared component variants and specified spacing/radii.

WCAG 2.2 AA testing baseline per 15. Normal text contrast ≥4.5:1; large text and essential non-text UI ≥3:1 as applicable. Semantic landmarks, skip link, logical headings, visible focus, keyboard access, reduced motion, no horizontal overflow at 360px, zoom/reflow, labels and autocomplete, associated errors and live status. Never rely on color alone. Verify with axe and manual keyboard/screen reader checks; automated scans alone are insufficient.

## 7. Architecture and repository

One modular monolith: Next.js App Router, strict TypeScript, Tailwind, npm, Supabase PostgreSQL, Resend, Vercel Node runtime, Zod, Lucide React, ESLint, Vitest, Playwright and axe integration. Next 16.x, Tailwind 4.x and Node 24.x are candidates, not verified pins. Verify supported stable versions and provider constraints before scaffolding. No ORM, global state library, animation framework or extra UI kit without justified approval.

Use Server Components by default; client boundaries for mobile menu, form, FAQ only when needed and framework error boundaries. Static public routes; dynamic server handlers for submission and retries. No static export. Keep route handlers thin; service owns workflow, repository owns persistence, adapters own provider calls. Mark privileged modules `server-only`; no mixed client/server barrels. No browser Supabase client for consultation data.

```text
AGENTS.md
README.md
.env.example
.nvmrc
package.json / package-lock.json
next.config.ts / tsconfig.json / eslint.config.mjs
vercel.json (scheduler only after verification)
docs/ (source documents, decisions, evidence)
public/assets/{brand,images,illustrations}/
src/app/ (pages, layout, globals, metadata, not-found, error)
src/app/api/consultation/route.ts
src/app/api/internal/notifications/retry/route.ts
src/components/{ui,layout,sections,forms}/
src/content/
src/config/site.ts
src/features/consultation/{schema.ts,contracts.ts,server/}
src/lib/server/ (env, supabase, resend, logger)
src/types/database.ts
supabase/migrations/
tests/{unit,integration,e2e}/
```

Do not create empty abstractions solely to match this tree. Follow 12 for detailed responsibilities.

## 8. Consultation form and HTTP contract

Required: name, work email (personal domains accepted), business name, team size, main challenge. Optional website. Candidate bands 1–4, 5–10, 11–25, 26–50, 51+; do not reject visitors outside target audience. No marketing opt-in. Include short privacy notice/link and warning not to enter confidential information. Use accessible pending, error, saved and delayed states. Retain values after recoverable errors in memory, not localStorage/sessionStorage. Disable repeated clicks while pending, but server deduplication is authoritative.

Implement `POST /api/consultation` with JSON and UUID `Idempotency-Key` per 13. Use shared Zod schema and authoritative server validation; normalize consistently before fingerprinting. Follow exact field codes, length limits, status codes and response discriminants in 13 after resolving documented contract gaps. Enforce bounded streamed body reading, content type, origin policy, safe field errors, no permissive CORS, distributed abuse limits. Never fetch visitor-supplied URLs. Responses must be no-store and sanitized.

Visitor copy (preserve exact wording):
- Saved: “Thank you. Your consultation request has been received. We’ll contact you using the email address you provided.”
- Saved, notification delayed: “Your request has been saved. A notification is delayed, but you do not need to submit it again.”
- Confirmed save failure: “We couldn’t save your request. Please try again. Your details are still here.”
- Unknown outcome: “We couldn’t confirm whether your request was saved. Please try again. Your details are still here.”

Only report saved when persistence is confirmed. On unknown outcome retain key and payload; retry same logical submission. Do not automatically generate a new key or allow changed payload to silently overwrite an existing request. Resolve ambiguity before starting a new logical attempt. Same key/same normalized payload returns existing result; same key/different payload conflicts. No duplicate logical record or notification job.

## 9. Database and security invariants

Use versioned PostgreSQL migrations and generated database types. Tables per 13: `public.consultation_requests`, `public.notification_jobs`, `public.rate_limit_buckets`. Unique request idempotency key, canonical SHA-256 payload fingerprint, unique notification request FK, constrained state/attempts/leases, due-job indexes. Create request and pending job atomically in one transaction. Only send email after commit. Supabase is source of truth; email failure never undoes persistence.

Enable RLS and explicitly revoke unnecessary table and function grants from PUBLIC, anon and authenticated. Restrict RPC execution, fixed search_path and qualified objects where privileged functions are used. Service-role bypasses RLS: protect server code and credentials. No public list/read/write access. Operator uses approved restricted dashboard or secure method, MFA and least privilege; no admin UI.

Use atomic database-backed rate limiting, trusted platform IP signal verified against proxy semantics, HMAC pseudonymous keys and approved short retention. No raw IP storage/logs or arbitrary forwarded-header trust. Candidate limits 5/15min and 20/24h plus global emergency limit remain open. Fail safely if limiter unavailable; never silently discard legitimate requests. Accessible additional challenge only if approved.

Use HTTPS, tested CSP and security headers per 12; no unsafe HTML, open redirects, arbitrary outbound requests or secret leakage. Never log form body, name/email/challenge, raw IP, credentials or raw provider responses. Use sanitized correlation IDs, categories and aggregate counts. No production PII in tests, AI prompts or issue trackers.

## 10. Notification workflow

After durable save, attempt bounded immediate dispatch. Claim jobs atomically with lease token/expiry, increment attempts consistently, record provider acceptance/message ID or sanitized failure and next eligibility. No unawaited background promises. Recover expired claims safely; stale workers must not overwrite newer claims. Follow exact state machine in 13, including accepted, permanent failure, exhausted and reconciliation outcomes. Acceptance is not inbox delivery.

Use stable provider idempotency key and immutable notification payload/config across retries. Verify Resend idempotency window and track first possible acceptance age; if ambiguous beyond guarantee, stop automatic resend and reconcile manually. Exactly-once external email delivery cannot be promised. Proposed immediate attempt plus three retries at 5min, 30min, 2h after preceding failure; verify provider limits, retry-after, jitter, plan and owner approval. Permanent errors stop early. No infinite retries.

Machine-only `GET /api/internal/notifications/retry` with authenticated bearer CRON_SECRET as designed in 12–13; verify platform header behavior, reject unauthorized calls before DB work, no-store, bounded batch/runtime, atomic claims. Proposed five-minute scheduler cadence is not a guaranteed send time. Do not enable production cron until plan and recovery are verified. Preview cannot process production jobs. Provide restricted operator visibility independent of Resend, including exhausted and ambiguous jobs. Minimize notification content; recipient, sender and full challenge vs reference remain open. No visitor autoresponder or delivery webhooks unless separately approved.

## 11. Known implementation readiness blockers (from 15)

Do not treat approval of 13 as executable SQL completion. Before backend acceptance:

1. Complete atomic submission, claim/completion and rate-limit RPC migrations; baseline DDL and pseudocode are insufficient.
2. Explicitly address PUBLIC revokes/default EXECUTE, state/lease constraints and role tests.
3. Complete Zod normalization and reconcile API response/replay semantics, streamed body cap and origin policy against 13 and 15.
4. Verify provider idempotency age tracking, immutable retry payload and safe reconciliation.
5. Test migrations, RLS, grants, transactions, concurrency, stale leases and failure recovery on isolated PostgreSQL/Supabase.

Record corrections and obtain founder review when behavior changes. Do not claim these gaps are fixed until executable evidence exists. Review all detailed findings in 15, not only this list.

## 12. Configuration and SEO/performance

Environment names: SITE_URL, SITE_ENV, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, RESEND_API_KEY, NOTIFICATION_FROM, NOTIFICATION_TO, CRON_SECRET, RATE_LIMIT_HASH_SECRET. Document 14 additionally proposes nonsecret SITE_INDEXABLE, default false, true only after launch approval. Validate configuration at appropriate server/build boundaries; static build must not require production secrets. `.env.example` names/safe placeholders only, `.env.local` ignored, no NEXT_PUBLIC secrets. Separate local, protected preview and production DB/keys/recipients. No real PII copied to test.

Unique titles/descriptions per 10/14, canonical HTTPS origin, sitemap, robots, Open Graph and browser icons. Preview protected and noindex; robots is not access control. Do not infer indexability from NODE_ENV. Rebuild static metadata after flag change. Correct 404 status. Structured data only verified facts and approved entity type; no fabricated reviews or location. No optional analytics/tracking until provider, consent, privacy and retention approved. Search Console setup only with founder authorization.

Targets: LCP ≤2.5s, INP ≤200ms, CLS ≤0.1; measure field 75th percentile when sufficient data exists. Initial mobile images ≤250KB, fonts ≤150KB. Additional proposed budgets compressed JS ≤200KB, CSS ≤50KB, total ≤650KB per initial route; mobile Lighthouse ≥90 target. Follow 14 for measurement protocol and API budgets. Use Next Image, dimensions/sizes, lazy below fold, measured LCP optimization, local licensed fonts and minimal JS. Do not sacrifice persistence correctness or accessibility for speed. Report lab vs field and actual measurements, not guarantees.

## 13. Testing and acceptance

Follow all test IDs and evidence requirements in 15. Use synthetic fixtures and isolated environments. Unit tests for validation, normalization and logic; integration tests against actual isolated PostgreSQL for SQL, RLS, RPCs, concurrency and rate limits; API contract tests; Playwright end-to-end, browser and responsive checks; axe plus manual accessibility; SEO/performance and operational drills. Mock provider failures deterministically and separately run approved controlled real-provider tests. No production data or uncontrolled load tests.

Required checks include npm ci, lint, typecheck, unit, integration, E2E and npm run build (final script names per 15/README). Verify duplicate clicks/replays, same-key conflict, network interruption, unknown save outcome, database outage, provider rejection/timeout, worker crash, overlapping claims, exhausted retries, unauthorized access, missing secrets, preview isolation. Test every CTA, form error/status and 360px reflow. At least three representative users each complete valid mobile form in under two minutes; record actual evidence without coaching. Founder approval is not a substitute.

Release gates: G01 implementation readiness; G02 CI; G03 preview verification; G04 business acceptance; G05 operational readiness; G06 explicit production release and smoke tests. Mandatory failed/blocked/unrun tests block launch. Critical/high defects block; additional nonmandatory targets may receive explicit documented exception only as allowed in 15. Record test ID, commit, environment, expected/observed, status, sanitized evidence, defect and retest. Never fabricate pass results.

## 14. Deployment and maintenance

Follow 16. Founder-owned Git/provider/domain accounts, MFA, least privilege, protected main, reviewed PRs and CI. Verify commercial hosting terms, Node support, regions, scheduler cadence/runtime, backups, provider idempotency and costs from current official sources. Prior cost scenarios $45–65 USD/month core providers are estimates only, not selected plans or current quotes. No purchase without approval.

Local → protected preview → approved production candidate. Apply reviewed backward-compatible migrations to preview first, test, then authorized production migration before compatible app deploy. Prevent automatic main-branch deployment from bypassing migration/approval gates. Do not edit applied migrations; use forward migrations and expand/contract. App rollback does not roll back DB. Verify backup/restore in isolation, RPO/RTO and data-loss implications before launch. No destructive restore without authorization.

Use exact Vercel and Resend DNS records for approved domain; preserve existing MX, verify TLS/canonical redirects and sender authentication. Separate environment scopes and test recipients. Enable indexing only after explicit approval and successful smoke checks. Smoke test approved synthetic submission, durable single record/job, provider acceptance, scheduler auth, routes and metadata; clean up only approved synthetic records.

Assign operator, independent alerts or documented manual review, escalation, retention/deletion, backup and incident procedures. Follow 16 cadence; ensure failed jobs are visible even when email fails. Monitor availability, save errors, job backlog, provider status, spend, domain/TLS and backups. Rehearse restore/rollback. Never promise an SLA. Handover source, configuration names, schema/access rules, retry and operating instructions, owners, release SHA, known limitations and next maintenance date; never hand over secrets in docs.

## 15. Open decisions — preserve all source registers

This consolidated list is not a replacement for the detailed approval registers in 07–16. Keep them open until explicitly resolved; record decision, date, approver, affected documents and evidence.

| Area | Unresolved items |
|---|---|
| Identity | AI Assistant vs Equip with AI, legal identity, matching logo/variants, founder title, domain, verified contact/social links |
| Services | Actual categories, deliverables, four-stage framework, founder/partner roles, support boundaries, verified biography/evidence |
| Assets | Portrait/hero choice, rights, final social graphic/favicon, font/icon licenses; omit optional unapproved material |
| Consultation | Team bands, exact field limits, agenda/duration, follow-up expectation, email payload |
| Security/API | Body cap, origin/replay details, rate thresholds, HMAC retention, optional challenge, executable RPC gaps |
| Notification | Sender, recipient, retry count/timing, provider window, cron cadence/batch/runtime, operator access and escalation |
| Privacy | Jurisdiction, lawful processing, privacy contact/notice, data region/transfers, retention/deletion/backups, provider terms |
| SEO | Canonical host, target geography, keyword research, metadata facts, structured data, indexing, Search Console, analytics |
| Infrastructure | Exact versions, provider plans/regions, account owners, billing/spend ceiling, DNS, backup/PITR, RPO/RTO |
| Quality/operations | Test devices/participants, proposed sample sizes/budgets, monitoring/alert thresholds, named operator, launch date |

Do not let unresolved optional assets stop safe local work. Do not publish unapproved identity/service/legal facts, collect real submissions, or launch without required business, security and operational approvals.

## 16. Implementation milestones and first task

Suggested sequence (reviewable, not authorization to execute production actions):

1. Inventory source documents and repository; create decision log and requirement traceability. Verify stable toolchain and propose exact versions; report missing inputs and known gaps.
2. Scaffold local Next.js project, scripts, strict TS, environment example and isolated test setup. Establish baseline build/lint/typecheck.
3. Implement semantic design tokens, shared layout and components; verify responsive/accessibility baseline.
4. Build public page prototypes using approved copy structure and clearly internal placeholders; omit optional unapproved assets. Review mobile hero and navigation with founder.
5. Finalize database/API contracts and executable migrations in isolation; implement form, atomic persistence, deduplication, abuse protection and notification workflow; test failures and concurrency.
6. Implement SEO and performance controls, run full 15 matrix and representative UAT; resolve defects and record evidence.
7. Prepare protected preview and operational readiness per 16. Obtain remaining business decisions, provider verification, backup/restore and explicit launch approval before production.
8. Authorized production release, smoke tests, handover and maintenance.

For a new agent/session, first respond with: files read; current repository state; confirmed scope; open decisions relevant now; known implementation blockers; proposed next milestone and verification plan. Do not jump straight to production or rebuild an existing project blindly. If the user requests planning only, do not edit code.

At the end of each work session report: completed work, files changed, tests actually run/results, decisions/assumptions, blockers and next recommended task. Preserve enough context for a new agent to resume from repository documentation rather than relying on chat history.
