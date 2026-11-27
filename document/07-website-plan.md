# 07 — Website Plan

**Project:** AI Assistant — AI consulting website  
**Version:** 1.0 | **Status:** Draft for founder approval  
**Decision owner:** Fahime Abouhamze

## 1. Purpose and authority

This plan translates the AI Assistant Brand Guide and Website Project Brief (working drafts dated 9 November 2026) into page-level requirements. The brand guide governs identity and voice; the project brief governs scope and behavior. This plan proposes information architecture and page composition. Resolve conflicts with the founder before implementation. All new layout, route and interaction decisions below are proposals until approved. AI Assistant remains a working name; the Equip with AI logo mismatch is unresolved.

## 2. Goals and audience

- Primary goal: a successfully saved consultation request from a suitable business visitor.
- Audience: founders, owners and managers of businesses with 5–50 employees, often arriving from social media on mobile.
- Secondary goals: explain practical AI consulting, establish founder credibility, communicate service fit and limitations, and make the free initial conversation easy to request.
- English-only, left-to-right, light interface. Students and individual professionals are not the primary conversion audience.
- A consultation request is not a booking. No guaranteed outcomes or response times.

## 3. Sitemap and navigation

| Page | Proposed route | Purpose |
|---|---|---|
| Home | `/` | Explain fit and motivate consultation |
| Services and Process | `/services` | Explain approved services, delivery and limitations |
| About | `/about` | Establish founder credibility |
| Request a Consultation | `/consultation` | Collect consultation requests |
| Privacy | `/privacy` | Explain personal data handling |
| Not found | Next.js `not-found.tsx` | Recover from invalid URLs |

Proposed desktop header: logo linked to Home, Home, Services, About, and a primary Request a consultation link. Mobile: logo, accessible menu toggle, and a prominent consultation link in the hero and menu. Footer: main navigation, Privacy, verified contact details and approved social links. No empty or placeholder links. Mark the current page accessibly. Every public page, including Privacy and the not-found page, should provide a direct consultation link; on the consultation page itself it can target the form. FAQ remains embedded rather than a separate page. No blog or pricing page in launch scope.

## 4. Page specifications

### 4.1 Home (`/`)

| Order | Section | Content and behavior |
|---|---|---|
| 1 | Hero | Audience label, H1, practical benefit, primary CTA and free/no-obligation note. Draft H1: “Put practical AI to work in your business.” |
| 2 | Recognizable problems | Routine email drafting, document summaries, review backlogs and time-consuming performance reports. Frame as examples, not diagnoses. |
| 3 | What AI consulting means | Plain-English explanation; link to Services. Explain that outputs may require checking. |
| 4 | Services overview | Summarize only confirmed services and deliverables. Link to Services. |
| 5 | Four-stage process | Diagnose, prioritize, implement, enable and review. Pending founder confirmation. |
| 6 | Trust and founder | Verified biography, delivery responsibilities and approved evidence if available. Link to About. |
| 7 | FAQ | Fit, initial conversation, existing tools, data handling and implementation boundaries. Publish only approved answers. |
| 8 | Final CTA | Invite a free initial conversation; link directly to form. |

At 360 × 800 CSS pixels with default text settings, the initial screen should identify the consultancy, audience, benefit and consultation entry point without scrolling. Do not force fixed heights or hide text at enlarged settings. Proposed desktop hero: two columns, copy first and approved visual second. Mobile: single column, copy and CTA before any visual. If no suitable visual is approved, use a text-led hero.

### 4.2 Services and Process (`/services`)

1. Hero: who the service is for and what it helps investigate.
2. Service overview: candidate categories are workflow assessment, opportunity prioritization, tool selection, agreed implementation and team enablement. These are not confirmed packages.
3. For each approved service: business problem, activities, deliverables, client responsibilities, exclusions and dependencies.
4. Four-stage process: explain scope agreement, baseline, costs, success measures, testing, handover and review.
5. Practical examples: illustrative workflows, clearly distinguished from actual client work.
6. FAQ: compatibility, data access, human oversight, cost factors, maintenance and support boundaries.
7. Consultation CTA.

Do not publish fixed pricing, guaranteed savings, proprietary platform claims or unverified engineering expertise. Founder must confirm service categories and delivery capacity.

### 4.3 About (`/about`)

1. Intro: founder-led consultancy and approved professional title.
2. Founder portrait if supplied and approved; otherwise omit it.
3. Biography: management, consulting and technical management of software development teams, subject to verification.
4. Working philosophy: clarity, trust, practical progress and accountability.
5. Delivery model: founder responsibilities, partners if applicable, and engagement boundaries.
6. Verified evidence or credentials only when available and permitted; omit empty evidence sections.
7. Consultation CTA.

### 4.4 Request a Consultation (`/consultation`)

1. H1: Request a consultation.
2. Explain that the initial conversation is free, without obligation, and that submission is a request rather than a confirmed appointment.
3. Explain what information is needed and ask visitors not to share confidential information.
4. Display form immediately after concise introductory copy.
5. Show privacy notice and link to Privacy.
6. Show accessible submission feedback in place; no separate thank-you page required (proposed).

| Field | Required | Proposed control |
|---|---|---|
| Name | Yes | Text |
| Work email | Yes | Email; accept personal domains |
| Business name | Yes | Text |
| Team size | Yes | Select: 1–4, 5–10, 11–25, 26–50, 51+ |
| Main challenge | Yes | Short textarea |
| Website | No | URL input |

Team-size options are proposed; businesses outside the target range are not automatically rejected. Field lengths and exact validation rules belong in the technical specification. Do not require marketing opt-in. Use visible labels, keyboard access, clear inline errors and accessible status announcements. Disable repeated submission while pending, but enforce idempotency server-side as well.

Approved-source draft messages (retain wording pending final copy approval):

- Saved: “Thank you. Your consultation request has been received. We’ll contact you using the email address you provided.”
- Saved, notification failed: “Your request has been saved. A notification is delayed, but you do not need to submit it again.”
- Save failed: “We couldn’t save your request. Please try again. Your details are still here.”

### 4.5 Privacy (`/privacy`)

Required content topics: responsible business identity and privacy contact; data collected; purposes and applicable legal basis; relevant service providers and transfers; retention; security; applicable rights and how to exercise them; cookies/analytics if used; policy effective date. These are planning topics, not approved legal statements. Confirm applicable jurisdiction and actual processing before publication. Provide direct consultation navigation without distracting from policy content.

### 4.6 Not found

Plain-English message, Home link and direct consultation link. Return appropriate 404 status. No automatic redirect.

## 5. User journeys

| Journey | Expected path |
|---|---|
| Social referral | Home → understand fit → consultation → submit → confirmation |
| Service evaluation | Home → Services → assess fit and boundaries → consultation |
| Trust evaluation | Home or Services → About → consultation |
| Privacy review | Consultation → Privacy → return to form; avoid unnecessary loss of entered data where feasible without persisting sensitive information in browser storage |
| Validation failure | Form → inline errors → correct fields → resubmit |
| Database failure | Form → failure feedback → retain entered values → retry |
| Notification failure | Request saved → delayed-notification message → operator retry; visitor need not resubmit |

All primary CTAs use the consistent label “Request a consultation” and lead directly to the form. No intermediate marketing step, forced pop-up, booking calendar or artificial urgency.

## 6. Shared components and responsive behavior

Proposed reusable components: Header, MobileNavigation, Footer, PageContainer, SectionHeading, Button/Link, ServiceCard, ProblemCard, ProcessSteps, FounderProfile, FAQ, ConsultationCTA, ConsultationForm, FieldError and SubmissionStatus. FAQ may use accessible native disclosure or equivalent keyboard-operable controls. Component styling and exact breakpoints belong in the next design-system document. Use semantic landmarks, logical headings, visible focus, skip navigation, readable text, accessible contrast and reduced-motion support. Test at 360px minimum and representative tablet/desktop widths, plus zoom and enlarged text. Do not add dark mode.

## 7. Content and assets inventory

| Item | Status / action |
|---|---|
| Brand name and matching production logo | Unresolved; founder approval required |
| Homepage hero and tagline | Source drafts available |
| Service descriptions and deliverables | Confirm and write |
| Founder biography, title, portrait | Draft bio available; verify and approve |
| Client evidence | Not established; omit unless verified and permitted |
| Workflow examples | Source themes available; write illustrative examples |
| FAQ answers | Buyer questions available; approve factual answers |
| Privacy policy and contact | Missing approved content |
| Favicon, social share image, page imagery | Supply or commission approved assets |
| Contact and social URLs | Verify before use |

Use authentic professional imagery or clear workflow illustrations, not speculative AI product imagery. Follow the brand guide for colors, fonts and tone; the separate design system will define accessible tokens. No invented testimonials or placeholder public copy.

## 8. Technical and SEO handoff

Use the requested Next.js App Router, TypeScript, Tailwind CSS, Supabase, Resend and Vercel stack. Proposed architecture: mostly static public pages and server-side consultation submission. Persist the request before notification, record notification status, implement bounded retries and operator visibility, and restrict database access. Keep secrets server-side. Exact versions, schema, validation, abuse protection, idempotency and retry scheduling are deferred to technical architecture. No admin panel; establish restricted operational access.

Each public page requires a unique title and description, appropriate canonical URL, sharing metadata and approved image. Provide sitemap and robots configuration. Exclude error pages and non-public endpoints from the sitemap. Keep staging non-indexable. Proposed measurement: count successfully saved consultation requests; optional privacy-reviewed analytics may measure CTA clicks and form starts without sending personal form values. Analytics vendor and consent requirements are not approved.

## 9. Scope boundaries

Included: five proposed public pages, not-found handling, responsive navigation, consultation form, durable database persistence, email notification and failure handling, accessibility and basic SEO. Excluded per brief: online sales, payments, shopping cart, public pricing pages, user accounts, admin panel, dark mode, blog, chatbot and CRM integration. Persian localization and ongoing maintenance are separate scope. Do not introduce scheduling or analytics integrations without approval.

## 10. Acceptance checklist

- [ ] Founder approves sitemap, routes, page sections and content responsibilities.
- [ ] All public pages offer direct access to the consultation form.
- [ ] Default 360 × 800 mobile hero communicates audience, offer and next action; layouts reflow without horizontal page scrolling at 360px.
- [ ] At least three representative users complete a valid mobile form in under two minutes, measured from form view to submission; record failures and revise.
- [ ] Valid submission saves durably and triggers notification; simulated notification failure preserves the request and records retry status.
- [ ] Simulated save failure retains entered values and does not display success; retrying the same submission does not create unintended duplicates.
- [ ] Keyboard navigation, labels, errors, focus and status feedback work; normal text contrast at least 4.5:1, large text and essential interface elements at least 3:1 as applicable.
- [ ] Copy uses confirmed identity, addresses visitors as “you,” and contains no unsupported claims.
- [ ] Metadata and share image verified; production build passes and deployed navigation/form smoke tests pass.
- [ ] Handover includes source, environment variable names without secrets, database/access rules, retry instructions and operating guide.

## 11. Founder approval register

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

## 12. Next document

After review and approval of this plan, prepare `08-design-system.md`: semantic colors, accessible contrast, typography, spacing, grids, responsive rules, component variants and interaction states. Do not treat the proposed layout as a final visual design.
