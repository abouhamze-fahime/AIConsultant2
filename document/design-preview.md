# AI Consultant design preview

## Source review and decisions

The design is based on both Word documents, Documents 07–16, the handover companions and the supplied images. The architecture copy in parentheses is byte-identical. The ZIP contains earlier copies of the brief and Documents 13–16. The loose files provide the current design and implementation context.

| Decision | Source and effect |
| --- | --- |
| Working identity | The request names AI Consultant. The handover also records AI Assistant and two Equip with AI variants. The preview uses AI Consultant and a temporary text-based mark. |
| Visual direction | Documents 08, 09 and 11 specify the light navy/blue palette, Inter and Work Sans, text-first mobile hero, cool workplace imagery and focused consultation navigation. The supplied Capture images, workflow artwork and SVG informed the layout and flow. |
| Founder imagery | The supplied portrait has no verified identity or permission in the handover. The About page uses the supplied biography as draft copy. |
| Design scope | The current folder initially contained source material and assets. The matching starter in the adjacent AIConsultant workspace supplied pinned dependencies, licensed fonts and reusable navigation and content. This folder contains the redesigned pages. |
| Consultation and privacy | The preview checks sample fields in the browser tab. Real collection depends on the approved privacy policy, database persistence, notifications and operational setup described in Documents 12–16. |
| Publication | This is a local, noindex review version. The handover lists unresolved approvals for the final name, artwork, services, privacy policy, domain and production operations. |

## Photography

The built-in imagegen tool generated these illustrative workplace scenes on 27 November 2026. All three are local WebP derivatives, used decoratively with empty alt text. People depicted are illustrative. The photo selection is for design review.

| File | Placement | Size |
| --- | --- | --- |
| `consulting-session.webp` | Home hero | 1360 × 907, approximately 162 KiB |
| `workflow-notes.webp` | Home consulting overview | 1120 × 747, approximately 86 KiB |
| `team-workshop.webp` | Services hero | 1120 × 747, approximately 107 KiB |

### Image generation prompts

**Consulting session**

> Landscape 3:2 photorealistic editorial photograph for the hero of a sophisticated small-business AI consulting website. Eye level medium-wide view of a real work session with four small business colleagues. In a bright glass-walled conference room with leafy green trees and cool soft daylight, an engaged dark-haired woman in a navy blazer on the center-right is in conversation with a seated colleague at the left foreground. Additional colleague near the right edge, natural hands and posture. The people sit across a light oak table with a laptop and a notebook. Architectural window frames, calm navy, slate and warm timber palette, distinctive magazine documentary photo, authentic and polished. Fill frame naturally, subjects concentrated around center. No text, logos, watermarks or AI graphics.

**Workflow notes**

> Landscape 3:2 polished editorial workplace photograph. Close-up from slightly above of someone's hands writing with a pen on an off-white planning notebook beside a brushed metal laptop on a walnut worktable. Navy cuff, pale blue daylight, crisp shadows, realistic textures, cinematic restraint. Include a mug or plant softly out of focus. No legible text, no branding, no digital overlays. Authentic professional small business office.

**Team workshop**

> Landscape 3:2 editorial workplace photograph for a boutique AI strategy site. Candid small diverse team of three reviewing a workflow at a small office table, side view, one woman in pale blue and one man in dark blue discussing ideas, a third colleague listens, subtle motion, natural expressions, laptop and notebook on table. Modern clear glass and oak office with diffuse morning light. Cool blue and warm neutral palette, natural film detail. No writing, text, logos or watermarks, realistic photograph.

Inter and Work Sans are bundled with their Open Font License notices under `src/app/fonts`. Lucide line icons are distributed through the pinned `lucide-react` package.

## Verification

- `npm.cmd run check` passed with Node.js 24.22.3. It ran ESLint, TypeScript and the Next.js production build.
- On Windows, `npm.cmd run dev` reproduced a `spawn EPERM` failure in the Next.js CLI. The in-process launcher was verified with the workspace's Node.js 22.13.0. All five pages, the custom 404, CSS, JavaScript and the homepage photo responded as expected on port 3000.
- Local Chrome checks covered all six page views at 320, 360, 768, 1024 and 1440 CSS pixels. The five site pages returned HTTP 200, and an unknown URL returned HTTP 404. Every page view had one H1, a direct consultation link, no horizontal overflow and noindex metadata.
- The 360 × 800 homepage showed the brand, audience, benefit and consultation action in the first screen. The mobile menu, Escape focus return, FAQ disclosures and photo loading passed. The Services CTA opened the form directly. Invalid fields blocked the sample check, and valid sample entries stayed in the browser.
- [Desktop homepage](preview/home-desktop.png), [mobile homepage](preview/home-mobile.png), and [desktop Services](preview/services-desktop.png) show the local production build.
- Production submission, notification recovery, live privacy review, real-device testing and representative-user acceptance remain outside the verified design preview.

## Supabase test integration

The consultation form supports database saves from the loopback site in `SITE_ENV=local`. The [migration](../supabase/migrations/20261127000100_consultation_workflow.sql) follows Document 13 for the consultation table, pending notification jobs and the atomic submission function. Notification dispatch remains pending.

The production build, ESLint and TypeScript passed. The migration ran in isolated PostgreSQL with Supabase roles. A local HTTP fixture drove the actual Next.js route and SDK against that database. It verified RLS and grants, request validation, a save and queue row in one transaction, duplicate retries, changed-payload conflicts and recovery after a lost response. An intentionally failed queue insert rolled back the request. Chrome submitted a fictional request through the form, displayed the saved state and produced one request and one job.

After configuring `.env.local`, the development server on port 3000 returned HTTP 202 for a fictional submission. A separate Supabase read verified one matching row in `consultation_requests` and one in `notification_jobs`.

The public form uses the configured HTTPS origin in `SITE_ENV=production`. An isolated PostgreSQL and TLS fixture verified saves, same-key retries, origin rejection, the client and global rate limits, private grants, and failure before persistence when the limiter is unavailable. The build, lint and type check passed. Deploy the code and apply [the rate-limit migration](../supabase/migrations/20261127000200_consultation_rate_limits.sql) before verifying the public Ubuntu site.
