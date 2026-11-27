# 08 — UI Design System

**Project:** AI Assistant — AI consulting website  
**Version:** 1.0 | **Status:** Draft for founder approval  
**Decision owner:** Fahime Abouhamze

## 1. Authority and scope

Based on AI Assistant Brand Guide and Website Project Brief (9 November 2026), and `07-website-plan.md` v1.0, whose proposed structure the founder approved in conversation. The brand guide governs identity and voice; the brief governs scope and behavior; the website plan governs page composition. This document proposes implementation-level visual rules. All new tokens and component choices require approval. It does not approve service claims, legal copy, logo or operational decisions.

Design for founders and managers of businesses with 5–50 employees, often arriving on mobile. The primary action is **Request a consultation**. English, LTR, light mode only. Selective navy sections are not a dark-mode feature. No dashboard, chatbot, booking calendar or other excluded functionality.

## 2. Visual principles

- Mature, calm, spacious, credible and practical; prioritize readable copy and a clear next action.
- Use white and pale blue surfaces, navy headings, restrained blue links and selective cyan accents.
- Avoid neon gradients, glass effects, decorative robots, speculative dashboards, heavy shadows and excessive motion.
- Prefer authentic founder photography and simple workflow illustrations. Omit unapproved imagery and evidence rather than using fictional client material.
- Use one consistent visual hierarchy and shared components across all pages.

## 3. Color tokens

### 3.1 Source brand palette (unchanged)

| Token | Hex | Source role |
|---|---|---|
| brand-primary | #102B55 | Primary |
| brand-secondary | #1769D2 | Secondary |
| brand-accent | #27B9F5 | Accent |
| brand-background | #F4F7FC | Background |
| brand-purple | #713CEB | Source text color |

### 3.2 Proposed semantic tokens

| Token | Hex | Usage |
|---|---|---|
| canvas | #F4F7FC | Page background |
| surface | #FFFFFF | Cards, form, header |
| inverse | #102B55 | Selective dark sections, footer |
| text | #102B55 | Headings and primary text |
| text-muted | #475569 | Body, help and secondary text |
| text-inverse | #FFFFFF | Text on navy |
| link | #1769D2 | Links on light surfaces |
| primary | #102B55 | Primary CTA background |
| primary-hover | #0B2040 | Primary CTA hover/active |
| on-primary | #FFFFFF | Primary CTA label |
| accent | #27B9F5 | Decorative accent, dark-surface highlight |
| on-accent | #102B55 | Text on cyan |
| border | #DCE3ED | Decorative dividers/card edges only |
| control-border | #64748B | Input border on white |
| focus | #1769D2 | Focus ring on white/pale surfaces |
| focus-inverse | #27B9F5 | Focus ring on navy |
| error | #B42318 | Error text/border on light surfaces |
| success | #166534 | Success text on light surfaces |
| warning | #92400E | Delayed notification text on light surfaces |
| disabled-bg | #E2E8F0 | Disabled control background |
| disabled-text | #475569 | Disabled control label |

Purple remains a source brand color; propose reserving it for occasional editorial highlights on light surfaces, not default body text. This is a change in usage, not a replacement of the brand palette. Founder approval required.

### 3.3 Contrast audit

Calculated using WCAG relative luminance for solid opaque sRGB colors, rounded to two decimals. Normal text target 4.5:1; large text and essential non-text UI boundaries 3:1 as applicable. Large text means at least 24 CSS px regular or approximately 18.67 CSS px bold.

| Foreground / background | Ratio | Rule |
|---|---:|---|
| Navy / white | 14.01 | Normal text passes |
| Navy / pale blue | 13.05 | Normal text passes |
| Muted / white | 7.58 | Normal text passes |
| Muted / pale blue | 7.06 | Normal text passes |
| Blue / white | 5.27 | Normal text passes |
| Blue / pale blue | 4.90 | Normal text passes |
| Purple / white | 5.92 | Normal text passes |
| Purple / pale blue | 5.51 | Normal text passes |
| Cyan / white | 2.25 | Fails text and essential UI; decorative only |
| Cyan / pale blue | 2.09 | Fails text and essential UI; decorative only |
| Navy / cyan | 6.23 | Normal text passes |
| White / navy | 14.01 | Normal text passes |
| Blue / navy | 2.66 | Do not use for text or essential UI |
| Purple / navy | 2.37 | Do not use for text or essential UI |
| Control border / white | 4.76 | Essential boundary passes |
| Control border / pale blue | 4.43 | Essential boundary passes; not normal text |
| Error / white | 6.57 | Normal text passes |
| Success / white | 7.13 | Normal text passes |
| Warning / white | 7.09 | Normal text passes |

Use status text and icons, never color alone. Decorative borders are not sufficient as sole control boundaries. Recheck actual rendered pairings, hover, focus, disabled states, opacity and image overlays during implementation; this audit is not a completed accessibility certification.

## 4. Typography

Use Inter for headings, Work Sans for body and controls; load through Next.js font handling after confirming availability/licensing. Fallback: system-ui, sans-serif. Vazirmatn reserved for a separately commissioned Persian phase.

| Role | Mobile size / line height | Desktop (>=1024px) | Weight |
|---|---|---|---|
| H1 | 36 / 44 px | 56 / 64 px | 700 |
| H2 | 28 / 36 px | 40 / 48 px | 600 |
| H3 | 22 / 30 px | 24 / 32 px | 600 |
| H4 | 18 / 26 px | 20 / 28 px | 600 |
| Lead | 18 / 28 px | 20 / 30 px | 400 |
| Body | 16 / 26 px | 16 / 26 px | 400 |
| Label/button | 16 / 24 px | 16 / 24 px | 600 |
| Help/caption | 14 / 21 px | 14 / 21 px | 400 |
| Eyebrow | 14 / 20 px | 14 / 20 px | 600 |

Implement in rem (assuming 16px default), not fixed pixel text. Respect user text settings. Body measure around 60–70 characters; privacy prose max 70ch. Avoid all caps for long labels. One H1 per page; semantic heading order independent of visual size. No truncation of essential text.

## 5. Spacing, geometry and layout

Use 4px base spacing: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96px. Prefer rem equivalents. Container max 1200px including gutters; form max 640px; prose max 70ch. Gutters: 20px mobile, 32px tablet, 48px desktop. Section vertical padding: 48px mobile, 64px tablet, 80px desktop. Hero may use 32px mobile top/bottom padding to meet initial-screen requirement. Card padding 20px mobile, 24–32px desktop. Grid gap 16px mobile, 24px tablet/desktop. Radius: 8px controls, 12px cards, 16px feature panels; full radius only for circular icons or short labels. Default cards use subtle border, no shadow; optional shadow 0 4px 16px rgb(16 43 85 / 0.08). No fixed section heights.

| Breakpoint | Behavior |
|---|---|
| Base <640px | Single-column, copy first, mobile navigation |
| sm 640px | Two-column cards where content fits |
| md 768px | Wider gutters; optional two-column content |
| lg 1024px | Desktop navigation; two-column hero; 3-column cards or 4 process steps if readable |
| xl 1280px | Maintain capped content width |

Use CSS grid/flex and content-driven sizing. Test at 320, 360, 390, 768, 1024, 1440 CSS px; 360px is the brief's explicit baseline, 320px is an additional reflow test. Avoid horizontal overflow, fixed widths and clipped text. At 360 × 800 default settings show consultancy, audience, benefit, CTA and free/no-obligation note without scrolling; verify with real content and fonts. At enlarged text allow natural scrolling.

## 6. Component specifications

All interactive targets should aim for at least 44 × 44 CSS px (48px primary controls); maintain spacing and visible keyboard focus. Use native HTML semantics first. Links navigate; buttons perform actions. Use 2px focus outline with 3px offset; choose focus token by surface. Never remove outline without replacement. Hover is supplementary, not required for access.

| Component | Appearance and layout | Behavior / states |
|---|---|---|
| Header | White, 64px minimum mobile / 72px desktop; logo left, navigation right | Home, Services, About, consultation; current page aria-current; skip link; non-sticky baseline |
| MobileNavigation | Menu toggle with visible label or accessible name; expanded links below header | aria-expanded/controls; Escape closes and returns focus; close on navigation; no focus trap for nonmodal menu |
| Footer | Navy, white text, cyan accents; stacked mobile | Main links, Privacy, verified contacts only; direct consultation link |
| PageContainer | Shared max width/gutters | No overflow at zoom |
| SectionHeading | H2, optional short eyebrow and lead | Left-aligned default; centered only for short sections |
| Primary CTA | Navy/white, min height 48px, 12px 20px padding, 8px radius | Hover darker navy; focus ring; link to /consultation#consultation-form |
| Secondary CTA | White/navy with navy border | Hover pale canvas; focus ring; navigation only |
| TextLink | Blue on light, white or cyan on navy; underline | Hover underline retained; visible focus |
| ProblemCard / ServiceCard | White, subtle border, 12px radius, line icon 24px, heading and copy | Static unless explicit link; avoid nested interactive controls |
| ProcessSteps | Ordered list, numbered markers, 1 column mobile, up to 4 desktop | Preserve reading order; no animation dependency |
| FounderProfile | Portrait if approved, biography and About link | Text-first mobile; omit missing image rather than public placeholder |
| FAQ | White or canvas, divider, question and chevron | Native details/summary preferred; keyboard toggle; independent open items; answers remain accessible |
| ConsultationCTA | Navy panel, white heading, cyan/navy CTA | Direct form link; no modal or forced interruption |
| ConsultationForm | White surface, single column, 640px max; 24px field gap | Visible labels, required indicators, help, inline errors, pending and status states |
| FieldError | Error text plus optional icon below field | aria-invalid and aria-describedby; not color alone |
| SubmissionStatus | White panel with status heading, icon and text | Announce status; distinguish save failure, saved, saved with delayed notification |
| NotFound | Plain heading, explanation and two navigation links | Home and direct consultation; no auto redirect |

CTA on navy uses cyan background and navy label, with white or cyan focus outline chosen to remain distinct from the control and surrounding surface. Avoid disabled navigation links. No invented component library dependency; a consistent line-icon set such as Lucide is proposed, subject to approval. Decorative icons aria-hidden; icon-only controls require accessible names.

## 7. Consultation form details

Fields in website plan order: Name, Work email, Business name, Team size, Main challenge, Website (optional). Proposed team bands 1–4, 5–10, 11–25, 26–50, 51+. Confirm bands and field requirements with founder. Use native text/email/select/textarea/url controls; accept personal email domains. Inputs min height 48px, 12px padding, 16px font, white background, control-border token. Textarea min height 120px and vertically resizable. Labels above fields; optional marker visible. Place confidentiality guidance before challenge and privacy notice/link before submit. No marketing opt-in.

| State | Presentation and behavior |
|---|---|
| Default | Label, input, relevant help; placeholders never replace labels |
| Focus | Blue outline, 2px with offset; preserve input boundary |
| Invalid | Error border, specific inline message, aria-invalid; focus first invalid field or linked error summary after submit |
| Pending | Disable submit only as needed, label “Submitting…” and accessible status; preserve values |
| Save failed | Error status, retain values, allow retry; no success message |
| Saved | Success status; prevent accidental repeat submission; no booking claim |
| Saved, notification failed | Warning status; clearly say saved and no resubmission needed |

Use the brief's exact English draft messages until final copy approval:

- Saved: “Thank you. Your consultation request has been received. We’ll contact you using the email address you provided.”
- Notification delayed: “Your request has been saved. A notification is delayed, but you do not need to submit it again.”
- Save failed: “We couldn’t save your request. Please try again. Your details are still here.”

Use a persistent live region for asynchronous status, alert for urgent errors, and avoid duplicate announcements. Preserve entered values on recoverable errors; do not store personal data in browser storage by default. Database and email retry mechanics belong in technical specifications.

## 8. Page composition rules

- Home: approved sequence of hero, recognizable problems, AI consulting explanation, services overview, process, trust, FAQ and final CTA. Desktop hero may use approved visual second; mobile text and CTA first. No visual if none approved.
- Services: readable service sections with activities, deliverables, responsibilities and limitations; no pricing page or unsupported claims.
- About: biography and approved portrait; omit unverified credentials or evidence.
- Consultation: concise intro followed immediately by form, privacy notice and in-place status. Form anchor `consultation-form`; direct links on all pages.
- Privacy: prose layout, clear headings and accessible links; actual legal content pending.
- Not found: shared header/footer, concise recovery options.

## 9. Logo, images and motion

Use original logo proportions and clear space at least half the logo height. The revised blue/cyan AI monogram and Equip with AI wordmark conflict with working name AI Assistant; do not publish until resolved. Do not recreate logo, invent monochrome variants or use low-resolution screenshots. Proposed header logo max height 40px mobile / 48px desktop, adjusted for legibility and clear space. Use approved SVG or high-quality asset, descriptive accessible name for linked logo. Obtain founder portrait and image permissions. Use Next.js Image for suitable raster assets with dimensions/sizes, meaningful alt text or empty alt for decorative images. Avoid text baked into images. Prefer natural cool-blue professional photography, simple workflows and restrained graphics.

Motion: optional 150–200ms color/opacity transitions; no autoplay, parallax, scroll-jacking or entrance animations that hide content. Honor prefers-reduced-motion by removing nonessential transitions. No motion needed for understanding or conversion.

## 10. Next.js / Tailwind handoff

Proposed single source of truth: CSS custom properties in `src/app/globals.css`, mapped to semantic Tailwind utilities using the syntax appropriate to the installed Tailwind version. Do not pin a version here; technical architecture will confirm it. Use `next/font` for approved fonts. Example (version-neutral CSS):

```css
:root {
  color-scheme: light;
  --brand-primary: #102B55;
  --brand-secondary: #1769D2;
  --brand-accent: #27B9F5;
  --brand-background: #F4F7FC;
  --brand-purple: #713CEB;
  --color-canvas: var(--brand-background);
  --color-surface: #FFFFFF;
  --color-text: var(--brand-primary);
  --color-text-muted: #475569;
  --color-link: var(--brand-secondary);
  --color-primary: var(--brand-primary);
  --color-primary-hover: #0B2040;
  --color-on-primary: #FFFFFF;
  --color-inverse: var(--brand-primary);
  --color-text-inverse: #FFFFFF;
  --color-accent: var(--brand-accent);
  --color-on-accent: var(--brand-primary);
  --color-border: #DCE3ED;
  --color-control-border: #64748B;
  --color-focus: var(--brand-secondary);
  --color-focus-inverse: var(--brand-accent);
  --color-error: #B42318;
  --color-success: #166534;
  --color-warning: #92400E;
  --color-disabled-bg: #E2E8F0;
  --color-disabled-text: #475569;
  --radius-control: 0.5rem;
  --radius-card: 0.75rem;
  --radius-panel: 1rem;
  --container-max: 75rem;
  --form-max: 40rem;
}
```

Map remaining typography/spacing tokens from sections 4–5; avoid raw hex values in page components. Reuse components under `src/components/ui`, `layout`, `sections`, `forms`. Suggested typed Button/Link variants primary, secondary, inverse, text; do not render a button inside a link. Use Server Components by default; client components only for necessary interactive behavior. No theme switcher. No unapproved dependencies. Build a local component preview or test fixture covering states, not a new public page. Document token changes and obtain approval before deviating.

## 11. Acceptance and review checklist

- [ ] Founder approves semantic palette, purple usage, typography, spacing, component direction and imagery approach.
- [ ] Confirm final name and matching production logo before launch.
- [ ] Validate rendered contrast for all text, controls, status and focus states; target WCAG 2.2 AA as proposed quality baseline.
- [ ] Keyboard-only navigation, skip link, mobile menu, FAQ and form work; focus visible and not obscured.
- [ ] Test screen-reader labels, required fields, errors and status announcements.
- [ ] Test 200% text resize, 400% zoom/reflow, reduced motion and representative mobile/tablet/desktop sizes.
- [ ] Verify 360 × 800 initial screen and no horizontal scrolling at 360px; record screenshots with actual content.
- [ ] Three representative users complete valid mobile form in under two minutes per brief; record and revise failures.
- [ ] Verify saved, notification-delayed, database-failure and retry states; no false success or duplicate records.
- [ ] Confirm every public page has direct consultation access; no unapproved features, claims or placeholders.
- [ ] Verify asset rights, responsive image sizing, font loading, production build and deployed smoke tests.

## 12. Approval register and open dependencies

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
