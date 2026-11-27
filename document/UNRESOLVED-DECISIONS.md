# Consolidated unresolved decision register

Status at handover: open unless explicitly resolved in a later founder-approved decision. Approval of a specification is not approval of its business facts or provider configuration. Grouped register below is from AGENTS.md §15. The source registers follow verbatim to retain detailed qualifications and proposed values; historical “proposed for approval” labels refer to original drafts, not a reversal of subsequent document approvals.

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

## Resolution workflow

Record decision, source reference, owner, date, evidence, approved value and affected documents in docs/decision-log.md. Ask only when the current milestone is blocked. Founder approves business facts, publication, costs and production actions; developer verifies technical constraints and tests. Required legal, identity, operational and security decisions block launch. Optional assets may be omitted.

## Known implementation gaps

Do not treat approval of 13 as executable SQL completion. Before backend acceptance:

1. Complete atomic submission, claim/completion and rate-limit RPC migrations; baseline DDL and pseudocode are insufficient.
2. Explicitly address PUBLIC revokes/default EXECUTE, state/lease constraints and role tests.
3. Complete Zod normalization and reconcile API response/replay semantics, streamed body cap and origin policy against 13 and 15.
4. Verify provider idempotency age tracking, immutable retry payload and safe reconciliation.
5. Test migrations, RLS, grants, transactions, concurrency, stale leases and failure recovery on isolated PostgreSQL/Supabase.

Record corrections and obtain founder review when behavior changes. Do not claim these gaps are fixed until executable evidence exists. Review all detailed findings in 15, not only this list.

## Detailed source registers

### 07-website-plan.md

#### 11. Founder approval register

| ID | Decision | Proposed baseline / unresolved item |
|---|---|---|
| P01 | Brand identity | Confirm AI Assistant versus Equip with AI and matching logo |
| P02 | Page inventory | Five pages plus not-found; embedded FAQ |
| P03 | Navigation | Header Home, Services, About, consultation; Privacy in footer |
| P04 | Homepage | Approve sequence and text-first mobile hero |
| P05 | Services | Confirm categories, deliverables, founder/partner roles and support boundaries |
| P06 | Consultation | Confirm fields, team-size bands, duration and follow-up process |
| P07 | Evidence | Approve biography, title, portrait, credentials and permitted client evidence |
| P08 | Privacy | Confirm legal identity, jurisdiction, contact, retention and actual processing |
| P09 | Operations | Confirm recipient, sending domain, request owner, retry monitoring and restricted record access |
| P10 | Analytics | Decide whether to use optional analytics; not required for initial launch |

Approval of this plan does not automatically approve unresolved service claims, legal copy or brand identity. Record decisions before publishing affected content.

### 08-design-system.md

#### 12. Approval register and open dependencies

| ID | Decision | Status |
|---|---|---|
| D01 | Light, navy-led visual direction | Proposed for approval |
| D02 | Semantic colors and selective purple usage | Proposed; contrast calculations above |
| D03 | Typography scale and responsive layout | Proposed |
| D04 | Component geometry, navigation and form states | Proposed |
| D05 | Line icons, photography and motion rules | Proposed |
| D06 | Final name, logo and production assets | Open business dependency |
| D07 | Service categories, founder roles, evidence and biography | Open business dependency |
| D08 | Consultation duration, team bands, follow-up and operations | Open business dependency |
| D09 | Privacy identity, jurisdiction, retention and analytics | Open business dependency |
| D10 | Tailwind/Next.js versions and technical integration | Deferred to architecture |

Approval of the design system does not approve unresolved business decisions. Next deliverable: UX wireframes based on the approved website plan and approved design tokens; then final website content and asset library. Actual visual layouts, browser rendering and usability have not yet been tested.

### 09-ux-wireframes.md

#### 12. Open decisions and next deliverable

Open: final name and matching logo; service categories, delivery scope and four-stage framework; founder title, verified biography, portrait and evidence; team-size bands, consultation duration and follow-up; privacy identity, jurisdiction, retention and contact; notification recipient, verified sending domain, review owner and retry monitoring. No final content or assets invented. Proposed layout choices in this document include non-sticky header, inline mobile disclosure, 1024px desktop navigation threshold, service detail rows, CTA placement, confirmation replacement and dirty-form handling. These await approval; actual rendering and usability are untested.

Next: 10-website-content.md, after wireframe approval. Prepare page-by-page copy and clearly mark any business claims requiring confirmation.

### 10-website-content.md

#### 11. Founder approval register

| Decision | Status |
|---|---|
| Final public brand name and matching logo | Open — launch blocker |
| Target audience and free initial consultation | Source baseline; confirm before publication |
| Five candidate service categories, deliverables and exclusions | Open — service copy blocked pending confirmation |
| Four-stage process and implementation capacity | Open |
| Founder title, biography and delivery responsibilities | Open |
| Partners, if any, and continuing support terms | Open |
| Portrait, credentials, references and case studies | Optional; omit unless approved |
| Consultation agenda, duration, follow-up and team-size bands | Open; no duration or response promise in copy |
| Privacy identity, jurisdiction, providers, retention, rights and contact | Open — launch blocker |
| Verified contact details, domain and social links | Open |
| Notification recipient, sending domain, review owner and retry monitoring | Open — operational launch blocker |
| Page copy, FAQ, interface microcopy and draft metadata | Proposed — founder editorial approval required |

### 11-asset-library.md

#### 12. Approval register and next steps

| Decision | Status |
|---|---|
| A01 Final name, logo, descriptor and compact/reverse variants | Open; launch blocker for identity |
| A02 Founder portrait and permissions | Open; optional |
| A03 Hero photo vs illustration vs text-only | Open; optional |
| A04 Service illustrations and icon mapping | Proposed; service scope remains open |
| A05 Export dimensions, file budgets, naming and paths | Proposed for approval |
| A06 Social graphic and favicon artwork | Required identity assets pending |
| A07 Font/icon licenses and asset ownership | Verification pending |
| A08 Client evidence and permissions | Optional; omit until approved |

Approval of this document approves specifications only, not individual artwork, rights or unresolved business facts. Final service scope, founder credentials, consultation duration, delivery responsibilities, privacy details, contact information, notification operations and domain remain open. No images have been created or licensed; actual optimization and browser testing are pending. Next document: 12-technical-architecture.md, covering Next.js App Router, TypeScript, Tailwind, Supabase, Resend, Vercel, boundaries, folder structure, dependencies, security and deployment constraints. Database/API details follow separately.

### 12-technical-architecture.md

#### 12. AI-assisted development rules and open decisions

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

### 13-database-api-specification.md

#### 17. Founder approval register

| ID | Decision | Status |
|---|---|---|
| D01 | Required fields: name, work email, business name, team size, main challenge; website optional | Source baseline; confirm exact validation limits |
| D02 | Team-size bands `1–4`, `5–10`, `11–25`, `26–50`, `51+` | Proposed; founder confirmation |
| D03 | Field length limits and URL rules | Proposed; founder review |
| D04 | One request and one notification job in atomic transaction | Architecture requirement |
| D05 | UUID idempotency key and payload fingerprint behavior | Proposed implementation |
| D06 | Notification states and operator reconciliation | Proposed implementation |
| D07 | Four total attempts and candidate delays 0 / 5 min / 30 min / 2 hr | Proposed; provider-window verification |
| D08 | Rate limits: 5 / 15 min, 20 / 24 hr and global emergency limit | Proposed; tune before launch |
| D09 | HMAC identifier and rate-limit bucket retention | Privacy review and approval |
| D10 | Email content: full challenge or request reference only | Open; minimize personal data |
| D11 | Notification recipient, sender domain, review owner and escalation | Open; production blocker |
| D12 | Vercel Cron cadence, batch size and execution plan | Open; provider-plan verification |
| D13 | Data region, retention, deletion and backup policy | Open; production blocker |
| D14 | Legal identity, jurisdiction, privacy notice and lawful processing | Open; production blocker |
| D15 | Operator access method and review cadence | Open; operational blocker |

### 14-seo-performance.md

#### 17. Founder approval register

| ID | Decision | Status |
|---|---|---|
| SEO01 | Final name/logo and approved canonical domain/hostname | Open; launch blocker |
| SEO02 | Target geography, market and optional keyword research | Open; no geography assumed |
| SEO03 | Metadata copy and title separator | Draft from 10; separator proposed |
| SEO04 | Index five pages including Privacy | Proposed |
| SEO05 | Structured data entity type and verified facts | Open; omit until approved |
| SEO06 | Social graphic and favicon | Pending approved assets |
| SEO07 | SITE_INDEXABLE flag and redirect policy | Proposed engineering controls |
| SEO08 | Additional JS/CSS/total/lab/API budgets | Proposed; validate and approve |
| SEO09 | Analytics provider, consent, retention and lawful processing | Open; no optional tracking by default |
| SEO10 | Search Console ownership and review cadence | Open |
| SEO11 | Hosting plan, regions, framework versions and actual performance | Verification pending |
| SEO12 | Privacy, notification owner, sender/recipient and operational readiness | Open launch blockers inherited from 12–13 |

Approval establishes specification direction only. It does not approve business claims, legal terms, provider plans, domain, analytics, or measured performance. Document 13's SQL/RPC implementation and provider verification remain pending despite approval of its specification.

### 15-testing-acceptance.md

#### 19. Open decisions and approval register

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

Approval of this document approves the test plan, not the implementation or launch. All tests remain Not run. No provider limits, legal compliance, security certification, field performance or actual user results have been verified. The executable SQL/RPC and contract gaps identified above must be addressed before implementation acceptance.

### 16-deployment-maintenance.md

#### 16. Pre-launch decision register

| ID | Decision | Status |
|---|---|---|
| DEP01 | Final brand name, legal entity and domain | Open; blocks public domain/legal identity |
| DEP02 | Registrar, DNS provider and canonical host | Open |
| DEP03 | Vercel plan, runtime, region, cron cadence and spend ceiling | Open; verify commercial terms |
| DEP04 | Supabase plan, region, backup/PITR, retention and spend cap | Open; Production blocker |
| DEP05 | Resend sender, recipient, DNS records and plan | Open; Production blocker |
| DEP06 | Production secret owner, rotation and recovery process | Open |
| DEP07 | Monitoring method, alert thresholds, operator and escalation | Open; operational blocker |
| DEP08 | Backup restore test and approved RPO/RTO | Open; operational blocker |
| DEP09 | Data retention, deletion and privacy/legal review | Open; Production blocker |
| DEP10 | Production indexing approval and analytics decision | Open |
| DEP11 | Monthly budget and authorization for overages/add-ons | Open |
| DEP12 | Launch date and post-launch observation owner | Open |

### 16-deployment-maintenance.md

#### 19. Founder approval register

| ID | Decision | Status |
|---|---|---|
| A01 | Three-environment release model and protected CI/CD | Proposed for approval |
| A02 | Founder ownership, MFA and least-privilege access | Required operating control |
| A03 | Vercel commercial plan and deployment settings | Open; verify account and plan |
| A04 | Supabase Production plan, region, backups and restore | Open; founder decision |
| A05 | Resend sender domain, recipient and plan | Open; founder decision |
| A06 | Final domain, registrar, DNS and canonical host | Open |
| A07 | Environment variable scopes and secret rotation | Proposed for approval |
| A08 | Monitoring, alerts, operator and review cadence | Open |
| A09 | Backup retention, restore test and RPO/RTO | Open |
| A10 | Data retention, deletion and privacy/legal approval | Open; launch blocker |
| A11 | Budget ceiling and paid overage authorization | Open |
| A12 | Production indexing and analytics | Open |

Approval of this document approves the proposed deployment and maintenance procedure only. It does not create provider accounts, choose paid plans, configure DNS, apply migrations, verify backups, establish legal compliance or authorize production launch.
