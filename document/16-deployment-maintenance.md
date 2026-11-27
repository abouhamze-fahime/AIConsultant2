# 16 — Deployment & Maintenance

**Project:** AI Assistant, working name  
**Version:** 1.0 · **Status:** Approved by the founder  
**Decision owner:** Fahime Abouhamze  
**Dependencies:** Original Brand Guide and Website Project Brief, Documents 07–15

## 1. Scope and decision status

This runbook covers release, DNS and HTTPS, environment configuration, secrets, scheduled notification retries, backups, monitoring, maintenance and incident recovery. It follows the approved Next.js App Router, Vercel, Supabase PostgreSQL and Resend architecture. Document 13 governs the database and API contract. Document 14 governs indexing, canonical URLs and performance. Document 15 governs acceptance evidence and launch gates.

A consultation is received when PostgreSQL commits the request and its notification job. Keep consultation intake available during email-only incidents if the database and access controls are healthy. Review saved requests through approved restricted access while notifications recover.

[CONFIRM] identifies a proposed choice or missing owner decision. [BLOCKED] identifies an unresolved production dependency. [OPTIONAL] identifies a step that needs separate approval if adopted. Provider documentation was reviewed on 27 November 2026. The selected plans, accounts, regions and live configuration need verification at implementation.

## 2. Accounts, access and environments

Keep the repository, Vercel project, Supabase organization, Resend account, domain registrar, authoritative DNS and notification mailbox under founder-controlled accounts. Assign named developer, release operator, consultation reviewer and backup contacts. One person may hold multiple roles. Record account ownership, MFA and recovery access in the restricted handover. Give each person only the access their role requires. Protect `main` with the CI checks in Document 15 and restrict production deployments and database migrations to authorized operators.

| Environment | Vercel or local runtime | Supabase | Resend and scheduler |
|---|---|---|---|
| Local | Local server, `SITE_ENV=local` | Local Supabase or dedicated test project | Deterministic mock. Invoke the test worker directly where needed. |
| CI | Production build with test configuration, `SITE_ENV=local` or `preview` | Disposable database | Mock only, with synthetic fixtures |
| Preview | Vercel Preview, `SITE_ENV=preview`, authentication and noindex | Dedicated preview project | Mock or independently scoped test key and controlled mailbox. Exercise retry routes only during controlled tests. |
| Staged production candidate | Vercel Production build with domain assignment held, `SITE_ENV=production`, protected generated URL | Production project after approved migration | Production settings. Read-only build and page checks by default. |
| Live production | Approved canonical HTTPS origin | Dedicated production project | Verified sender, approved recipient and authenticated scheduler |

Verify access protection without authentication on each generated and assigned nonpublic URL, including older deployments. Vercel Standard Protection excludes production domains. Hold public domain assignment during staging and verify what is reachable from outside the team. Use synthetic data in all tests. A restricted environment created to recover real production data inherits production data controls and stays disconnected from preview and CI. [Vercel Deployment Protection](https://vercel.com/docs/deployment-protection)

Before production setup, confirm data regions, provider terms and applicable transfers, supported Node and package versions, function runtime and region, cron cadence, backup/restore eligibility, and expected plan and renewal costs. Record the settings that affect latency and recovery in the release record. [CONFIRM] provider plans, regions, account access and operational ownership.

## 3. Environment configuration and secrets

| Variable | Value and scope |
|---|---|
| `SITE_ENV` | `local`, `preview` or `production`. Configure explicitly for each target. |
| `SITE_URL` | Approved HTTPS origin for production. Use the appropriate trusted origin in local and preview. Derive canonical URLs from the approved value. |
| `SITE_INDEXABLE` | Document 14 proposal. Default false and set true in a new production build only after indexing approval. |
| `SUPABASE_URL` | Server-side endpoint for that environment's project. |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only privileged Supabase credential. Verify the chosen key type and its revocation procedure. |
| `RESEND_API_KEY` | Server-only send credential, scoped to the approved sending domain where supported. Separate real test and production keys. |
| `NOTIFICATION_FROM` | Verified sender for that environment, server-side configuration. |
| `NOTIFICATION_TO` | Restricted configuration for the approved production recipient or the allowlisted test mailbox. |
| `CRON_SECRET` | Unique random bearer value for the scheduler. Use a separate value for any authorized test invocation. |
| `RATE_LIMIT_HASH_SECRET` | Unique server-only HMAC secret for pseudonymous rate-limit keys. Use a distinct value in each environment. |

Set Vercel variables in the matching environment scopes and record variable names, scope, key identifiers and owners without values. Keep values in Vercel's secret configuration and an approved restricted secret store. Use an ignored `.env.local` for local development and names or safe placeholders in `.env.example`. Keep secrets out of `NEXT_PUBLIC_`, source, shared logs, screenshots, build output and CLI arguments. Use separate credentials for database migrations and app runtime. Validate server configuration before production promotion. Static CI builds must be able to run without production secrets. Vercel variable edits require a new deployment to take effect. [Vercel environment variables](https://vercel.com/docs/environment-variables) [Supabase API keys](https://supabase.com/docs/guides/getting-started/api-keys) [Resend API keys](https://resend.com/docs/dashboard/api-keys/introduction)

**Planned rotation.** Issue a replacement where the provider supports overlap, stage a deployment using it, verify the protected candidate, promote and run the relevant smoke checks. Revoke the old key and record which older deployments depend on it. Rotating the Resend API key with the same approved sender, recipient and body preserves the notification envelope. Changing sender, recipient or template may cause Document 13 to route existing jobs to reconciliation. Plan that change with the operator before rollout. Rotating the HMAC secret resets the effective active rate-limit buckets. For a cron rotation, verify the next scheduled invocation and inspect rollback targets for stale secret configuration. [Vercel cron secret rotation](https://vercel.com/docs/schedules/cron-jobs/manage-cron-jobs#rotating-cron_secret)

## 4. Domain, DNS and HTTPS

1. [CONFIRM] the approved domain, canonical hostname (apex or www), registrar, DNS owner and current mail dependencies. Record the existing records and TTLs before touching live DNS.
2. Add the approved hosts to the correct Vercel project. Use the records and ownership verification values shown for that project. Preserve existing email MX, SPF/DKIM/DMARC, verification and unrelated records. Resolve conflicting website records with the DNS owner.
3. Configure a permanent redirect from the alternate hostname to the canonical HTTPS origin. Check HTTP upgrades, paths, safe query preservation and absence of redirect loops. Keep the consultation API on the canonical origin and call it by relative path.
4. Verify DNS and certificate issuance for each hostname, including active A, AAAA and CNAME records where applicable. Confirm successful HTTPS on real browsers and any redirect-only hostname. Check HSTS after validating HTTPS on the intended hosts. Apply subdomain-wide HSTS only with confirmed coverage. [Vercel custom domain setup](https://vercel.com/docs/domains/working-with-domains/add-a-domain)
5. Verify the sending domain separately in Resend. An owned sending subdomain is a candidate [CONFIRM]. Publish the exact records shown for Resend verification, preserve inbound mailbox routing, and verify sending with the approved recipient before launch. [Resend domain verification](https://resend.com/docs/dashboard/domains/introduction)
6. Use the canonical origin in the app, sitemap and social metadata. Check both IPv4 and IPv6 when published, and verify DNS and TLS after promotion. Record the prior DNS records and their change owner for recovery. Resolver caches can keep prior answers until their TTL expires.

## 5. Release procedure

Use the acceptance IDs in Document 15. Record the commit, CI run, preview and production deployment IDs, migration IDs, settings and authorized approvers in the release record. Stop progression if a mandatory gate fails.

| Step | Action | Evidence |
|---|---|---|
| 1. Build | From the release commit, run the pinned runtime and `npm ci`, lint, typecheck, unit and integration tests, production build and Playwright. Review security advisories. | G02 results and commit ID |
| 2. Validate preview | Apply versioned migrations to the isolated preview database. Deploy protected preview from the release commit. Run Document 15 browser, accessibility, security, failure handling, SEO, performance and representative user tests. | G03 and OPS01–05 results, evidence links and resolved blockers |
| 3. Approve launch | Confirm content, privacy, provider setup, boundary tests, rollback compatibility, backup recovery and operator handover. Obtain explicit production release approval and explicit indexing approval where applicable. | G04–G06 readiness and founder approval |
| 4. Prepare production | Confirm the production account, project and canonical domain. Check a recent restorable recovery point and inspect pending migrations. Apply compatible migrations once through the release process in §6. | Target project, backup reference, migration output and schema checks |
| 5. Stage the production build | Build the approved commit with production variables while holding domain assignment. Validate the protected deployment and sanitized build/runtime output. When indexing is approved, build with the approved indexability setting. | Candidate ID, access tests and effective build settings |
| 6. Promote | Promote the staged production deployment. Check that the live domains now point to that deployment, and that only the approved production scheduler is enabled. | Current deployment and scheduler configuration |
| 7. Verify live | Perform the production smoke in §8. If indexing is authorized, verify canonical pages and submit the sitemap according to Document 14. If a gate fails, pause further rollout, follow §11 and record the result. | OPS06, OPS07 and release outcome |

Stage through Vercel by disabling automatic production domain assignment, or use `vercel deploy --prod --skip-domain` after confirming the pinned CLI and project. Production settings are captured by the staged build. Promoting that candidate places it on the public domain. Use a fresh staged production build when build-time indexability changes and keep public routing behind approval. A first launch held from indexing should remain protected until public release is approved. [Vercel staged production deployments](https://vercel.com/docs/deployments/promoting-a-deployment#staging-and-promoting-a-production-deployment) [Vercel deploy CLI](https://vercel.com/docs/cli/deploy)

## 6. Database migrations

1. Commit SQL to `supabase/migrations/` and regenerate typed database contracts when the schema changes. Test from an empty isolated database and from the prior schema with synthetic rows. Keep grants, RLS, transactions, leases and idempotency in integration tests.
2. Use one named operator or one protected deployment job. In an isolated worktree or controlled release job, verify the Supabase account, organization and explicit project reference against the release record. List migration history and review the pending set. Stop on drift, unexpected SQL or a project mismatch.
3. Confirm the database change is compatible with both the current and candidate app. Apply additive changes first. Put destructive or incompatible cleanup in an independently approved later release after rollback dependencies are retired and backup coverage is verified.
4. Apply the reviewed pending files once. Record migration versions and check expected tables, constraints, privileges, RPC signatures and isolation before routing traffic. Keep the previous compatible application available. Use a forward migration to correct applied SQL. Never reset production or seed test fixtures there through a migration.

Illustrative migration commands after account and target verification. Substitute the approved reference interactively and run the mutating push only after reviewing the dry run.

```text
supabase migration list --remote=<APPROVED_PROJECT_REF>
supabase db push --remote=<APPROVED_PROJECT_REF> --dry-run
supabase db push --remote=<APPROVED_PROJECT_REF>
supabase migration list --remote=<APPROVED_PROJECT_REF>
```

Use the project-pinned CLI and confirm the command flags at implementation. App deployment and database migration are distinct operations with distinct recovery paths. [Supabase migration workflow](https://supabase.com/docs/guides/deployment/database-migrations) [Supabase CLI reference](https://supabase.com/docs/reference/cli/supabase-db-push)

## 7. Notification scheduler and operator workflow

Use the authenticated GET route `/api/internal/notifications/retry` from Document 13. Verify the deployment forwards the bearer secret to the correct route with no redirect. A candidate schedule is every five minutes [CONFIRM]. Select a Vercel plan that can run the cadence or approve an authenticated scheduling alternative if the chosen plan cannot support it. Vercel documents that cron invocations can be missed, duplicated or overlap, and a failed invocation is not retried by Vercel. PostgreSQL owns the due times, leases and safe replay limits. Configure the smallest batch that meets approved throughput and fits the execution budget. [Vercel cron behavior and plan limits](https://vercel.com/docs/schedules/cron-jobs/manage-cron-jobs)

For the scheduler release check, verify an unauthorized GET cannot access the database, HEAD cannot dispatch and an authenticated run reports aggregate counts. Confirm a scheduled run is received under the active production deployment, and prove recovery of a pending job and an expired lease in isolation. In production, use the normal scheduled invocation and approved synthetic checks. Keep test failure injection outside production.

| Database state | Operator action |
|---|---|
| `pending` or `retry_wait` | Check whether the job is due and whether successive runs are processing due jobs. Inspect scheduler status, function timeouts and provider errors when the due backlog ages. |
| `processing` | Respect active leases. Confirm expired leases are processed by the normal recovery job. |
| `accepted` | Provider acceptance is recorded. Validate receipt separately in the approved mailbox for the smoke test. Investigate mailbox routing or provider delivery evidence for reports of missing mail. |
| `failed_permanent` or `exhausted` | Review the saved consultation through restricted access. Check approved sender, recipient and provider status, and follow up via the approved business process. |
| `needs_reconciliation` | Correlate the job with restricted Resend records using stored references and timestamps. Record the evidence if acceptance can be verified. If it remains uncertain, leave automated dispatch stopped and review the saved consultation directly. |

Record the incident or review identifier, actor, timestamp, affected states and outcome in restricted evidence. Keep personal data out of general incident tickets. Approve the reviewer, backup reviewer, access method and cadence before launch.

## 8. Production smoke and launch evidence

- Check DNS and HTTPS, canonical and alternate hosts, real 404 status, assets, privacy page and direct consultation navigation on mobile and desktop.
- Check indexability against approval. Verify effective headers and rendered metadata, robots rules, sitemap, image and redirects on the public origin. Verify candidate and preview URLs remain protected. Check approved performance and accessibility evidence from the released revision.
- Submit one approved synthetic request on the canonical domain. Verify one durable request, one job, recorded provider acceptance, receipt in the approved mailbox and a successful same-key replay without a second job. Handle the fixture through the approved cleanup process.
- Confirm the scheduler's active deployment, scheduled invocation, secure response, and review access. Check logs contain only sanitized diagnostics and aggregate values.
- Record deployment ID, normalized host, test date, results, owner and defects. Route any operational failure to §11 and rerun affected smoke checks after recovery.

## 9. Backups, retention and recovery rehearsal

Agree the recovery point objective (maximum tolerable loss of recent changes) and recovery time objective (time to restore service) [CONFIRM]. Select and verify the Supabase recovery mode that can meet those objectives and the approved retention policy. Verify the actual oldest and newest recovery points, restore method, permissions, region, estimated restore time and plan costs. Supabase documents plan-dependent daily backups and point-in-time recovery. Database backups cover database data and metadata and exclude Storage API file contents. This launch stores consultation records and jobs in PostgreSQL. [Supabase database backups](https://supabase.com/docs/guides/platform/backups)

Use provider-managed recovery or an approved encrypted logical backup process. Keep backup access restricted, document who can restore, and record the project, recovery point, backup location or identifier, integrity check and expiry. Keep exports out of Git and preview. Backup retention, mailbox retention and deletion behavior need privacy approval. Cover consultation rows and jobs, limiter buckets, provider activity records, logs, backups, support artifacts and business mail. Apply approved deletion requests through the restricted operator process, including any required reapplication after restoration.

Before launch and after changes to recovery tooling, rehearse a restore using synthetic data in an isolated recovery environment. Verify expected request and job counts, schema and migration history, grants and RLS, RPC availability, replay on a restored key, and disabled outbound notifications during verification. Record the newest verified row or timestamp, elapsed time from detection to verified readiness, any missing configuration and the resulting gap against approved objectives. A restored project can require new API keys and manual reconfiguration. Check for external integrations that could activate during a provider clone before choosing the restore method. [Supabase restore to a new project](https://supabase.com/docs/guides/platform/clone-project)

## 10. Monitoring and maintenance

Prefer restricted Vercel and Supabase monitoring and the Resend dashboard. [OPTIONAL] alerting or uptime service if approved and free of consultation payloads. Use an alert destination independent of the notification sender. Keep public analytics subject to Document 14. Use sanitized counts, safe categories and correlation IDs for monitoring.

| Signal | What to watch | Response |
|---|---|---|
| Site health | Canonical pages, HTTPS, 404 behavior and success of key routes | Verify current deployment, domain and platform status. |
| Consultation intake | Non-validation 5xx, save uncertainty, measured latency, changes in saved-request counts | Check database connectivity, migrations, limiter and app deployment. Compare errors with durable records through restricted access. |
| Notification jobs | Failed, exhausted or uncertain states, age of oldest due job, expired leases, acceptance and scheduled-run history | Investigate terminal jobs and sustained due backlog. Escalate a missing or failed schedule independently of Resend. |
| Data protection | Backup age, unexpected role or secret activity, log redaction, retention and deletion execution | Verify qualified recovery point and contain access issues using §11. |
| Domain and search | DNS and certificate health, domain renewal, sender verification, indexability and production traffic changes | Check provider status, expiry, robots, sitemap and canonical metadata. |

[CONFIRM] Alert thresholds and response coverage. A proposed starting cadence is daily review of saved inquiries and terminal notification jobs, a scheduler backlog check when a due job remains after two expected invocations, weekly site and indexing review in the first month, then monthly maintenance. Review dependency advisories and backup health on that maintenance cycle and after relevant provider changes. Handle urgent advisories as they arise. Rehearse recovery after plan, schema or credential changes that affect it, and set a recurring cadence before launch. This cadence is an internal operations proposal and carries no public response-time commitment.

This read-only example gives an authorized operator a queue-age check without exposing applicant fields. Run it through the approved restricted database access.

```sql
select
  count(*) as due_jobs,
  now() - min(next_attempt_at) as oldest_due_age
from public.notification_jobs
where state in ('pending', 'retry_wait')
  and next_attempt_at <= now();
```

Maintenance records include owner, date, issue, change, approval and retest evidence. Dependency upgrades, plan changes and provider changes go through preview before production. Verify usage, limits, billing, access, domain renewals and recovery ownership as part of the agreed operating review.

## 11. Incident and rollback procedures

1. Record detection time, current commit and deployment, known scope, affected provider and on-call owner. Capture sanitized evidence and preserve the source database. Pause any release in progress.
2. Choose containment based on the affected boundary. For a scheduler or email incident, pause scheduled dispatch where necessary and use manual review of saved requests. Pausing the schedule leaves the inline first attempt active. If all outbound sends must stop, disable the affected send credential or use a preapproved dispatch control and verify both paths. For compromised data access, disable intake if needed using the approved platform or app control and verify that the system cannot claim a save it has not confirmed.
3. Recover with the matching procedure below. Verify database identity and stop unrelated changes while repairing the incident. Resume intake and dispatch only after the affected boundary passes targeted smoke checks.

| Incident | Recovery |
|---|---|
| Application regression | Identify the last compatible production revision. Verify it works against the current schema and approved configuration. Use eligible Vercel rollback if its captured settings and credentials are still safe. If credentials, sender, scheduler or indexing settings changed, rebuild the known-good revision with approved current settings and stage it for promotion. Verify live domain, routes, intake, scheduler and indexability after cutover. |
| Migration regression | Pause the release. Keep saved data, compare deployed schema and migration history with the approved files, and prefer a tested forward repair. App rollback is safe only when the current schema supports the older app. A destructive schema change or live data restore requires owner authorization and the verified recovery procedure below. |
| Email or scheduler outage | Check cron authorization, active deployment, backlog, provider status, verified sender and recipient. Keep requests available for restricted manual review. After repair, resume bounded processing inside Document 13's retry rules and reconcile jobs that have exceeded the safe provider window. |
| Credential exposure | Contain affected routes and integrations, revoke the affected credential promptly, and rotate related credentials when exposure overlaps. Deploy with replacement values, restrict stale deployment URLs and verify old credentials cannot be used. Review provider activity under restricted access and follow the approved privacy and incident reporting process. |
| DNS or TLS failure | Verify authoritative answers, Vercel domain assignment, configured certificate and resolver propagation. Revert only the affected records to the documented prior values when restoring the previous endpoint. Check inbox DNS and rerun domain and site smoke. |

Vercel rollback can restore the old deployment's environment and cron definitions, while the database stays at its current schema. Keep an approved compatible recovery revision and the build instructions available alongside the release record. [Vercel Instant Rollback](https://vercel.com/docs/instant-rollback) [Vercel cron during rollback](https://vercel.com/docs/schedules/cron-jobs/manage-cron-jobs#rollbacks-and-promotions-with-cron-jobs)

### Data loss or corruption

1. Stop affected writes and outbound dispatch before a recovery cutover. Confirm the incident window and select a verified recovery point before the corruption began. Preserve recoverable later records, migration history and notification evidence through restricted access.
2. With owner approval, restore into an isolated production-controlled recovery project where supported. Before restoring, verify that provider settings and copied integrations cannot send real notifications or make unintended external calls. For a supported in-place restore, record downtime, scope, last recoverable writes and separate authorization.
3. Validate the schema, role grants, RLS, RPCs, request/job counts, backups and environment configuration before binding the application to the recovered database. Compare post-recovery-point records to the preserved source and reconcile missing submissions, job states and previously approved deletions. Preserve original request and notification identifiers where verified. A restored queue can reflect an earlier send state. Reconcile uncertain jobs against provider evidence before any automatic dispatch resumes.
4. Stage the compatible app against the approved recovered target, verify isolated access and no sends, then cut over with the owner. Verify intake and scheduler separately. Track unresolved data loss or email ambiguity in restricted incident evidence. Apply the approved retention policy to recovery copies when the incident closes.

## 12. Handover and review

- Provide founder-controlled access to repository, deployment, database, sending provider, DNS and mailbox. Include owner, delegated role, recovery details by reference and verified access.
- Record the released commit, deployment ID, domain and DNS map, environment variable names, migration versions, RLS/RPC summary, scheduler settings and rollback candidate or rebuild procedure.
- Hand over the backup and restore drill result, approved data retention and deletion procedure, review cadence, incident escalation and restricted request-review instructions.
- Retain sanitized CI and acceptance evidence from Document 15, production smoke outcomes, content and asset approvals, and any authorized exceptions.

| Decision | Status |
|---|---|
| Final brand, domain, logo, services, biography and required public copy | [BLOCKED] Confirm identity, evidence and publication approvals |
| Privacy identity, jurisdiction, provider terms and regions, retention and deletion | [BLOCKED] Confirm policy and actual processing before collecting consultation data |
| Provider ownership, plans and cost, recovery mode, RPO/RTO and cadence | [CONFIRM] Record settings and complete rehearsal before launch |
| Notification sender, recipient, payload, reviewer and escalation | [BLOCKED] Confirm and verify real-provider smoke |
| Scheduler cadence, timeout, batch size, alert thresholds and owner | [CONFIRM] Verify on the chosen plan |
| Indexing and optional search or analytics tools | [CONFIRM] Obtain launch and indexing approvals. Optional tools require separate approval. |

| Documentation | Status |
|---|---|
| 07–09 and 12 | Approved directions recorded in the handover |
| 10–11 | Content direction and asset specifications approved. Publication decisions remain open. |
| 13 | Approved specification baseline |
| 14–15 | Approved by the founder. Publication, provider and launch decisions remain tracked in the respective specifications. |
| 16 | Approved by the founder |
| `AGENTS.md` | Approved by the founder |

Approval of this runbook establishes the release and recovery procedure. Implementation, successful rehearsals and explicit founder launch approval are separate milestones.
