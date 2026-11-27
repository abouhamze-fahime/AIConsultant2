# 14 — SEO & Performance Specification

**Project:** AI Assistant — AI consulting website  
**Version:** 1.1 | **Status:** Approved by the founder  
**Decision owner:** Fahime Abouhamze  
**Dependencies:** Original Brand Guide and Website Project Brief; documents 07–13

## 1. Authority and objectives

The original brief governs scope and behavior; the brand guide governs identity and voice. Documents 07–13 establish page structure, design, UX, content, assets, architecture and database/API behavior. Document 13 was approved in conversation. This specification preserves those baselines and proposes implementation and measurement details. It does not resolve outstanding business decisions.

Primary conversion: a durably saved consultation request, regardless of notification outcome. The site serves founders, owners and managers of businesses with 5–50 employees, including mobile social referrals. English, LTR, light interface only. The initial consultation is free and without obligation; a request is not a booking.

Goals: discoverable approved pages, accurate search/social previews, fast readable mobile content, accessible interaction, reliable submission and minimal data collection. No ranking, traffic, lead volume or performance guarantee. No blog, CRM, booking calendar, chatbot, paid advertising integration, localization or new public pages are introduced.

**Evidence boundary:** The source documents establish requirements and draft metadata. Keyword themes, technical examples, measurement procedures and additional budgets below are engineering proposals, not live keyword research or measured results. No domain, provider plan, deployed site or current framework API has been verified. Verify examples against the pinned Next.js version before implementation.

## 2. Search strategy and content mapping

| Route | Search intent | Candidate theme (not researched keywords) | Conversion role |
|---|---|---|---|
| `/` | Discover relevant consulting | AI consulting for small businesses; practical AI adoption | Explain fit and link directly to form |
| `/services` | Evaluate approach | AI workflow assessment; AI implementation support | Explain approved services and process |
| `/about` | Verify credibility | Fahime Abouhamze; founder-led AI consulting | Verified biography and trust |
| `/consultation` | Request a conversation | Free initial AI consultation | Submit request |
| `/privacy` | Understand data handling | Brand privacy policy | Transparency, not acquisition |

Use natural language and one clear H1 per page; descriptive H2/H3 hierarchy, semantic landmarks, meaningful links and visible text. Avoid keyword stuffing, hidden text, duplicated landing pages, invented location pages, fabricated testimonials, unsupported savings or proprietary platform claims. Service terms must match actual approved scope. Keep FAQ within relevant pages. No keyword meta tag. Do not target Germany, a city, or any other geography merely because of founder location; service territory and market remain open. Do not add hreflang for nonexistent translations.

If keyword research is later approved: confirm markets and language first; examine actual search results and relevant competitors, document query intent, source/date, geography and volume estimates where available; map findings to existing pages rather than expanding scope. Use Search Console data after launch to refine approved copy. No arbitrary keyword density or ranking target.

## 3. Page metadata register

Preserve the editorial proposals in document 10 until approved. Replace the working brand name consistently after resolving the Equip with AI logo mismatch. Service and biography claims remain subject to verification.

| Route | Draft title | Draft description |
|---|---|---|
| `/` | AI Consulting for Small Businesses · AI Assistant | Explore practical AI consulting for businesses with 5–50 employees. Start with your business challenge and request a free initial consultation. |
| `/services` | AI Consulting Services and Process · AI Assistant | Explore workflow assessment, practical AI opportunities and implementation support within an agreed scope. |
| `/about` | About Fahime Abouhamze · AI Assistant | Learn about the founder's management, consulting and technical management background and business-focused approach to AI. |
| `/consultation` | Request a Free Initial Consultation · AI Assistant | Tell us about your business challenge and request a free initial AI consulting conversation, with no obligation. |
| `/privacy` | Privacy Policy · AI Assistant | Learn how information submitted through the AI Assistant website is handled. |
| 404 | Page Not Found · AI Assistant | Return to the homepage or request a consultation. |

The middle dot is a proposed title separator replacing the pipe in document 10; either is acceptable after editorial approval. Titles and descriptions must be unique, concise, accurate and readable. Preview truncation on mobile and desktop; character counts are heuristics, not search engine limits. Search engines may rewrite snippets. Never include internal approval annotations, personal contact details not approved for publication, or placeholders in metadata.

## 4. Canonical URLs and environment policy

Use one approved HTTPS origin (`SITE_URL`), one hostname preference (www or apex, open), lowercase existing paths and no trailing slash except root (proposed). Redirect alternate host, HTTP and trailing-slash variants permanently to the chosen equivalent, preserving legitimate query parameters where safe. Avoid redirect chains and loops. Do not construct canonical URLs from untrusted Host headers. Canonical URLs exclude query strings and fragments, including `/consultation#consultation-form`. Do not redirect unknown paths to Home; return actual 404. Do not expose form values in URLs.

| Resource | Production after approval | Local/preview/unapproved production |
|---|---|---|
| Five approved public pages | 200, self canonical, indexable by default; Privacy may be noindex if approved | Protected; noindex; no production canonical claims |
| 404 | Actual 404, noindex, no canonical | Same |
| Consultation API | POST only, no-store, noindex header | Isolated test data only |
| Retry API | Authenticated GET, no-store, noindex header | Scheduler disabled except controlled tests |
| Sitemap | Approved canonical URLs marked indexable | Empty URL set or inaccessible |
| Robots | Allow public crawling; sitemap pointer | Disallow all as secondary protection |

Propose indexing Privacy as an approved public page; founder may elect noindex, in which case omit it from sitemap. Do not noindex consultation merely because it is a form. Confirmation is in-place, not a separate URL. Preview deployment protection is mandatory for draft content; robots.txt is not authentication and a disallowed URL can still be indexed. If an exposed preview needs removal, allow authorized crawler access to noindex only when safe, or return appropriate removal status; do not rely on robots alone.

## 5. Next.js metadata implementation

Keep metadata in typed content/config modules, not client components. Root layout sets `lang="en"`, shared metadata defaults, icons and font classes. Each page exports complete route-specific metadata. Use static metadata where possible; no database calls for metadata. Nested metadata objects may replace parent objects; generate complete Open Graph/Twitter values per page. Verify file-based image precedence in selected framework version.

Proposed additional nonsecret build flag `SITE_INDEXABLE=true` only after explicit launch approval; default false. Existing `SITE_ENV` and `SITE_URL` retain document 12 meanings. This flag is a new proposal, not an existing approved environment variable. Validate at build/release; never infer indexability from NODE_ENV alone (preview builds may be production-mode). Rebuild when changing static metadata flags. Validate production origin as HTTPS with no path beyond `/`, credentials, query or fragment. Fail production release if missing/invalid. Local/preview may build without production secrets or domain.

Illustrative server-only helper (`src/lib/server/seo.ts`):

```ts
import 'server-only';
import type { Metadata } from 'next';
import { siteName, pageCopy, shareImageAlt } from '@/config/site';

export const publicPaths = ['/', '/services', '/about', '/consultation', '/privacy'] as const;
export type PublicPath = (typeof publicPaths)[number];
// Use an explicit subset here if the founder excludes Privacy from search.
export const indexablePaths: readonly PublicPath[] = publicPaths;
export const indexable = process.env.SITE_ENV === 'production' &&
  process.env.SITE_INDEXABLE === 'true';

export function canonicalOrigin(): URL {
  const raw = process.env.SITE_URL;
  if (!raw) throw new Error('SITE_URL required for indexable release');
  const u = new URL(raw);
  if (u.protocol !== 'https:' || u.username || u.password ||
      u.pathname !== '/' || u.search || u.hash) {
    throw new Error('Invalid canonical origin');
  }
  return new URL(u.origin);
}

export function pageMetadata(path: PublicPath): Metadata {
  const { title, description } = pageCopy[path]; // approved complete title
  const indexPage = indexable && indexablePaths.includes(path);
  const base: Metadata = {
    title: { absolute: title }, description,
    robots: { index: indexPage, follow: indexable },
  };
  if (!indexable) return base;
  const origin = canonicalOrigin();
  const url = new URL(path, origin).href;
  const image = new URL('/opengraph-image.jpg', origin).href;
  return {
    ...base, metadataBase: origin,
    alternates: { canonical: url },
    openGraph: {
      type: 'website', siteName, title, description, url,
      images: [{ url: image, width: 1200, height: 630, alt: shareImageAlt }],
    },
    twitter: {
      card: 'summary_large_image', title, description,
      images: [{ url: image, alt: shareImageAlt }],
    },
  };
}
```

`siteName`, `pageCopy` and `shareImageAlt` are proposed typed exports containing approved content, not supplied production values. If Privacy is excluded from search, keep it public and crawlable so crawlers can see its noindex directive. Filter it out via `indexablePaths` and retain its page metadata. Each page uses `export const metadata = pageMetadata('/services')` with its own path. Set 404 metadata separately and verify its status and noindex directive, including with streaming. Root layout must not set a universal Home canonical. Verify the image URL produced by the chosen Next.js metadata convention, the rendered metadata and the crawler-visible response.

## 6. Sitemap and robots

`src/app/sitemap.ts` (illustrative):

```ts
import type { MetadataRoute } from 'next';
import { canonicalOrigin, indexable, indexablePaths } from '@/lib/server/seo';

export default function sitemap(): MetadataRoute.Sitemap {
  if (!indexable) return [];
  const origin = canonicalOrigin();
  return indexablePaths.map(path => ({ url: new URL(path, origin).href }));
}
```

Only canonical, indexable, 200-status pages. Exclude APIs, 404, anchors, query variants, drafts and preview URLs. Omit priority/changefreq; add lastModified only from genuine content modification dates, not current build time. Validate XML and response content type.

`src/app/robots.ts` (illustrative):

```ts
import type { MetadataRoute } from 'next';
import { canonicalOrigin, indexable } from '@/lib/server/seo';

export default function robots(): MetadataRoute.Robots {
  if (!indexable) return { rules: { userAgent: '*', disallow: '/' } };
  return {
    rules: { userAgent: '*', allow: '/', disallow: '/api/' },
    sitemap: new URL('/sitemap.xml', canonicalOrigin()).href,
  };
}
```

API disallow is crawl guidance, not security or a guaranteed deindexing mechanism. Return `X-Robots-Tag: noindex` on API responses in addition to existing authentication and cache controls. Do not block CSS, JS, fonts or images needed for rendering. Preview: deployment authentication plus `X-Robots-Tag: noindex, nofollow` where supported; verify headers on actual deployment. Never weaken authentication to satisfy a crawler. Production launch checks must confirm accidental noindex/disallow rules are removed from approved pages only.

## 7. Structured data

Propose minimal Schema.org JSON-LD after identity and facts are approved. Use Organization (or Person if the final legal/operating identity warrants it), WebSite and appropriate WebPage/AboutPage/ContactPage entities. Service markup is optional and must reflect actual visible services. No LocalBusiness address, opening hours, reviews, ratings, pricing, credentials, social profiles or service territory unless verified and appropriate. No FAQ rich-result promise; visible FAQ remains useful without markup. No fabricated SearchAction, product or booking schema.

Illustrative Home graph for an approved organization identity:

```ts
const origin = canonicalOrigin().origin;
const graph = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'Organization', '@id': `${origin}/#organization`,
      name: siteName, url: `${origin}/` },
    { '@type': 'WebSite', '@id': `${origin}/#website`,
      name: siteName, url: `${origin}/`, inLanguage: 'en',
      publisher: { '@id': `${origin}/#organization` } },
  ],
};
const jsonLd = JSON.stringify(graph).replace(/</g, '\\u003c');
```

Render in a server component as a script with type `application/ld+json` and sanitized serialized content; coordinate with CSP. Never include visitor data or raw HTML from external inputs. Use stable IDs and consistent entity references. Add approved logo absolute URL only after asset approval. Validate with Schema Markup Validator and, for eligible types, Google Rich Results Test; valid markup does not guarantee rich results. Omit markup in drafts rather than publishing invented facts.

## 8. Social sharing and internal links

Use the approved 1200×630 JPEG/PNG social graphic from document 11, target ≤200 KB, important content ≥64px from edges. Include approved brand, logo and headline; no fake CTA or unverified claims. Unique page title/description with shared image is sufficient. Verify image returns 200, correct MIME, absolute HTTPS URL, actual dimensions and descriptive alt; test social previews and mobile crops. No third-party tracking SDK needed for sharing. Use approved favicon and Apple icon; verify 16px legibility.

All public pages and 404 link directly to `/consultation#consultation-form`; local anchor on consultation page. Header Home/Services/About and CTA, footer Privacy and verified links. Descriptive contextual links between Home, Services and About. Use real anchor links, not JS-only navigation. Test focus/scroll to form and browser back behavior. No orphan pages, broken links, empty href or forced intermediate steps.

## 9. Performance objectives and budgets

Core Web Vitals targets inherited from documents 11–12. Field targets apply at the 75th percentile of real visits, assessed separately for mobile and desktop when sufficient data exists.

| Metric | Target | Interpretation |
|---|---:|---|
| LCP | ≤2.5 s | Main visible content appears promptly |
| INP | ≤200 ms | Responsive interactions |
| CLS | ≤0.1 | Stable layout |
| Initial mobile image transfer | ≤250 KB | Source asset budget |
| Initial font transfer | ≤150 KB | Source asset budget |
| Initial compressed JS transfer | ≤200 KB | Proposed per-route budget, includes framework |
| Initial compressed CSS transfer | ≤50 KB | Proposed per-route budget |
| Initial total transfer | ≤650 KB | Proposed per-route budget, includes all resources |
| Lab TBT | ≤200 ms | Proposed diagnostic; not a substitute for INP |
| Lab TTFB | ≤800 ms | Proposed diagnostic, network dependent |
| Lighthouse mobile performance | ≥90 | Proposed median lab target, not field evidence |

Measure KB as 1,000 bytes of transferred response bodies (compressed where applicable); record protocol overhead separately if tooling includes it. Initial load: fresh browser cache, navigation through load plus five seconds of idle observation, no scrolling or clicks; count any automatic prefetch in that interval. Report each route separately. Test additional scroll/navigation transfer separately. Budgets are not measured results; if framework baseline exceeds proposed JS budget, investigate and document exception with founder approval rather than removing accessibility or security. Never optimize away visible copy or form feedback to meet a score.

## 10. Rendering, caching and network policy

Use static-first App Router pages, Server Components by default, client islands only for necessary menu/form/error interactions. No root client provider, global state library, animation library or third-party widgets without demonstrated need. Keep content in typed modules. Use production builds for measurements, not dev mode. Avoid request-specific headers/cookies in public layouts. Inspect build route output to confirm static rendering; no static export because APIs are required.

| Resource | Cache policy |
|---|---|
| Public HTML and RSC payload | Framework/Vercel static caching; invalidate by approved deployment |
| Hashed framework assets | Framework immutable caching; do not override blindly |
| Unhashed public images/icons | Provider defaults or explicit bounded TTL; version filenames when replaced |
| Optimized images | Framework optimizer cache; verify selected provider limits and freshness |
| Sitemap/robots | Build/deployment-specific; verify after indexability changes |
| Consultation POST and all errors | `Cache-Control: no-store`; no CDN or browser caching |
| Internal retry GET and all errors | `Cache-Control: no-store`; force dynamic Node runtime |

Never cache PII, request payloads, notification results or authenticated operations. Do not introduce service workers or custom caching layers. Do not globally apply immutable cache to HTML or unversioned assets. Inspect actual response headers and CDN behavior; verify fresh metadata after deploy and rollback. Use compression supported by host; avoid redundant compression middleware. Avoid external DNS connections unless approved. Measure prefetch cost on mobile; disable nonessential prefetch only when evidence warrants it, preserving navigation.

## 11. Images, fonts, CSS and interaction

Follow document 11 asset register. Optional hero and portrait must be approved or omitted; text-first mobile hero. Use Next Image for raster assets, correct intrinsic dimensions or reserved aspect ratio, accurate `sizes`, responsive derivatives and WebP/AVIF where supported. Preload only measured LCP image when necessary using selected Next.js API; do not preload every image or lazy-load an actual above-fold LCP image. Below-fold imagery lazy-load. Verify mobile-hidden assets are not unnecessarily downloaded. SVG logos sanitized, no unsafe optimizer setting. No hotlinking or remote wildcard allowlists. Social image separate from page hero.

Inter headings and Work Sans body; licensed Latin WOFF2, only used weights, next/font or approved local files. No Persian font at launch. Use font-display swap or appropriate framework default, fallback metrics to minimize shifts, avoid duplicate font loads. Verify build-time font acquisition and licensing; self-host at runtime. Do not preload unused weights. Preserve approved semantic color tokens, 640/768/1024/1280 breakpoints, 1200px container, 640px form, 20px mobile and 48px desktop gutters where space permits. Tailwind production output only; avoid giant safelists, duplicated CSS and unused icon libraries.

Reserve dimensions for images, icons and dynamic status areas where practical; do not insert banners above existing content unexpectedly. Keep handlers short, avoid synchronous heavy work and large hydration trees. Use local form state; no browser storage of PII. Preserve focus, keyboard behavior, accessible errors, reduced motion and status announcements. Avoid delaying CTA interactivity behind optional assets. No perpetual animation. Check main-thread long tasks and bundle composition before adding dependencies.

## 12. Consultation performance and correctness

Document 13 remains authoritative for validation, idempotency, rate limiting, durable save, notification state and retry behavior. Performance must not weaken those controls. Save request and job atomically before attempting Resend; return saved-delayed when persistence confirmed but acceptance not recorded. Unknown commit outcome retains same idempotency key; never fabricate success or retry with a new key automatically. No unawaited background work. Scheduler recovers jobs under bounded leases.

Proposed diagnostics (not user promises): measure API p50/p95, separate validation/limiter/database/provider timings, cold versus warm functions, and saved versus delayed outcomes. Candidate controlled warm test target p95 ≤3 seconds for successful save/response; candidate immediate notification budget ≤1.5 seconds if provider timeout and platform limits support it. These are new proposals; verify provider guarantees and lease safety before selecting actual timeouts. Do not cancel or abandon a database transaction merely to meet a score. A timed-out provider call may have accepted the email; follow reconciliation rules. Measure end-to-end submission including slow network and failure states. No raw form values, IP, provider payload or secrets in telemetry.

## 13. Analytics and conversion measurement

Analytics is optional and not required for initial launch. Proposed default: no third-party browser analytics until founder approves provider, purpose, privacy impact and consent requirements. Do not assume cookie-free means consent-free. Do not infer legal jurisdiction from location. Review actual cookies, storage, network requests, hosting logs and provider terms before approving Privacy copy. If consent is required, block optional tracking until valid consent; declining must not impair form or navigation. No session replay, advertising pixels, fingerprinting, cross-site profiling or PII in analytics.

Primary metric: count newly created durable consultation rows, not clicks, HTTP retries, email acceptance or thank-you views. Use restricted aggregate query, UTC reporting boundaries and explicit environment filtering through isolated projects. Retention/deletion can change historical counts; disclose that limitation. Example restricted operator query (parameters supplied safely by approved tooling):

```sql
select count(*) as saved_requests
from public.consultation_requests
where created_at >= $1::timestamptz
  and created_at < $2::timestamptz;
```

No public reporting endpoint or dashboard. Do not export individual rows to analytics. Optional event plan if approved:

| Event | Trigger | Allowed properties |
|---|---|---|
| page_view | Approved route viewed | Route enum only |
| consultation_cta_click | Direct CTA activation | Route, placement enum |
| consultation_form_start | First meaningful form interaction | Route only |
| consultation_saved | New durable request, once per logical submission | Aggregate server count preferred |
| consultation_error | Safe classified failure | Error category only |

Never send name, email, business, challenge, website, idempotency key, request ID, full URL/query, raw IP or free text as event properties. Avoid client-side success event as authoritative count; duplicate retry can produce another view. If analytics approved, define event deduplication and consent-aware denominators; conversion rate = saved requests / eligible measured visits, with attribution and consent coverage limitations documented. Without visit measurement report counts only, not conversion rates. Search Console impressions/clicks are not equivalent to visits or leads.

## 14. Search Console and post-launch operations

After domain ownership and launch approval, propose founder-controlled Google Search Console property (DNS verification preferred for domain property), least-privilege access, MFA and documented ownership. Bing Webmaster Tools optional. Submit canonical sitemap, inspect Home and Services plus remaining pages, review indexing and crawl issues. Verification records must not expose secrets beyond provider-required public verification values. No account created by this specification. Do not promise immediate indexing. Do not repeatedly request indexing without a material reason.

Proposed review cadence: weekly during first month, monthly thereafter, subject to owner approval. Review indexed pages, canonical mismatches, crawl errors, search queries, clicks/impressions, field CWV availability, saved-request counts and notification failures through existing restricted operations. No ongoing maintenance commitment is implied. Record date, environment, evidence, owner and action. If low traffic yields no field data, state unavailable; do not substitute lab scores as real-user results.

## 15. Test protocol and release gates

Use Playwright and axe integration from document 12, Lighthouse/DevTools and optional Lighthouse CI (new dependency only after approval). Test production build locally and deployed protected preview. Use isolated Supabase and mocked/test Resend; never real visitor data. Record commit, deployment, browser/tool versions, viewport, network/CPU settings, cache state, region and date.

### 15.1 SEO checks

- [ ] All five approved routes return 200 and unique approved title/description; one clear H1 and lang=en.
- [ ] Canonicals are absolute, correct and self-referencing; no preview hostname or query/fragment.
- [ ] HTTP/alternate hostname/trailing slash redirect correctly; unknown route returns actual 404, not soft 404.
- [ ] Sitemap contains only approved canonical indexable 200 pages; XML parses; no fake lastModified.
- [ ] Robots rules correct for environment; production public resources crawlable; API routes excluded.
- [ ] Preview protected and noindex; production indexing remains disabled until explicit approval.
- [ ] Social image, metadata, favicon and approved structured data validate; no placeholder or unsupported claims.
- [ ] All internal links and direct CTA anchors work; no broken resources.

### 15.2 Performance measurement

Run three cold-cache Lighthouse mobile tests per public route on the same production build and settings; report median and range, not best run. Use a consistent recorded mobile throttling profile and representative device; repeat desktop separately. Measure network bytes in a fresh browser context using DevTools/HAR or equivalent; strip sensitive data before storing artifacts. Test warm navigation separately. Inspect LCP element, render-blocking resources, long tasks, layout shifts, font loads and prefetch. Use interaction traces for menu, FAQ, typing, validation and submission; Lighthouse TBT is only a diagnostic proxy, not measured INP. Field CWV later via available privacy-reviewed sources (e.g. CrUX/Search Console); report 75th percentile and sample availability. Do not add RUM SDK without approval.

- [ ] Source image/font budgets met; proposed additional budgets met or documented exception approved.
- [ ] Lab LCP/CLS and diagnostic targets assessed; field INP explicitly unverified until data available.
- [ ] No avoidable layout shift, oversized mobile images, duplicate fonts or unnecessary client bundles.
- [ ] Test 320, 360, 768, 1024, 1440 CSS px, zoom and reduced motion; no horizontal scrolling at 360px.
- [ ] At default 360×800 viewport, identity, audience, benefit and CTA visible without scrolling; no fixed-height clipping.
- [ ] Keyboard/focus/status and contrast 4.5:1 normal, 3:1 large/essential UI as applicable; manual checks alongside automated tests.
- [ ] At least three representative users complete valid mobile form within two minutes per brief; record actual results.
- [ ] Simulate slow network, save failure, unknown commit, duplicate retry and notification failure; no lost text or false success.
- [ ] API responses no-store; retry route authenticated; no PII in URLs, logs, analytics or caches.
- [ ] npm ci, lint, typecheck, tests, npm run build and deployed smoke tests pass.

### 15.3 Evidence template

| Field | Record |
|---|---|
| Commit / deployment / date | Pending |
| Route / viewport / device | Pending |
| Tool version / throttling / cache | Pending |
| LCP / CLS / TBT / TTFB median and range | Pending |
| JS / CSS / image / font / total transfer | Pending |
| Field LCP / INP / CLS and sample availability | Not available before launch |
| SEO and accessibility findings | Pending |
| Failure-path and conversion checks | Pending |
| Exception / owner / approval / retest | Pending |

Hard launch blockers: unapproved identity/legal copy, exposed preview or secrets, incorrect indexability/canonical configuration, broken CTA, false save success, inaccessible essential interaction, failed production build or unresolved critical security issue. Performance budget exceptions require documented rationale and approval; do not waive original brief requirements. No test has been executed by this document.

## 16. Implementation sequence and handover

1. Confirm final domain/hostname, brand, service claims, biography and Privacy content.
2. Approve metadata register, indexable page set, social image and optional structured data.
3. Implement typed metadata, sitemap, robots, canonical redirects and preview protection.
4. Implement static-first rendering, optimized assets/fonts and cache policies; preserve document 13 contracts.
5. Decide analytics and consent; default to no optional tracking until approved.
6. Run SEO, performance, accessibility and failure-path checks on isolated preview.
7. Record results, resolve blockers and obtain explicit launch approval; set indexability flag and rebuild.
8. Verify production headers, sitemap, robots, metadata, share preview and controlled form smoke test.
9. Verify Search Console ownership and submit sitemap if approved; hand over evidence and operating instructions.

Handover: metadata register, domain/redirect configuration, environment flag documentation, sitemap/robots behavior, asset register, performance evidence, analytics decision and privacy review, account ownership and review cadence. No secrets in repository or handover document. Coordinate with forthcoming testing and deployment documents.

## 17. Founder approval register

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

## 18. Next document

Prepare `15-testing-acceptance.md`: consolidated unit, integration, concurrency, security, accessibility, SEO, performance, browser, mobile usability and deployment acceptance matrix, test data, evidence format, defect severity and release gates. Keep unresolved decisions open and distinguish proposed tests from executed results.
