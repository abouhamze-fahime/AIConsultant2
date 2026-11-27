# 09 — UX Wireframes

**Project:** AI Assistant — AI consulting website  
**Version:** 1.0 | **Status:** Draft for founder approval  
**Decision owner:** Fahime Abouhamze

## 1. Authority and scope

Sources: AI Assistant Brand Guide, AI Assistant Website Project Brief (9 November 2026), 07-website-plan.md (structure approved in conversation), 08-design-system.md (approved in conversation). Business decisions explicitly left open in those documents remain open. This document specifies proposed low-fidelity layouts, not final copy, imagery or tested browser designs. Bracketed labels are internal annotations, never public placeholders. English, LTR, light interface. Five public pages plus 404; no additional features.

## 2. Shared layout and notation

Desktop reference: 1440px viewport, 1200px maximum content width, 48px minimum side gutters where space permits. Mobile reference: 360 × 800 CSS pixels, 20px gutters. Tablet: flexible one/two-column reflow. Use approved breakpoints 640, 768, 1024, 1280px; switch desktop navigation and split hero at 1024px only if content fits. Section gaps 48px mobile / 80px desktop; card gaps 16/24px. Form max 640px, always single column. No fixed section heights. All diagrams are schematic, not to scale.

`[CTA]` = Request a consultation, linking directly to `/consultation#consultation-form`; on consultation page link to `#consultation-form`. `[Visual?]` = optional approved asset, omit and rebalance if unavailable. `|` separates desktop columns. Reading order is left to right then down, mobile top to bottom. Use semantic headings and landmarks; one H1 per page. Header and footer appear on every diagram unless noted.

### Shared header / footer

```text
DESKTOP HEADER
[Skip link on focus]
[Logo → Home]      Home  Services  About       [CTA]

MOBILE HEADER
[Logo → Home]                           [Menu]
Expanded in normal flow:
 Home
 Services
 About
 [CTA]

DESKTOP FOOTER
[Brand / descriptor] | [Home Services About] | [CTA]
[Verified contact / social if supplied]        Privacy

MOBILE FOOTER
[Brand / descriptor]
Home · Services · About
[CTA]
[Verified contact / social if supplied]
Privacy
```

Mobile menu proposed as inline disclosure, not modal: button with accessible name, aria-expanded and aria-controls; closed links not focusable; Escape closes and returns focus to toggle; selecting link closes menu. Current page marked aria-current. Header non-sticky by default to avoid covering content. Footer contains no unverified contact links. On mobile, Privacy and 404 also have direct consultation links in content. Logo remains unresolved; use text-only internal prototype until matching asset approved.

## 3. Home — `/`

```text
DESKTOP
[Header]
+------------------------------------------------------+
| Audience: businesses with 5–50 employees | Visual?   |
| H1: Put practical AI to work in your     |           |
| business.                               |           |
| Benefit paragraph                       |           |
| [CTA]  Free / no obligation             |           |
+------------------------------------------------------+
H2 Recognizable business problems
[Email drafting] [Document summaries] [Review] [Reports]
H2 What AI consulting means
[Plain-language explanation + human review] [Services link]
H2 Services overview
[Approved service summaries in flexible grid] [Services link]
H2 Our approach
[01 Diagnose] [02 Prioritize] [03 Implement] [04 Enable/review]
H2 Meet your consultant
[Verified biography + About link] | [Portrait?]
H2 Frequently asked questions
[Question +] [Question +] [Question +] (stacked rows)
[Navy panel: final invitation + CTA]
[Footer]

MOBILE
[Header / Menu]
[Audience label]
[H1]
[Benefit paragraph]
[CTA full width]
[Free / no obligation]
--- first-screen target at 360 × 800 ---
[Visual?]
[H2 Problems]
[Email drafting]
[Document summaries]
[Review backlogs]
[Reports]
[H2 What AI consulting means]
[Explanation + Services link]
[H2 Services overview]
[Approved summaries, stacked + Services link]
[H2 Our approach]
[01 Diagnose]
[02 Prioritize]
[03 Implement]
[04 Enable/review]
[H2 Meet your consultant]
[Biography + About link]
[Portrait?]
[H2 FAQ + stacked disclosures]
[Navy final CTA panel]
[Footer]
```

Hero copy and CTA precede imagery in DOM and mobile layout. Initial screen must communicate identity, audience, benefit and next step without scrolling at default 360 × 800; verify with actual copy, not diagram. No clipping at enlarged text. Problem cards are examples, not diagnoses; static unless explicit link. Service cards only after scope confirmation. Process is ordered list; proposed stages remain subject to business confirmation. FAQ topics: fit, consultation, existing tools, data, implementation boundaries. No fabricated evidence; omit unavailable evidence. Primary CTA in hero and final panel; secondary text links to Services/About.

## 4. Services and Process — `/services`

```text
DESKTOP
[Header]
[H1 Services and process + fit statement] | [CTA]
[H2 Services]
[Approved service 1: problem, activities] | [Deliverables, responsibilities, exclusions]
[Approved service 2: same structure]      | [Dependencies and limits]
[Repeat only for approved services]
[H2 Four-stage process]
[01 Diagnose] [02 Prioritize] [03 Implement] [04 Enable/review]
[Scope, baseline, costs, measures, testing, handover and review]
[H2 Illustrative workflows]
[Example card] [Example card] (number depends on approved copy)
[H2 FAQ — compatibility, data, oversight, cost, maintenance]
[Navy final CTA panel]
[Footer]

MOBILE
[Header / Menu]
[H1 + fit statement]
[CTA]
[H2 Services]
[Service: problem → activities → deliverables → responsibilities → exclusions/dependencies]
[Repeat approved services]
[H2 Process]
[01 Diagnose]
[02 Prioritize]
[03 Implement]
[04 Enable/review]
[Scope and review explanation]
[H2 Illustrative workflows]
[Example cards stacked]
[H2 FAQ + disclosures]
[Navy final CTA panel]
[Footer]
```

Candidate categories are workflow assessment, opportunity prioritization, tool selection, agreed implementation and team enablement; not approved packages. Use flexible content rows, not forced equal heights. Illustrative examples explicitly labelled; no pricing page, guaranteed savings or unsupported expertise. FAQ answers and service boundaries await founder confirmation.

## 5. About — `/about`

```text
DESKTOP
[Header]
[H1 Founder-led AI consulting + intro] | [Portrait?]
[H2 Professional background + verified biography]
[H2 Working philosophy]
[Clarity] [Trust] [Practical progress] [Accountability]
[H2 How work is delivered]
[Founder responsibilities] | [Partners / boundaries if applicable]
[Verified credentials or evidence, only if available]
[Navy final CTA panel]
[Footer]

MOBILE
[Header / Menu]
[H1 + intro]
[Portrait?]
[H2 Professional background + biography]
[H2 Working philosophy]
[Clarity]
[Trust]
[Practical progress]
[Accountability]
[H2 Delivery model + responsibilities and boundaries]
[Verified evidence if available]
[Navy final CTA panel]
[Footer]
```

Portrait is optional and must be approved; no stock portrait representing founder. Biography and title require verification. Do not imply partners exist. Values may be simple text blocks rather than clickable cards. Omit empty credentials section.

## 6. Consultation — `/consultation`

```text
DESKTOP (centered, max 640px)
[Header]
          [H1 Request a consultation]
          [Free / no obligation; request ≠ booking]
          [Concise instructions]
          +--------------------------------------+
          | Form #consultation-form              |
          | Name *                               |
          | [________________________________]   |
          | Work email *                         |
          | [________________________________]   |
          | Business name *                      |
          | [________________________________]   |
          | Team size *                          |
          | [Select team size                 v] |
          | Main challenge *                     |
          | Do not include confidential details. |
          | [Textarea, min 120px             ]   |
          | Website (optional)                   |
          | [________________________________]   |
          | [Privacy notice + Privacy link]      |
          | [Request a consultation]             |
          | [Status region]                      |
          +--------------------------------------+
[Footer]

MOBILE
[Header / Menu]
[H1]
[Free / no obligation; request ≠ booking]
[Concise instructions]
[Form anchor]
Name *
[Input]
Work email *
[Input]
Business name *
[Input]
Team size *
[Native select]
Main challenge *
[Confidentiality guidance]
[Textarea]
Website (optional)
[Input]
[Privacy notice + link]
[Full-width submit]
[Status region]
[Footer]
```

No sidebar, calendar, marketing opt-in or intermediate page. Labels above controls; 48px minimum control height, 24px field gaps, 16px input font. Required indicators explained. Team bands proposed: 1–4, 5–10, 11–25, 26–50, 51+; no automatic exclusion. Accept personal-domain emails. Native autocomplete for name/email/organization/url; select has unselected prompt. Exact validation lengths deferred. Form anchor reachable without header obstruction; direct link focuses or scrolls to form heading as appropriate. Privacy link navigates normally; preserve values on recoverable submission errors, not browser storage by default. Returning from Privacy may lose values; test browser back behavior and warn before leaving a dirty form if needed (proposal, avoid intrusive prompts).

### Form states and transitions

```text
Idle → Submit → server validation
  invalid → inline errors + focus first invalid field → edit → retry
  valid → pending → durable database save
    save fails → error + retained values → retry same submission
    save succeeds → attempt notification
      accepted → saved confirmation
      fails → saved / notification delayed → operator retry
```

Pending: submit disabled, “Submitting…”, values retained, live status. Invalid: specific message below affected control, aria-invalid and aria-describedby, focus first invalid field or linked summary. Save failure: error panel near submit and accessible announcement; values retained, retry enabled. Saved and saved-delayed: replace editable form with confirmation panel in same location (proposed), focus confirmation heading when appropriate; no repeat submit. No appointment confirmation or response-time promise. Notification acceptance is not proof of inbox delivery. Use persistent live region and avoid duplicate announcements.

Exact source messages:

- Saved: “Thank you. Your consultation request has been received. We’ll contact you using the email address you provided.”
- Saved, notification failed: “Your request has been saved. A notification is delayed, but you do not need to submit it again.”
- Save failed: “We couldn’t save your request. Please try again. Your details are still here.”

## 7. Privacy — `/privacy`

```text
DESKTOP
[Header]
[H1 Privacy policy] (centered readable prose column)
[Effective date]
[H2 Responsible identity and privacy contact]
[H2 Data collected and purposes / applicable legal basis]
[H2 Providers and transfers]
[H2 Retention and security]
[H2 Applicable rights and how to exercise them]
[H2 Cookies / analytics if used]
[Back to consultation form link]
[Footer]

MOBILE
[Header / Menu]
[H1 + effective date]
[Same policy sections in same order, single column]
[Back to consultation form link]
[Footer]
```

Use readable prose width (approximately 65–70 characters), no promotional cards within policy. Policy headings are planning topics, not legal claims. Identity, jurisdiction, actual processing, retention, contact and analytics decisions remain open. No cookie banner assumed; determine need after actual processing and legal review.

## 8. Not found — Next.js `not-found.tsx`

```text
DESKTOP
[Header]
          [H1 Page not found]
          [Brief recovery explanation]
          [Back to home] [CTA]
[Footer]

MOBILE
[Header / Menu]
[H1 Page not found]
[Brief explanation]
[Back to home — full width]
[CTA — full width]
[Footer]
```

Return appropriate 404 status; no automatic redirect. Home and consultation links are real navigation links, not nested buttons.

## 9. Interaction and accessibility rules

- Skip link first on keyboard focus; header, main, footer landmarks; logical heading and tab order. No CSS reordering that contradicts DOM order.
- FAQ uses native details/summary or equivalent keyboard-operable disclosure; independent items, visible focus, expanded state conveyed. No animation dependency.
- CTA links navigate directly to form; no pop-up, sticky overlay or forced interruption. Header menu remains usable at zoom.
- Use approved semantic tokens, Inter headings, Work Sans body, 48px controls, 8px control / 12px card / 16px panel radii. Navy final panels use cyan CTA with navy label.
- Decorative icons hidden from assistive tech; meaningful images have alt text; omit unavailable assets. Reduced-motion preference respected.
- Test at 320, 360, 390, 640, 768, 1024, 1280 and 1440px; 200% text resize and 400% zoom/reflow. No horizontal page scroll at 360px. Let long content wrap and grids collapse.

## 10. Component handoff

| Component | Used on | Layout responsibility |
|---|---|---|
| Header / MobileNavigation / Footer | All | Shared navigation and direct CTA |
| PageContainer / SectionHeading | All | Width, gutters, semantic headings |
| Button/Link / ConsultationCTA | All | Consistent action labels and destination |
| ProblemCard | Home | Static examples, responsive grid |
| ServiceCard / service detail rows | Home, Services | Approved service content |
| ProcessSteps | Home, Services | Ordered four-stage list |
| FounderProfile | Home, About | Text-first, optional approved portrait |
| FAQ | Home, Services | Accessible disclosures |
| ConsultationForm / FieldError / SubmissionStatus | Consultation | Single-column fields and state transitions |
| NotFound | 404 | Recovery links |

Next.js App Router pages use shared layout; Server Components by default, client interactivity only as needed. No new dependency required by wireframes. Technical architecture will specify server implementation, retry and idempotency contracts.

## 11. Review and acceptance

- [ ] Approve all six desktop/mobile layout pairs and section order.
- [ ] Approve shared header/footer, inline mobile menu and direct CTA placement.
- [ ] Approve single-column consultation layout and in-place status presentation.
- [ ] Approve optional imagery approach and omission of unavailable evidence.
- [ ] Prototype with actual approved content; verify 360 × 800 first screen and responsive reflow.
- [ ] Test keyboard navigation, screen-reader labels, disclosure, focus and status behavior.
- [ ] Observe at least three representative users completing valid mobile form in under two minutes; record and revise failures.
- [ ] Test save failure, notification failure and duplicate prevention on deployed implementation; no false success.

## 12. Open decisions and next deliverable

Open: final name and matching logo; service categories, delivery scope and four-stage framework; founder title, verified biography, portrait and evidence; team-size bands, consultation duration and follow-up; privacy identity, jurisdiction, retention and contact; notification recipient, verified sending domain, review owner and retry monitoring. No final content or assets invented. Proposed layout choices in this document include non-sticky header, inline mobile disclosure, 1024px desktop navigation threshold, service detail rows, CTA placement, confirmation replacement and dirty-form handling. These await approval; actual rendering and usability are untested.

Next: 10-website-content.md, after wireframe approval. Prepare page-by-page copy and clearly mark any business claims requiring confirmation.
