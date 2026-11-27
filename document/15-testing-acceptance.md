# 15 — Testing & Acceptance

**Project:** AI Assistant — AI consulting website  
**Version:** 1.1 | **Status:** Approved by the founder  
**Decision owner:** Fahime Abouhamze  
**Dependencies:** Original Brand Guide and Website Project Brief; approved directions in documents 07–14.

## 1. Purpose and authority

This is the consolidated verification plan for the Next.js website, not a test execution report. The original brief governs scope and acceptance; 07–11 govern page structure, design, interaction, content and assets; 12–13 govern architecture and persistence; 14 governs SEO and performance. Approval of a document's direction does not confirm unresolved business facts or prove implementation quality. All test cases below start as **Not run**. No website, migration, provider integration or production deployment has been tested by this document.

The primary conversion is a durably saved consultation request, not a booking, email delivery, click or form start. Protect that invariant even under concurrency, network interruption and provider failure. The website is English, LTR, light mode, mobile-first, with five public pages and a custom 404. No accounts, admin panel, CRM, chatbot, payments, cart, public pricing, blog or dark mode. No automatic visitor email or calendar booking.

**Classification:** R = inherited requirement; P = proposed testing method or additional quality target; O = open decision requiring confirmation. Do not turn a P or O into a verified fact. All hard requirements must pass before launch. Additional targets may receive a documented exception only where the source requirements remain satisfied.

## 2. Test strategy and responsibilities

| Layer | Tools / method | Scope | When |
|---|---|---|---|
| Static checks | TypeScript strict, ESLint, npm audit review, build | Types, imports, server boundaries, dependencies | Every change / CI |
| Unit | Vitest | Zod, normalization, fingerprint, HTTP mapping, retry decisions, safe logs | Every change |
| Database integration | Isolated Supabase PostgreSQL, SQL assertions | Migrations, RLS, grants, RPC transactions, concurrency, leases | Every backend/schema change and release |
| API integration | Real route handlers + isolated DB + mocked Resend | HTTP contracts, failure injection, persistence | Every backend change and release |
| Browser E2E | Playwright | Navigation, form, recovery, responsive and keyboard behavior | CI and preview |
| Accessibility | axe-core integration and manual assistive technology | WCAG 2.2 AA proposed baseline, source contrast and usability requirements | Each UI change and release |
| SEO/performance | Lighthouse, DevTools, HTTP inspection | Indexability, metadata, transfer budgets, interaction traces | Preview and release |
| Human acceptance | Representative business users and founder | Comprehension, form completion, factual accuracy | Before launch |
| Operational verification | Restricted operator and approved provider accounts | Real email acceptance, scheduler, recovery, monitoring | Before launch and after relevant changes |

Developer/AI coding agent implements and documents tests; a reviewer checks evidence and security-sensitive changes; founder approves business facts, exceptions and launch; operational owner handles saved requests and failures (O: identify person). One person may perform multiple roles, but record who actually did each check. AI-generated tests are not independent evidence unless executed and reviewed. Do not claim external security certification or legal compliance from this suite.

## 3. Environments, test data and isolation

| Environment | Database | Email | Access / indexing |
|---|---|---|---|
| Local | Local Supabase or dedicated test project | Mock adapter | Local only |
| CI | Disposable isolated database; reset only this environment | Deterministic mock | Restricted CI |
| Preview | Separate preview project | Mock or approved test recipient | Protected and noindex |
| Production | Dedicated production project | Verified sender and approved recipient | Public pages only after approval; internal routes restricted |

Never copy production personal data into test environments. Use fictional names, businesses, example.com addresses and synthetic challenges. Do not send to example.com; route actual provider smoke tests to a controlled approved mailbox. Generate unique UUIDs per test, except deliberate replay tests. Seed via restricted test tooling; do not add a public test endpoint or production failure switch. Verify environment identity before reset, cleanup or migration. Production smoke tests use approved synthetic records with documented cleanup; never reset production. Use real PostgreSQL for concurrency and RLS; mocks cannot establish these guarantees.

Fixture examples: Alex Morgan / alex@example.com / Example Business / 11-25 / “We spend too much time preparing recurring reports.” / https://example.com. Include Unicode names, apostrophes, personal-domain syntax, blank optional website, 1-4 and 51-plus bands, boundary-length values, malicious-looking plain text, invalid URLs and malformed JSON. Do not use real personal data in screenshots, traces, HAR, logs or CI artifacts. Restrict evidence access and approve retention.

## 4. Repository and execution contract (P)

```text
tests/
  unit/consultation/{schema,fingerprint,contracts,retry,abuse}.test.ts
  integration/{migrations,rls,submission,rate-limit,notification,api}.test.ts
  e2e/{navigation,consultation,accessibility,responsive,seo}.spec.ts
  fixtures/                 # synthetic only
  helpers/                  # isolated environment and provider doubles
  evidence/                 # gitignored raw artifacts
supabase/migrations/
docs/qa/                    # sanitized reports and sign-off
```

Suggested npm scripts (define in package.json when implementing, not assumed to exist):

```sh
npm ci
npm run lint
npm run typecheck
npm run test:unit
npm run test:integration
npm run build
npm run test:e2e
```

Use pinned compatible dependencies and Node version per 12. Playwright should test a production build, not only the dev server. Run migrations before integration tests. CI must fail on failed mandatory checks, not swallow exit codes. No production secrets in pull-request jobs. Use explicit timeouts, deterministic clocks for retry logic, and barriers for concurrency tests. Avoid arbitrary sleeps; poll observable state with bounded timeout. Retry flaky tests only for diagnosis; a flaky pass is not release evidence. Record skipped tests and rationale. Coverage proposal: report branch coverage for critical consultation modules; target at least 90% there, but require every listed critical branch regardless of percentage. Do not add dependencies solely to inflate coverage.

## 5. Traceability to original acceptance requirements

| Requirement | Verification IDs | Pass evidence |
|---|---|---|
| Direct consultation navigation | UI01–03 | All public pages and 404 link directly to form |
| Mobile comprehension and form completion | UI04–08, UAT01–02 | 360×800 screenshot; three representative users each under 120 seconds |
| Durable persistence | DB03–06, API01, F01–04 | One request and one job; provider invoked after commit |
| Notification failure | F05–12 | Saved row remains; delayed message; retry/operator state |
| Save failure and repeated submission | API08–10, F02–04, F13 | No false success; text retained; same-key deduplication |
| Responsive layout | UI04–08 | No horizontal page scrolling at 360px |
| Accessibility | A01–12 | Manual and automated results; required contrast |
| Content and identity | C01–06 | Founder-approved copy, assets and privacy |
| SEO and sharing | SEO01–09 | HTTP, metadata and preview checks |
| Build and deployed smoke | G01–06, OPS01–06 | CI and deployed evidence |
| Handover | OPS07 | Source, config names, database/access rules, retry and operating guide |

## 6. Unit and validation test cases

Document 13 proposes field limits and team bands. Test against the final approved configuration; until then use its candidate limits. Do not silently change the schema to satisfy a test.

| ID | Input / action | Expected result |
|---|---|---|
| U01 | Valid six-field payload; optional website omitted or empty | Parsed normalized payload; website null |
| U02 | Each required field missing, null, wrong type, empty or whitespace only | Safe field validation failure |
| U03 | Name 1/120, business 1/160, challenge 10/3000 characters; one below/above each bound | Candidate inclusive bounds enforced consistently in UI, server and DB |
| U04 | Valid personal-domain and business-domain email; malformed email; >254 chars | Accept valid syntax regardless of domain type; reject invalid/over-limit |
| U05 | Email with uppercase domain and mixed-case local part | Consistent domain normalization; no unjustified local-part lowercasing |
| U06 | Every proposed team band; unknown band | Accept all five including outside target range; reject unknown |
| U07 | Valid HTTP(S) URL, omitted/null/blank website, unsupported scheme, malformed URL, embedded credentials, >2048 characters | Accept permitted URLs, normalize absence to null and perform no outbound fetch |
| U08 | Unicode boundaries, apostrophes, hyphens, challenge line breaks, unsupported controls and unpaired surrogates | Preserve legitimate text, normalize challenge line endings, reject unsupported characters and count Unicode code points |
| U09 | Unexpected JSON keys, nested objects, arrays | Strict request schema rejects |
| U10 | Equivalent normalized payloads in different JSON key order | Same server-computed fingerprint |
| U11 | Change each normalized field individually | Different fingerprint; browser-supplied digest ignored/rejected |
| U12 | Canonical UUID v4, missing header, unsupported UUID version or multiple values | Accept one valid UUID v4 header |
| U13 | Provider success, transient, permanent, timeout, malformed response | Correct sanitized category and transition |
| U14 | Attempt count at each boundary, jitter and Retry-After | Bounded retry; never exceed approved automatic ceiling |
| U15 | Provider idempotency window expired or unknown | Ambiguous send stops for reconciliation |
| U16 | Log/error serializer with seeded PII and secrets | No sensitive values emitted |
| U17 | Missing/invalid environment values, preview recipient mismatch | Fail safely; no production email from preview |
| U18 | API response mapping for every status | Stable discriminated envelope; approved messages |

Use the current example in Document 13 §8 and verify it against the pinned Zod version and the selected PostgreSQL database. The application and database count Unicode code points. Test omitted, null and blank websites, domain-only email normalization, and equivalent LF and CRLF challenge text.

## 7. PostgreSQL, migrations and RLS

| ID | Setup / action | Expected result |
|---|---|---|
| DB01 | Apply migrations to fresh isolated Supabase | Success; expected tables, constraints, indexes, triggers and generated types |
| DB02 | Apply next migration to seeded previous schema | Existing data preserved; compatibility verified; no destructive surprise |
| DB03 | Submit valid request | Exactly one consultation_requests row and one notification_jobs row; valid FK |
| DB04 | Inject job insert failure within transaction | Neither row committed |
| DB05 | 20 concurrent requests with same key and payload (P test load) | Exactly one request/job pair; replay outcomes consistent |
| DB06 | Concurrent same key with different payloads | One winner; other conflict; no overwrite |
| DB07 | Direct invalid lengths, team band, null required fields, duplicate key/FK | Constraints reject invalid data |
| DB08 | Attempt SELECT/INSERT/UPDATE/DELETE as anon and authenticated | Denied for all three tables; verify actual API and role grants |
| DB09 | Execute privileged RPCs as PUBLIC/anon/authenticated | Denied; inspect grants including default EXECUTE |
| DB10 | Intended server credential executes approved RPC, then attempts a direct update or deletion of a consultation | RPC succeeds and direct mutations are denied by table grants. Service role bypasses RLS. |
| DB11 | Parallel claims by two workers | Disjoint active claims; no duplicate lease ownership |
| DB12 | Stale lease token attempts completion after reclaim | No state change; worker reports lost lease |
| DB13 | Concurrent counter increments at threshold | Atomic counts; allowed/blocked decisions correct |
| DB14 | Expired rate-limit cleanup | Only eligible rows removed; active buckets preserved |
| DB15 | Delete synthetic request under approved retention procedure | Associated job behavior matches approved cascade policy; no orphan |
| DB16 | Compare schema dump/generated types to migration | No untracked schema drift |

Document 13 supplies baseline DDL, submission RPC SQL, explicit PUBLIC/client-role revocations, and worker and limiter contracts. Implement the worker and limiter migrations and execute the complete set against an isolated Supabase project. Verify the grants, lease guards, provider send deadline and payload fingerprint across retries. DB01–16 require execution evidence.

## 8. API contract and security-sensitive request tests

Endpoint: POST `/api/consultation`, Node runtime, JSON, no-store. Internal scheduler: GET `/api/internal/notifications/retry`, authenticated and no-store. Use real route integration tests, not only mocked response assertions.

| ID | Request / condition | Expected result |
|---|---|---|
| API01 | Valid new request, recorded provider acceptance | 201; ok true; saved/accepted; exactly one pair of rows |
| API02 | Valid request, provider not accepted/recorded | 202; ok true; saved/delayed; durable row |
| API03 | Malformed JSON or missing/invalid key | 400 INVALID_REQUEST; no insert |
| API04 | Body exceeds the configured maximum, including when Content-Length is absent | 413 PAYLOAD_TOO_LARGE; bounded reading; no insert. Document 13 proposes 80 KiB. |
| API05 | Unsupported media type or content encoding | 415 UNSUPPORTED_MEDIA_TYPE; no insert |
| API06 | Invalid fields | 422; safe field errors; no insert |
| API07 | Same key, changed normalized payload | 409 IDEMPOTENCY_CONFLICT; original unchanged |
| API08 | Same key and same payload after saved response lost | 200 if acceptance is recorded, otherwise 202. Both return duplicate true without a request reference or a second job. |
| API09 | Confirmed transaction rollback | 500 PERSISTENCE_FAILED; no success |
| API10 | Commit outcome unknown | 503 SAVE_UNCONFIRMED; retry the same key and original payload |
| API11 | Rate limit reached | 429 RATE_LIMITED with positive integer Retry-After in seconds; no new record |
| API12 | Limiter unavailable before persistence | 503 TEMPORARILY_UNAVAILABLE; no save attempt |
| API13 | Unsupported HTTP method, scheduler HEAD or cross-origin POST | Unhandled methods do no work. Disallowed Origin returns 403 ORIGIN_NOT_ALLOWED. Scheduler HEAD never dispatches. |
| API14 | Handled JSON responses | Safe envelope, no-store, noindex per Document 14, and no raw SQL/provider errors or PII |
| API15 | Missing/wrong scheduler bearer secret | Unauthorized before DB work; no job claimed |
| API16 | Valid scheduler auth | Bounded work, aggregate counts only; no sensitive identifiers |
| API17 | Scheduler overlap and runtime budget exhaustion | Leases prevent concurrent ownership; unprocessed jobs recoverable |

Test the status codes and envelopes in Document 13 §9. Use the configured byte cap and thresholds for boundary checks. A rate-limited replay leaves any earlier save uncertainty unresolved. The eventual replay uses the original key and payload.

## 9. Failure injection and notification state machine

Use deterministic provider doubles, transaction fault injection in test-only code, network interruption and controlled worker termination. Assert persisted rows and state, not merely UI text. Never expose test switches in production.

| ID | Failure / event | Required outcome |
|---|---|---|
| F01 | Normal save and send | Commit before provider call; accepted state, provider ID and timestamp |
| F02 | Database unavailable before write | No false success; form values retained |
| F03 | Commit succeeds but response lost | Same-key replay finds original row/job; no duplicate |
| F04 | Commit fails and connection drops | Unknown until replay resolves; same key retained |
| F05 | Definite transient provider error | Saved row intact; retry_wait; due time set; delayed UI |
| F06 | Permanent provider rejection | failed_permanent unless an earlier send remains uncertain, in which case use needs_reconciliation; no automatic retry |
| F07 | All automatic attempts fail | exhausted at approved ceiling for definite failures, needs_reconciliation if any send remains uncertain; no further automatic sends |
| F08 | Provider timeout after possible acceptance | Stable provider key within verified safe window or needs_reconciliation |
| F09 | Worker dies after commit before claim | pending job recovered by scheduler |
| F10 | Worker dies after claim before and after committing send marker | Only a lease with a send marker adds uncertainty; recovery stays within the attempt budget and safe provider window |
| F11 | Worker dies after send before recording acceptance | Treat as ambiguous; never blindly resend beyond verified window |
| F12 | Provider accepted but DB completion update fails | Saved-delayed unless recorded acceptance confirmed; reconcile job |
| F13 | Double click, replay after response loss, concurrent same-key retry | No duplicate while the original key and record are retained. Refresh can end the in-memory attempt. |
| F14 | Scheduler unavailable for hours | Due jobs remain visible; operator detects backlog; safe recovery |
| F15 | Retry-After extends beyond safe provider window | Stop ambiguous automatic resend; operator review |
| F16 | Sender/recipient/template changes between attempts | No unsafe changed-payload resend under same provider key; reconcile |
| F17 | Operator resolves exhausted/ambiguous job | Authorized, audited action; evidence and rationale; no public requeue |
| F18 | Provider accepts but mailbox does not receive | accepted is not delivered; operator investigates without false delivery claim |

Candidate retry sequence inherited from 12–13: immediate attempt plus three retries after approximately 5 min, 30 min and 2 h following preceding failures; jitter and valid Retry-After apply. Test with virtual time, not hours of sleep. Verify actual scheduler cadence and provider retention before launch. Due time is earliest eligibility, not a guaranteed delivery time. No unawaited background promises. Test lease expiry against actual timeout and runtime limits. Exactly-once external email delivery is not guaranteed.

Visitor wording must match source messages:

- Saved: “Thank you. Your consultation request has been received. We’ll contact you using the email address you provided.”
- Saved-delayed: “Your request has been saved. A notification is delayed, but you do not need to submit it again.”
- Confirmed save failure: “We couldn’t save your request. Please try again. Your details are still here.”
- Unknown outcome: use the wording in Documents 10 and 13, pending editorial approval. Preserve the original key and submission snapshot.

## 10. Security and privacy verification

Perform only against owned/authorized isolated environments. Use synthetic payloads and bounded traffic. No external penetration test is claimed.

| ID | Check | Pass condition |
|---|---|---|
| S01 | Inspect client bundles, HTML, source maps, network and repository | No service role, Resend, cron or HMAC secrets |
| S02 | Import server-only modules from a client fixture | Build rejects privileged import |
| S03 | RLS and RPC permissions | DB08–10 pass; no public read/write/list endpoint |
| S04 | SQL metacharacters and injection-like input | Parameterized operations; no unintended query execution |
| S05 | HTML/script and email header injection-like input | Text escaped; no script execution or header manipulation |
| S06 | Website URL points to local/private address | Never fetched; no SSRF or user-controlled redirect |
| S07 | Cross-origin POST, spoofed forwarding headers | Origin policy enforced; only verified platform IP signal trusted |
| S08 | Concurrent abuse and global threshold | Distributed limiter works across instances; bounded counters; safe 429 |
| S09 | Limiter failure, malformed and oversized bodies | Fail safely; no unbounded parse or silent discard |
| S10 | Scheduler auth and cache | Reject invalid secret; no-store; no public links or sensitive response |
| S11 | HTTPS and security headers | Tested CSP compatible with Next.js, frame-ancestors, nosniff, referrer/permissions policy; HSTS after domain verification |
| S12 | Dependency advisories and lockfile | Review actual reachable risks; unresolved critical issue blocks release |
| S13 | Preview isolation | Protected access, noindex, isolated database and test email |
| S14 | Logs, telemetry, URLs, browser storage, caches | No form PII, raw IP, secrets or raw provider payload; no local/sessionStorage for form PII |
| S15 | Operator access and secret rotation | MFA, least privilege, restricted access; documented rotation and revocation |
| S16 | Retention and deletion rehearsal | Approved policy covers DB, jobs, buckets, backups, email and logs; synthetic deletion verified |
| S17 | Privacy notice and third-party requests | Actual processing matches approved notice; no unapproved analytics or trackers |
| S18 | Abuse challenge if later approved | Accessible alternative; no silent rejection; privacy review |

Inspect permissions with real anon/authenticated roles and a restricted operator account. RLS is not protection against a leaked service-role key. Review Supabase exposed schemas, default grants, function search_path and owner privileges. Do not store raw IP; HMAC identifiers remain potentially personal/pseudonymous data. Verify cleanup and secret rotation implications. Legal review, provider agreements and retention approval remain separate launch dependencies.

## 11. Browser, responsive and interaction tests

Proposed browser matrix: Playwright Chromium, Firefox and WebKit on desktop; mobile Chromium and WebKit emulation; manual current Android Chrome and iOS Safari where available. Record actual versions/devices and any unavailable coverage. Emulation is not a substitute for real-device checks. Viewports: 320, 360×800, 390, 640, 768, 1024, 1280, 1440 CSS px; test breakpoint boundaries and landscape. Source minimum is no horizontal scrolling at 360px; 320px is additional reflow coverage.

| ID | Scenario | Expected result |
|---|---|---|
| UI01 | Navigate /, /services, /about, /consultation, /privacy and invalid route | Correct page, shared header/footer, actual 404 for invalid URL |
| UI02 | Activate primary CTA on every page including 404 | Direct /consultation#consultation-form or local anchor in one activation |
| UI03 | Logo, navigation, footer, current-page indication | Correct links, no empty or placeholder destinations |
| UI04 | Home at 360×800 default text | Identity, audience, benefit and CTA visible without scroll |
| UI05 | All pages at 360px and additional widths | No horizontal page overflow; readable reflow; no clipped content |
| UI06 | Mobile menu open/close, Escape, focus return | Accessible inline disclosure; non-sticky header as specified |
| UI07 | Form layout and fields | Single column, max 640px, labels, correct input types and optional website |
| UI08 | Optional images absent, slow or broken | Text-first layout, no empty placeholders; CTA remains usable |
| UI09 | Invalid submit, correct fields, retry | Inline errors, focus management, values preserved |
| UI10 | Pending submit, double click | Disabled repeated activation, visible status; server idempotency remains authoritative |
| UI11 | Saved and saved-delayed | In-place confirmation replaces form; no repeat submit or booking claim |
| UI12 | Save failure, unknown outcome, rate limit | Safe distinct messages; retain values and appropriate retry key |
| UI13 | Privacy link and return, dirty-form navigation | Avoid unnecessary loss where feasible without persisting PII in browser storage |
| UI14 | FAQ and reduced motion | Keyboard-operable disclosure, no essential content hidden or motion dependence |
| UI15 | Slow network, offline and restored connection | No false success; recovery guidance; same key for unknown outcome |

In-memory form state cannot guarantee recovery after full reload or tab closure. Do not introduce persistent PII storage to make UI13/F13 pass. Document this limitation and confirm any non-PII key persistence proposal separately. A lost key is not the same logical replay guarantee.

## 12. Accessibility test plan

Source acceptance: normal text contrast ≥4.5:1; large text and essential UI ≥3:1 as applicable; keyboard, labels, errors, focus and status usable. WCAG 2.2 AA is the proposed broader quality baseline from 08. Automated axe checks supplement, not replace, manual review.

| ID | Test | Pass condition |
|---|---|---|
| A01 | axe on each page and menu/FAQ/form error/success states | No unresolved violations against configured baseline; manual review of incomplete results |
| A02 | Keyboard-only from page entry | Logical tab order, skip link, no trap, visible focus |
| A03 | Mobile menu and FAQ | Correct accessible name, expanded state, keyboard behavior |
| A04 | Form labels and required indicators | Programmatic labels, instructions, autocomplete, required status |
| A05 | Invalid submission | aria-invalid/describedby, specific errors, focus first invalid field or linked summary |
| A06 | Pending/saved/delayed/error | Persistent live region, appropriate announcement, no duplicate or misleading status |
| A07 | Screen reader | Test NVDA + Firefox/Chrome and VoiceOver + Safari where available; meaningful reading order and controls |
| A08 | Contrast across actual rendered states | 4.5:1 normal, 3:1 large/essential UI; check focus, error, hover and backgrounds |
| A09 | 200% text resize and 400% zoom/reflow | No lost content or essential controls; reflow rather than fixed clipping |
| A10 | Touch and pointer targets | Approved design target 48px where possible; applicable WCAG target-size requirements met |
| A11 | Reduced motion, images, icons | Respect preference; meaningful alt, decorative empty alt, no color/icon-only status |
| A12 | Heading/landmark structure and language | lang=en, one clear H1, logical headings, semantic landmarks |

Record screen-reader/browser/OS versions, exact steps, observed announcements and screenshots where appropriate. Do not declare full accessibility conformance from an axe score. Any essential interaction inaccessible to keyboard or assistive technology blocks launch.

## 13. Content, brand and assets

| ID | Check | Pass condition |
|---|---|---|
| C01 | Identity and logo | Final name matches approved production logo and all metadata; no working-name mismatch |
| C02 | Services/process/founder | Only verified claims, approved delivery boundaries and biography; examples clearly illustrative |
| C03 | Consultation copy | Free/no obligation; request not booking; no unsupported response-time promise; confidential-data warning |
| C04 | Privacy and contact | Approved legal identity, notice, contact, retention and actual providers; no placeholders |
| C05 | Asset register | Rights/permissions, final logo/favicon/share image, fonts, alt, dimensions, file budgets and SVG safety checked |
| C06 | Scope and editorial review | English LTR, approved voice, no fake testimonials or excluded functionality; no CONFIRM/BLOCKED markers published |

Optional portrait and hero artwork may be omitted; never substitute a fake founder image. Verify typography-led fallback and no image-induced CTA displacement. Founder signs factual and asset approvals separately from technical test results.

## 14. SEO verification

| ID | Check | Expected result |
|---|---|---|
| SEO01 | HTTP status and metadata for five routes | 200, unique approved titles/descriptions, lang=en, clear H1 |
| SEO02 | Canonical URLs | Absolute approved origin, self-referencing, no query/fragment or preview hostname |
| SEO03 | HTTP/alternate hostname/trailing slash | Approved redirect policy; no loops; unknown URL actual 404 |
| SEO04 | Sitemap XML | Only approved canonical indexable 200 pages; no API/404/preview URLs or fabricated lastModified |
| SEO05 | robots and indexability | Correct environment rules; production indexing only after approval; public resources crawlable |
| SEO06 | Protected preview | Access protection plus noindex; robots alone not access control |
| SEO07 | Open Graph/social card/favicon | Approved image and identity, valid absolute URL, actual share preview checked |
| SEO08 | JSON-LD | Valid approved facts only; no fake ratings, unsupported schema claims or placeholder identity |
| SEO09 | Links and resources | No broken internal links, direct CTA anchor works, no unapproved tracking |

Use HTTP inspection and rendered HTML, not just client DOM. Validate metadata and structured data against selected framework and current validator during implementation. Search ranking and rich-result appearance are not guaranteed. Search Console verification and sitemap submission occur only after approved domain/indexing release. No keyword research or ranking results are claimed here.

## 15. Performance verification

Inherit document 14 measurement protocol. Run three cold-cache Lighthouse mobile tests per public route on the same production build and settings; report median and range, not best run. Repeat desktop separately. Record tool/browser versions, throttling, CPU, device, region, cache and deployment. Initial transfer = navigation through load plus five seconds idle, no scroll/click; include automatic prefetch; KB = 1,000 bytes transferred response bodies. Measure warm navigation separately. Strip PII from HAR/traces.

| ID | Metric | Target / interpretation |
|---|---|---|
| P01 | LCP | ≤2.5 s; lab proxy prelaunch, field p75 later |
| P02 | INP | ≤200 ms field p75; not verifiable from Lighthouse TBT |
| P03 | CLS | ≤0.1; lab and later field p75 |
| P04 | Initial mobile images | ≤250 KB inherited budget |
| P05 | Initial fonts | ≤150 KB inherited budget |
| P06 | Initial compressed JS | ≤200 KB proposed per route |
| P07 | Initial compressed CSS | ≤50 KB proposed per route |
| P08 | Initial total transfer | ≤650 KB proposed per route |
| P09 | Lighthouse mobile performance | Median ≥90 proposed |
| P10 | Lab TBT / TTFB | ≤200 ms / ≤800 ms proposed diagnostics |
| P11 | Warm successful API response | Candidate p95 ≤3 s, controlled test; not a user promise |
| P12 | Immediate notification budget | Candidate ≤1.5 s only if provider timeout and lease safety support it |

Inspect LCP element, layout shifts, long tasks, image sizes, font weights, render-blocking resources, client bundles and prefetch. Trace menu, FAQ, typing, validation and submit interactions. Use a proposed controlled API sample of at least 30 warm requests with mocked provider and isolated DB, then separate cold and controlled real-provider observations; coordinate rate-limit test settings in isolation, never bypass production protection. Report sample size, p50/p95, failure rate and timing components. Do not cancel a transaction or weaken idempotency to meet a target. Test slow network and delayed notification separately. Field CWV at 75th percentile by mobile/desktop only when sufficient real data exists; record unavailable data honestly, not as pass/fail. No RUM SDK or analytics without approval.

## 16. Representative user acceptance (UAT)

UAT01: recruit at least three representative founders/managers of small businesses, using mobile devices. Use synthetic form information and a protected test environment. Give a neutral task: “You want to explore whether AI could reduce repetitive reporting work. Find out whether this consultancy is relevant and request an initial conversation.” Do not coach navigation. Observe whether identity, audience, benefit and next action are understood; record confusion without collecting unnecessary personal details.

UAT02: measure from form view to valid submission confirmation. Source criterion: at least three representative users each complete a valid mobile form in **under two minutes**. Record actual elapsed time, errors, assistance, outcome and device. Revise and retest failures; do not average away an individual failure. Use a stable successful test backend for baseline timing; separately test failure recovery. Founder approval is not a substitute for representative users.

| Participant code | Device | Form start/end | Seconds | Errors/help | Result |
|---|---|---|---:|---|---|
| UAT-A | Pending | Pending | — | Pending | Not run |
| UAT-B | Pending | Pending | — | Pending | Not run |
| UAT-C | Pending | Pending | — | Pending | Not run |

## 17. Operational and deployment acceptance

| ID | Check | Pass condition |
|---|---|---|
| OPS01 | Protected preview smoke | Correct build, routes, assets, form and isolated DB |
| OPS02 | Controlled real Resend test | Verified sender, approved test recipient, provider ID recorded; distinguish acceptance from inbox receipt |
| OPS03 | Scheduler test | Actual selected plan supports cadence, auth, runtime and bounded claims; failure recovery demonstrated |
| OPS04 | Operator review drill | Owner locates saved request without email, identifies failed/exhausted/ambiguous jobs and follows documented escalation |
| OPS05 | Backup/restore and rollback rehearsal | Restore isolated backup; app rollback compatible with schema; record recovery limits and plan capabilities |
| OPS06 | Production smoke after approved deployment | HTTPS, domain, navigation, form save, notification, metadata and indexability; approved synthetic record cleanup |
| OPS07 | Handover | Source access, config names without secrets, migration/access rules, retry and operating guide, owners and monitoring |

Document 16 will define deployment steps, monitoring cadence, backup and recovery objectives. Do not invent RPO/RTO, hosting plan, costs or response-time promises here. Production release must be reversible or have a documented forward recovery path. App rollback does not roll back database migrations.

## 18. Defects, evidence and release gates

| Severity (P) | Definition / examples | Release rule |
|---|---|---|
| Critical | Data loss, exposed secret/PII, unauthorized access, false saved success | Block; fix and retest |
| High | Broken consultation CTA, duplicate logical records, inaccessible essential interaction, missing privacy approval, broken retry recovery | Block; fix and retest |
| Medium | Nonessential layout defect or additional performance budget miss | Fix or explicit founder-approved exception if no inherited requirement violated |
| Low | Minor cosmetic issue without functional/accessibility impact | Record owner and follow-up |

Severity does not override source requirements: any failed mandatory acceptance criterion blocks launch regardless of label. Test status: Not run / Pass / Fail / Blocked / Not applicable (with rationale). An exception is a separate approval, not a fabricated pass. A blocked mandatory test is not a pass.

Evidence record template:

```text
Test ID / requirement:
Commit / deployment / migration version:
Environment / date / tester:
Browser / tool / device / viewport / network:
Synthetic fixture / preconditions:
Steps:
Expected:
Observed:
Status:
Sanitized evidence location:
Defect ID / severity / owner:
Retest result / date:
Exception rationale / approver / expiry (if applicable):
```

Defect record: ID, affected requirement, reproduction steps, expected/actual, environment, severity, evidence, owner, fix commit, regression test, retest result. Keep raw traces restricted and redact before sharing. Report totals by status and severity; do not count unexecuted cases as passed.

| Gate | Required evidence | Decision |
|---|---|---|
| G01 — Implementation readiness | Approved scope, finalized executable schema/RPCs and API contract, pinned versions, isolated test setup | Developer/reviewer |
| G02 — CI | npm ci, lint, typecheck, unit/integration/E2E and production build pass; dependency review | Developer/reviewer |
| G03 — Preview | DB/API/failure/security tests, browser/accessibility, SEO and performance evidence | Reviewer |
| G04 — Business acceptance | UAT, verified identity/services/assets/privacy, all mandatory source requirements passed | Founder |
| G05 — Operational readiness | Provider/scheduler verified, owner and escalation, retention, backups, rollback, no unresolved critical/high defects | Founder + operator |
| G06 — Production release | Explicit launch approval, controlled deploy, smoke checks, indexing approval and handover | Founder + operator |

Stop release for failed build, false success, lost request, duplicate logical submission, exposed secret/preview, unauthorized data access, broken CTA, inaccessible essential control, unapproved identity/legal copy, incorrect canonical/indexing, or missing operational owner/recovery. If production smoke fails, stop further rollout/indexing as appropriate and follow approved recovery procedure; preserve saved records. No destructive rollback without backup and authorization.

## 19. Open decisions and approval register

| ID | Decision | Status |
|---|---|---|
| T01 | Test layers, tools, CI scripts and evidence format | Proposed for approval |
| T02 | Browser/device matrix and coverage target | Proposed; actual device availability open |
| T03 | Concurrency sample size and controlled API test sample | Proposed |
| T04 | Defect severity, exception and release gates | Proposed |
| T05 | Final field limits, team bands, body cap, origin and replay contract | Open / finalize with 13 |
| T06 | Rate thresholds, pseudonymous identifier retention, retry timing and provider window | Open / verify plans and approve |
| T07 | Final brand, logo, service scope, founder facts, consultation follow-up | Open; publication blockers where required |
| T08 | Privacy identity, jurisdiction, contact, retention, provider regions/terms | Open; production blocker |
| T09 | Verified sender, recipient, operator, escalation, monitoring | Open; operational blocker |
| T10 | Final domain, indexability and analytics decision | Open; no unapproved analytics |
| T11 | Backup/restore capabilities, recovery objectives and hosting plan | Open; document 16 |
| T12 | Representative participants and accessibility device access | Open; arrange before acceptance |

Approval records agreement on the test plan. The cases remain Not run until implementation supplies recorded results. Provider configuration, legal requirements, security checks, field performance and representative user outcomes require separate evidence.

## 20. Next document

After founder approval, prepare `16-deployment-maintenance.md`: environment setup, Vercel deployment, DNS/domain, migration release order, secrets, cron verification, monitoring, backups, restore/rollback, retention, operator procedures and handover. Keep open decisions explicit. Then prepare `AGENTS.md` for AI-assisted implementation. README setup instructions belong to the implementation handover; do not introduce extra scope without approval.
