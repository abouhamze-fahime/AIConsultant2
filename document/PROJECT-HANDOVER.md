# Project handover summary

## Status
All 13 source documents approved as planning specifications. No implementation, provider setup, actual asset delivery, test success or production readiness established. Original draft labels retained for provenance. No code repository is included. Inspect any existing repository before scaffolding.

## Goal and scope
English LTR, light, mobile-first AI consultancy for founders/managers of businesses with 5–50 employees. Primary conversion: durably saved request for a free no-obligation initial consultation, not booking or email delivery. Pages: Home, Services, About, Consultation, Privacy and custom 404. CTA directly to consultation form. No accounts, admin, payments, pricing pages, blog, CRM, chatbot, calendar, dark mode or localization.

## Design and architecture
Navy #102B55, blue #1769D2, cyan #27B9F5, pale #F4F7FC, source purple #713CEB; use semantic accessible tokens from 08. Inter and Work Sans. Mobile hero text first; 360×800 comprehension and no horizontal overflow. Next.js App Router, strict TypeScript, Tailwind, npm, Supabase, Resend, Vercel; exact versions and plans unverified. Static-first pages, server-only privileged operations, isolated environments. Follow AGENTS.md and detailed sources.

## Critical backend invariants
Validate on server, rate-limit, atomically save request and notification job before sending. Same logical submission uses same idempotency key. Distinguish confirmed save, saved with delayed notification, definite failure and unknown outcome. Bounded retries, leases, provider idempotency and manual reconciliation. No public DB access or exposed secrets. SQL/RPC and validation/contract gaps from 15 must be completed and tested; do not mistake document 13 for executable migrations.

## Acceptance and launch
Follow 15 gates G01–G06; tests not run. Three representative users each submit valid mobile form in under two minutes. Accessibility WCAG 2.2 AA baseline; LCP ≤2.5s, INP ≤200ms, CLS ≤0.1 targets; measure rather than claim. Protected preview, approved content/privacy, verified plans, backup restore and operator readiness required. No production action or spending without explicit authorization.

## Next milestone
Read every source; inspect repository and report existing state; create requirement traceability and decision log; verify stable compatible toolchain and propose pinned versions. Present first implementation plan for founder approval. Then scaffold locally, build design system and pages, finalize backend contracts and executable SQL, test, review preview, and launch only when authorized. See AGENTS.md §16.

## Open items
See UNRESOLVED-DECISIONS.md. Identity mismatch AI Assistant vs Equip with AI, final domain, services, verified biography/assets, privacy, notification recipient/sender, operator, provider plans and recovery are not resolved. Prior $45–65/month provider estimate is not a current quote or purchase authorization.
