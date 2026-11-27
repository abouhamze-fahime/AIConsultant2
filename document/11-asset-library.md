# 11 — Visual Asset Library

**Project:** AI Assistant — AI consulting website  
**Version:** 1.0 | **Status:** Draft for founder approval  
**Decision owner:** Fahime Abouhamze

## 1. Authority and scope

Based on the AI Assistant Brand Guide, Website Project Brief, and documents 07–10 (Website Plan, Design System, UX Wireframes and Website Content). The founder approved the plan structure, design system, wireframes and content direction in conversation. The original brand guide governs identity; the project brief governs scope. This specification proposes production asset sizes, formats, budgets and workflows; it does not approve new brand identity, photography, service claims or legal information. No actual production image or logo is supplied or approved by this document.

English, LTR, light interface; audience: founders and managers of businesses with 5–50 employees. Assets must support comprehension and the consultation CTA, not compete with them. No new pages or functionality.

## 2. Visual direction

Use authentic professional settings, cool blue lighting, natural expressions, realistic business tasks, generous negative space and restrained bright accents. Prefer simple editorial workflow illustrations and consistent line icons. Use dark photography or navy cards selectively, not a dark-mode interface. Avoid robots, glowing brains, sci-fi dashboards, fake client teams, exaggerated before/after results, busy gradients and generic AI hype. Do not imply a proprietary product, verified clients or delivery partners through imagery. Never use a stock or synthetic portrait to represent the founder.

Palette: navy #102B55, blue #1769D2, cyan #27B9F5, pale blue #F4F7FC, purple #713CEB (selective). Follow semantic tokens and contrast rules in 08-design-system.md. Use Inter headings and Work Sans body; Vazirmatn is reserved for a future Persian scope. Keep copy as live HTML except where a social sharing graphic necessarily includes text.

## 3. Asset inventory and production specifications

Dimensions below are proposed export dimensions in pixels unless stated otherwise. Budgets are targets for delivered files, not measured results. Keep high-quality masters separately. Required assets are launch dependencies; optional assets may be omitted with layout reflow. All asset rights and final appearance require approval.

| ID | Asset / suggested filename | Master or export | Delivered target | Placement | Status |
|---|---|---|---|---|---|
| B01 | `logo-primary.svg` | Original vector, intrinsic viewBox | ≤30 KB | Header, footer | Required; blocked by name mismatch |
| B02 | `logo-mark.svg` | Approved standalone monogram vector | ≤15 KB | Favicon source, sharing graphic | Required for proposed branded icon; approval pending |
| B03 | `logo-reverse.svg` | Approved variant only | ≤30 KB | Optional navy surface | Optional; not supplied |
| B04 | `logo-primary.png` | Transparent, 1200px wide, original aspect | ≤200 KB | External use/fallback only | Optional |
| F01 | `founder-portrait.webp` | 1600×2000, 4:5 | ≤180 KB at largest web derivative | About, Home | Optional; actual portrait pending |
| H01 | `home-hero.webp` | 1600×1200, 4:3 | ≤200 KB at largest derivative | Home hero | Optional |
| S01 | `workflow-assessment.svg` | 800×600 viewBox | ≤40 KB | Services | Optional |
| S02 | `workflow-example.webp` | 1200×900, 4:3 | ≤140 KB | Services example | Optional |
| P01 | Process illustration | Responsive HTML/CSS and line icons | No separate raster | Home, Services | Proposed; process claims pending |
| I01 | Line icon set | 24×24 viewBox | Import only used icons | Shared UI and cards | Proposed Lucide |
| M01 | `favicon.ico` | 16/32/48 multi-size | ≤30 KB | Browser tabs | Required; identity pending |
| M02 | `icon.svg` | Square approved mark | ≤15 KB | Modern browser icon | Proposed |
| M03 | `apple-icon.png` | 180×180 | ≤40 KB | Apple touch icon | Proposed |
| M04 | `opengraph-image.jpg` | 1200×630 | ≤200 KB | Social sharing | Required; identity/copy pending |
| M05 | `twitter-image.jpg` | 1200×630 | ≤200 KB | Large social card | Reuse M04 if appropriate; no duplicate required |
| T01 | Inter / Work Sans | Licensed WOFF2, Latin subset | ≤150 KB combined initial font transfer target | All pages | Required; versions/license pending |
| E01 | Client evidence imagery | Per approved evidence | ≤150 KB per delivered image | About/Services if approved | Optional; no evidence assumed |

## 4. Logo and identity production brief

The revised source logo is a blue/cyan AI monogram with “Equip with AI” wordmark and “Consulting • Strategy • Success” descriptor. The working website name is AI Assistant. This conflict is a launch blocker. Do not use the old fingerprint-style logo, extract a low-resolution screenshot, recreate the mark, change its text independently or invent monochrome/reverse variants. Obtain original production vector and confirm ownership, final name, descriptor and permitted variants. If the founder chooses a different name, commission or supply a matching approved identity.

Preserve original proportions, no stretching/rotation, no busy backgrounds. Clear space ≥ half the rendered logo height on all sides. Header target max height 40 CSS px mobile / 48 desktop; allow header to grow or use an approved compact lockup if descriptor is unreadable or clear space cannot fit. Do not clip the descriptor. White header and light footer placement preferred; use reverse only if approved and contrast verified. Linked logo accessible name is the final brand name; avoid duplicate announcement if adjacent visible text already supplies it. During private development use a text-only working name; never publish unresolved identity as final.

## 5. Photography and illustration briefs

### Founder portrait (F01)

Use a real, current, founder-approved photograph. Natural expression, professional but approachable clothing, soft daylight, uncluttered office or neutral background, cool-neutral grading and realistic skin tones. Capture at least 2400×3000 if available; export 1600×2000 and responsive derivatives. Frame head and upper torso with space around hair and shoulders; keep face inside central 60% and review mobile crops. Avoid heavy retouching, artificial credentials, other identifiable people without consent, visible confidential documents and fabricated office context. Home and About can reuse one approved portrait. Suggested alt after verification: “Fahime Abouhamze” if informative; empty alt when adjacent text fully identifies her and image adds no information. Omit portrait and rebalance text if unavailable.

### Home hero (H01)

Optional editorial image of a realistic small-business workflow: professional reviewing documents or a laptop in a bright calm setting, restrained blue accents. No readable private information, brand logos, fake charts or claims. Alternatively use a simple abstract workflow illustration. Choose one, not both. Desktop 4:3 beside copy; mobile below headline, supporting text and CTA, or omit on small screens if redundant. Do not use as a text background. Crop-safe central subject; export responsive widths 480, 768, 1200, 1600 as needed. The 360×800 first-screen requirement takes precedence over imagery. If no approved hero, use text-only layout without empty placeholder.

### Services illustrations (S01/S02)

Optional visual explanation of a workflow: input → AI-assisted draft or organization → human review → business output. Keep labels as HTML, use directional arrows and simple blue/navy linework; never suggest autonomous decisions or guaranteed results. Example imagery may depict email drafts, document summaries, review checklists or reports with synthetic, non-identifying data. Mark examples as illustrative in surrounding copy; no fake client screenshots. A meaningful diagram needs an equivalent text explanation. Process steps use semantic ordered list with live text, not a raster infographic; final four-stage framework still requires business confirmation.

## 6. Page-by-page placement

| Route | Assets | Responsive behavior / fallback |
|---|---|---|
| `/` | B01, optional H01, problem/service icons, P01, optional F01 | Text and CTA first; desktop split hero at ≥1024 if fits; mobile image after CTA; omit missing optional visuals |
| `/services` | B01, service icons, P01, optional S01/S02 | Stack details and illustrations on mobile; text equivalents always available |
| `/about` | B01, optional F01, values icons, optional E01 | Intro before portrait on mobile; omit unverified evidence entirely |
| `/consultation` | B01, menu and status icons | No hero photo; single-column form max 640px; status text always visible |
| `/privacy` | B01, shared navigation icons | Text-first, no decorative imagery needed |
| 404 | B01, optional simple recovery icon | Clear recovery message and direct actions; no large illustration required |
| All pages | M01–M04, T01, shared icons | Consistent identity and metadata; no placeholder assets in production |

## 7. Icon system

Propose Lucide line icons (confirm dependency and license at implementation). Use 24px default card icons, 20px controls, 16px inline/status, 2px stroke, rounded caps/joins, consistent optical weight. Use currentColor with approved semantic tokens; cyan only where contrast permits. Icon-only controls have accessible names and ≥48px target where possible; decorative icons aria-hidden. Never use icon or color alone for status. Do not add a second icon library or emoji as interface icons.

| Purpose | Proposed icon |
|---|---|
| Email drafting / documents / review / reporting | Mail / Files / ClipboardCheck / ChartColumn |
| Assessment / prioritization / tool selection | Workflow / ListChecks / Settings2 |
| Implementation / enablement | Blocks / Users |
| Values | MessageCircle / ShieldCheck / TrendingUp / ClipboardCheck |
| Navigation | Menu / X / ArrowRight / ChevronDown |
| FAQ | Plus / Minus |
| Form states | CheckCircle / AlertCircle / Clock / LoaderCircle |

Verify actual exported icon names against the selected package version. Reduced motion: no perpetual decorative animation; loading indicator accompanied by text. Do not use brand logos from icon libraries as evidence of partnerships.

## 8. Social sharing and browser assets

Produce one default 1200×630 JPEG or PNG social graphic using approved final name, logo, navy/pale blue background and headline “Put practical AI to work in your business.” Optional tagline only if readable at thumbnail size. Keep important content at least 64px from edges; preview platform crops and small thumbnails. No CTA button imitation, unverified claims or contact details. Suggested alt after final review: describe actual visible brand and headline. Use same default image across pages unless a specific approved image is needed; page titles/descriptions remain unique. Configure Open Graph and large Twitter/X card metadata with absolute production URLs via metadataBase after domain confirmation. Test public image response and share preview. Do not publish unresolved brand graphic.

Favicon: approved standalone mark, square canvas, optical padding ~10–15%, legible at 16px; export ICO and SVG plus 180px Apple touch icon. Do not shrink the full wordmark into a favicon. No PWA/manifest requirement introduced.

## 9. Next.js asset architecture and optimization

Proposed paths (adapt to approved technical architecture):

```text
public/assets/brand/logo-primary.svg
public/assets/brand/logo-mark.svg
public/assets/images/home-hero.webp
public/assets/images/founder-portrait.webp
public/assets/illustrations/workflow-assessment.svg
src/app/favicon.ico
src/app/icon.svg
src/app/apple-icon.png
src/app/opengraph-image.jpg
src/components/ui/ (icon wrappers if needed)
docs/assets/asset-register.md
```

Keep masters, licenses, releases and private originals in restricted storage outside public/ and preferably outside the code repository. Only approved optimized derivatives enter public/. Use lowercase kebab-case, descriptive names, no spaces, no personal data in filenames. Record revisions in register; avoid duplicate copies. Strip EXIF/GPS and private metadata from published raster assets. Sanitize supplied SVGs; reject scripts, external references and untrusted embedded content. Do not enable unsafe SVG optimization merely for logos. Serve approved SVG via normal image element with dimensions or trusted inline component. Use Next.js Image for suitable raster assets with intrinsic dimensions or static import; if fill is used, reserve parent aspect ratio. Set accurate sizes based on rendered layout. Example (illustrative):

```tsx
<Image src="/assets/images/home-hero.webp" alt="" width={1600} height={1200}
  sizes="(min-width: 1280px) 540px, (min-width: 1024px) 45vw, (min-width: 768px) calc(100vw - 64px), calc(100vw - 40px)"
  className="h-auto w-full rounded-2xl" />
```

Empty alt here assumes decorative image; revise after selecting actual asset. Adjust sizes to actual layout and verify network requests. Use WebP/AVIF where supported by selected optimizer; JPEG for social compatibility, PNG for required transparency/Apple icon, SVG for vector. Do not deliver original camera files. Lazy-load below-fold images; preload only the measured LCP image when appropriate using API supported by chosen Next.js version. Avoid preloading optional mobile-hidden images; verify network behavior. Prefer local assets, no hotlinking; remote sources require explicit allowlist and rights review. Use next/font or licensed local WOFF2, Latin subset, only necessary weights, no Persian font at launch. Confirm exact Next.js/Tailwind versions later.

Proposed performance budgets: initial mobile image transfer ≤250 KB, total initial font transfer ≤150 KB, no layout shift from missing dimensions; assess on cold cache and representative mobile connection. Targets are not guarantees; verify LCP ≤2.5s, INP ≤200ms, CLS ≤0.1 as performance goals in later specification. Prioritize readable content over decorative assets.

## 10. Accessibility and rights

Meaningful images receive concise contextual alt; decorative images use alt=""; linked logo has accessible name. No redundant “image of” phrasing. Complex diagrams have adjacent text equivalents. Maintain 4.5:1 normal text and 3:1 large text/essential UI contrast; test actual image overlays, icon boundaries and focus states. Do not rely on color alone. Test at 320, 360, 768, 1024, 1440px, zoom and reduced motion; avoid horizontal scroll and cropping meaningful content. Preserve 360×800 initial identity/audience/benefit/CTA at default text size; reflow at zoom rather than clipping.

Record source URL or creator, acquisition date, license/version, commercial web and modification rights, attribution requirements, model/property releases where relevant, approval owner and expiration/restrictions. Do not assume search results are licensed. For AI-generated optional illustrations record tool, creation date, applicable terms and review; do not represent generated people as founder or clients. No client logos, screenshots, testimonials or identifiable data without explicit permission and evidence. Confirm font and icon licenses and retain notices. Founder approves each final asset. Legal rights are not verified by this specification.

## 11. Asset register and acceptance checklist

Register fields: ID, filename, revision, route/component, required/optional, source/creator, license and proof location, consent, dimensions, format, bytes, alt text/decorative flag, crop/focal point, approval date/owner, status, replacement/fallback. Status vocabulary: Missing / Draft / Rights pending / Review / Approved / Published / Retired. Never commit sensitive release documents publicly.

- [ ] Final brand name and matching original vector approved; clear space and descriptor legibility checked.
- [ ] Required browser icons and social image exported and tested; production domain and metadata verified.
- [ ] Optional photos/illustrations approved or omitted; no fake founder or evidence.
- [ ] Font and icon licenses recorded; all used assets have commercial-use rights and consent as applicable.
- [ ] File names, dimensions, byte budgets, SVG safety, EXIF stripping and responsive derivatives checked.
- [ ] Alt text and diagram equivalents reviewed; keyboard focus, contrast, zoom and mobile reflow tested.
- [ ] Hero CTA visible at 360×800 default viewport; no decorative image delays or displaces it.
- [ ] Production build, asset URLs, no broken images, share previews and deployed smoke test pass.
- [ ] Handover includes approved asset register, editable masters access, export instructions and license records.

## 12. Approval register and next steps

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
