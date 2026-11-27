# 13 — Database & API Specification

**Project:** AI Assistant — AI consulting website  
**Version:** 1.1  
**Status:** Approved specification baseline  
**Decision owner:** Fahime Abouhamze  
**Depends on:** Original Brand Guide and Website Project Brief; `07-website-plan.md` through `12-technical-architecture.md`

This specification defines the implementation contract. Run the migration and integration tests in an isolated Supabase environment before applying it to shared infrastructure.

[CONFIRM] marks a proposed value or a decision for the founder. [BLOCKED] marks a dependency that must be resolved before production collection. [OPTIONAL] marks a feature that may be omitted.

## 1. Purpose, authority and scope

This document turns the approved modular Next.js App Router architecture into concrete database structures, SQL migrations, access policies, validation rules, HTTP contracts and notification processing.

The source requirements that govern this design are:

- The primary conversion is a successfully **saved consultation request**, not an appointment booking or an email delivery.
- Required form fields: name, work email (personal email domains are allowed), business name, team size, and main challenge. Website is optional.
- Proposed team-size choices are `1–4`, `5–10`, `11–25`, `26–50`, and `51+`; these remain subject to founder confirmation. Visitors outside the target audience must not be automatically rejected.
- Do not add marketing opt-in.
- Validate on the server; protect against abuse; persist in Supabase before attempting a Resend notification.
- Retain notification status and failed jobs for bounded retries and operator visibility.
- Repeated submission of the same logical request must not create unintended duplicates.
- Keep entered values after recoverable failures; do not claim success when persistence is unconfirmed.
- No public accounts, admin panel, CRM, calendar booking or automatic email to the visitor are in launch scope.
- Keep secrets server-side and restrict access to consultation records.

The approved technical architecture specifies a modular Next.js application, Supabase PostgreSQL, Resend, Vercel, Zod, server-only privileged operations, a database-backed rate limiter, and a restricted scheduled retry endpoint. The original Brand Guide, Website Project Brief, and documents 07–12 agree on the page scope, required consultation fields, durable-save conversion and notification recovery. The source brief uses an additional working brand variant, “Equip yourself with AI Assistant,” alongside “AI Assistant” and the “Equip with AI” wordmark elsewhere. Use AI Assistant as the internal working name and leave published identity open. The handover records the approvals for 07–12 even where their file headers still say draft.

### 1.1 Explicitly unresolved

Do not silently decide any of the following:

- [BLOCKED] Final brand name, domain, legal business identity and privacy jurisdiction.
- [CONFIRM] Exact field limits and final team-size options.
- [BLOCKED] Data retention periods and deletion process.
- [BLOCKED] Notification recipient, verified sender domain, operational owner and escalation contact.
- [CONFIRM] Notification content. The proposed baseline is a request reference and restricted review instructions.
- [CONFIRM] Rate-limit thresholds and retention period for pseudonymous identifiers.
- [CONFIRM] Retry count, intervals, cron cadence and hosting plan. Verify provider limits against the selected configuration.
- [BLOCKED] Database region, provider terms, data-transfer requirements and applicable legal basis.
- [OPTIONAL] An additional human-verification challenge, subject to observed need and approval.

Use proposed values in local tests. Obtain founder and applicable privacy approvals before production collection.

## 2. System overview and trust boundaries

```mermaid
flowchart TD
  B[Browser: consultation form] -->|POST JSON + Idempotency-Key| A[Next.js API route]
  A --> V[Zod validation and request limits]
  V --> L[Distributed abuse/rate-limit check]
  L --> S[Consultation service]
  S -->|single database transaction| DB[(Supabase PostgreSQL)]
  DB --> R[Saved request + pending notification job]
  S -->|after commit only| D[Notification dispatcher]
  D --> E[Resend]
  E --> D
  D -->|record result| DB
  C[Authenticated scheduler] --> W[Retry API route]
  W --> Q[Atomic job claim / lease]
  Q --> D
  O[Restricted operator] -->|Supabase dashboard / approved secure access| DB
```

Trust boundaries:

1. The browser is untrusted. Client-side validation is for usability only.
2. Next.js route handlers validate all inputs, enforce request limits and orchestrate the workflow.
3. Supabase is the source of truth for saved requests and notification-job state.
4. Resend is a downstream provider. Its failure must not undo or invalidate a saved request.
5. The scheduler is machine-only and authenticated. It is not a public feature.
6. Operational review is performed through restricted provider access; there is no public admin UI.

Do not create a browser Supabase client for consultation writes or reads. Do not expose the Supabase service-role credential to client code. Service-role access bypasses RLS, so server code and RPC grants must still be narrowly controlled.

## 3. Data model

### 3.1 Tables

| Table | Purpose | Contains personal data? |
|---|---|---|
| `public.consultation_requests` | Durable form submissions and idempotency record | Yes |
| `public.notification_jobs` | One notification workflow per request | Indirectly, via request reference |
| `public.rate_limit_buckets` | Short-lived counters keyed by a server-side HMAC | No raw IP; pseudonymous identifier |
| Supabase migration history | Schema version tracking | No form data |

Keep business-review status separate from email-delivery status. No CRM pipeline or admin workflow is introduced.

### 3.2 `consultation_requests`

| Column | Type | Null? | Purpose |
|---|---|---:|---|
| `id` | `uuid` | No | Primary key; server-generated |
| `created_at` | `timestamptz` | No | UTC insertion time |
| `name` | `text` | No | Visitor name |
| `email` | `text` | No | Normalized email address |
| `business_name` | `text` | No | Business name |
| `team_size` | `text` | No | One of the approved option codes |
| `main_challenge` | `text` | No | Visitor's short description |
| `website` | `text` | Yes | Optional validated HTTP(S) URL |
| `idempotency_key` | `uuid` | No | Unique logical submission key |
| `payload_fingerprint` | `bytea` | No | SHA-256 digest of canonical normalized payload |

Do not store raw IP address, browser fingerprint, marketing consent, unrelated analytics identifiers or unnecessary metadata in this table. `payload_fingerprint` is for comparing retries, not authentication.

### 3.3 `notification_jobs`

One row is created in the same transaction as each new consultation request.

| Column | Type | Null? | Purpose |
|---|---|---:|---|
| `id` | `uuid` | No | Primary key |
| `request_id` | `uuid` | No | Unique FK to consultation request |
| `state` | `text` | No | Notification state |
| `attempt_count` | `integer` | No | Number of leases claimed for dispatch |
| `max_attempts` | `integer` | No | Bounded automatic attempt ceiling |
| `next_attempt_at` | `timestamptz` | Yes | Earliest eligible dispatch for pending and waiting jobs |
| `lease_token` | `uuid` | Yes | Token identifying current worker claim |
| `lease_expires_at` | `timestamptz` | Yes | Recovers a worker that crashed |
| `provider_message_id` | `text` | Yes | Resend message identifier, if accepted |
| `provider_idempotency_key` | `text` | No | Stable key for all retries of this notification |
| `provider_payload_fingerprint` | `bytea` | Yes | SHA-256 of the stable outgoing envelope, recorded before the first send |
| `first_send_started_at` | `timestamptz` | Yes | Conservative anchor for the provider idempotency window |
| `lease_send_started_at` | `timestamptz` | Yes | Current lease has reached the point where the provider may be called |
| `has_uncertain_send` | `boolean` | No | A previous attempt may have been accepted without recorded confirmation |
| `last_error_category` | `text` | Yes | Sanitized category, never raw provider payload |
| `last_attempt_at` | `timestamptz` | Yes | Last dispatch start |
| `accepted_at` | `timestamptz` | Yes | Provider accepted the send request |
| `created_at` | `timestamptz` | No | UTC insertion time |
| `updated_at` | `timestamptz` | No | UTC update time |

`accepted` means the provider accepted the send request; it does **not** prove inbox delivery or that a person read the message. Delivery/bounce webhooks are outside initial scope unless separately approved.

### 3.4 `rate_limit_buckets`

| Column | Type | Null? | Purpose |
|---|---|---:|---|
| `bucket_key` | `bytea` | No | HMAC digest of scope and pseudonymous client identifier |
| `window_start` | `timestamptz` | No | Start of fixed time window |
| `count` | `integer` | No | Number of requests in window |
| `expires_at` | `timestamptz` | No | Cleanup eligibility |

The raw IP must not be stored. Derive a stable, keyed HMAC on the server from a trusted platform-provided client IP signal and scope. Verify the actual Vercel proxy/header semantics before trusting any header; never trust arbitrary client-supplied `X-Forwarded-For`. Retain buckets only for the approved short period.

### 3.5 Relationships and indexes

- `consultation_requests.id` → `notification_jobs.request_id`, one-to-one.
- Unique constraint on `consultation_requests.idempotency_key`.
- Unique constraint on `notification_jobs.request_id`.
- Partial index on `notification_jobs(next_attempt_at, created_at)` for due-job selection.
- Index `notification_jobs(lease_expires_at)` for expired lease recovery.
- Index `consultation_requests(created_at)` for restricted operational review.
- Primary key on `rate_limit_buckets(bucket_key, window_start)`.

Do not add full-text search, public listing, customer accounts or a business status pipeline.

## 4. SQL migration

At implementation, create `supabase/migrations/20261127000100_consultation_workflow.sql` with the schema below and the submission RPC in §5.2. Place the RPC and its grants before the final `commit`. Test the complete migration against the selected Supabase PostgreSQL version.

```sql
begin;

create table public.consultation_requests (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null,
  email text not null,
  business_name text not null,
  team_size text not null,
  main_challenge text not null,
  website text,
  idempotency_key uuid not null unique,
  payload_fingerprint bytea not null,
  constraint consultation_name_length check (char_length(name) between 1 and 120),
  constraint consultation_email_length check (char_length(email) between 3 and 254),
  constraint consultation_business_length check (char_length(business_name) between 1 and 160),
  constraint consultation_team_size_check check (
    team_size in ('1-4', '5-10', '11-25', '26-50', '51-plus')
  ),
  constraint consultation_challenge_length check (
    char_length(main_challenge) between 10 and 3000
  ),
  constraint consultation_website_length check (
    website is null or char_length(website) between 1 and 2048
  ),
  constraint consultation_fingerprint_length check (
    octet_length(payload_fingerprint) = 32
  )
);

create table public.notification_jobs (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null unique
    references public.consultation_requests(id) on delete cascade,
  state text not null default 'pending',
  attempt_count integer not null default 0,
  max_attempts integer not null default 4,
  next_attempt_at timestamptz default now(),
  lease_token uuid,
  lease_expires_at timestamptz,
  provider_message_id text,
  provider_idempotency_key text not null unique,
  provider_payload_fingerprint bytea,
  first_send_started_at timestamptz,
  lease_send_started_at timestamptz,
  has_uncertain_send boolean not null default false,
  last_error_category text,
  last_attempt_at timestamptz,
  accepted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint notification_state_check check (
    state in ('pending', 'processing', 'retry_wait', 'accepted',
              'failed_permanent', 'exhausted', 'needs_reconciliation')
  ),
  constraint notification_attempts_check check (
    max_attempts between 1 and 10 and attempt_count between 0 and max_attempts
  ),
  constraint notification_schedule_check check (
    (state in ('pending', 'retry_wait')) = (next_attempt_at is not null)
  ),
  constraint notification_lease_check check (
    (state = 'processing' and lease_token is not null and lease_expires_at is not null)
    or (state <> 'processing' and lease_token is null and lease_expires_at is null
        and lease_send_started_at is null)
  ),
  constraint notification_send_marker_check check (
    (first_send_started_at is null) = (provider_payload_fingerprint is null)
    and (provider_payload_fingerprint is null or octet_length(provider_payload_fingerprint) = 32)
    and (lease_send_started_at is null or first_send_started_at is not null)
    and (not has_uncertain_send or first_send_started_at is not null)
  ),
  constraint notification_accepted_timestamp_check check (
    (state = 'accepted' and accepted_at is not null and provider_message_id is not null)
    or (state <> 'accepted' and accepted_at is null and provider_message_id is null)
  )
);

create index notification_jobs_due_idx
  on public.notification_jobs (next_attempt_at, created_at)
  where state in ('pending', 'retry_wait');

create index notification_jobs_expired_lease_idx
  on public.notification_jobs (lease_expires_at)
  where state = 'processing';

create index consultation_requests_created_idx
  on public.consultation_requests (created_at desc);

create table public.rate_limit_buckets (
  bucket_key bytea not null,
  window_start timestamptz not null,
  count integer not null default 0,
  expires_at timestamptz not null,
  primary key (bucket_key, window_start),
  constraint rate_limit_count_check check (count >= 0),
  constraint rate_limit_key_length check (octet_length(bucket_key) = 32),
  constraint rate_limit_expiry_check check (expires_at > window_start)
);

create index rate_limit_buckets_expiry_idx
  on public.rate_limit_buckets (expires_at);

create function public.set_notification_job_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger notification_jobs_set_updated_at
before update on public.notification_jobs
for each row execute function public.set_notification_job_updated_at();

alter table public.consultation_requests enable row level security;
alter table public.notification_jobs enable row level security;
alter table public.rate_limit_buckets enable row level security;

revoke all on table public.consultation_requests, public.notification_jobs,
  public.rate_limit_buckets from public, anon, authenticated, service_role;
revoke all on function public.set_notification_job_updated_at()
  from public, anon, authenticated, service_role;

-- No browser policies. These privileges support SECURITY INVOKER RPCs.
grant select, insert on table public.consultation_requests to service_role;
grant select, insert, update on table public.notification_jobs to service_role;
grant select, insert, update, delete on table public.rate_limit_buckets to service_role;

-- Insert the SQL and RPC grants from section 5.2 here.
commit;
```

**Important migration notes**

- The field lengths and team-size enum-like values above are **PROPOSED**, because the source brief does not set exact lengths or finalize the bands. Confirm them before treating this migration as final.
- The example uses PostgreSQL's built-in `gen_random_uuid()` and computes fingerprints in server code, so it requires no extension.
- The proposal uses `SECURITY INVOKER` with explicit table grants. A service-role credential bypasses RLS and can call the Data API directly for the granted operations. Restrict it to server-only repository modules and verify real grants in the target project. [Supabase API security and grants](https://supabase.com/docs/guides/api/securing-your-api)
- The trigger function is schema-qualified and has an empty `search_path`; test function execution and permissions in Supabase.
- Add `COMMENT ON` statements and generated TypeScript database types after the schema is approved.
- Never edit an already-applied migration in a shared environment. Add a new forward migration.

## 5. Atomic database operations

The consultation record and its pending notification job must be inserted atomically. A crash must not leave a saved request without a recoverable notification job.

### 5.1 Submission transaction

Implement a narrowly scoped PostgreSQL function (or equivalent server-only transaction mechanism) with this logical behavior:

1. Accept normalized fields, idempotency UUID and SHA-256 payload fingerprint from the server.
2. Attempt to insert the consultation row.
3. If the key is new, insert exactly one `pending` notification job in the same transaction.
4. If the key already exists:
   - Same fingerprint: return the existing request ID and current notification state; do not create another request or job.
   - Different fingerprint: return an idempotency conflict; do not overwrite the original request.
5. Commit both rows together.

Compute SHA-256 in server code over the UTF-8 bytes of `JSON.stringify(["consultation-v1", name, email, businessName, teamSize, mainChallenge, website])`, using the normalized values from §8. Encode the result for the RPC as a PostgreSQL `bytea` hex value, prefixed with a single backslash followed by `x`. Keep canonicalization compatible across deployments for retained keys, and test replay using a fixture from the previous release.

The RPC must be executable only by the intended server role. Revoke execution from `PUBLIC`, `anon` and `authenticated`; grant only to the selected server role. Use a fixed `search_path`, fully qualify objects, validate function arguments and review `SECURITY DEFINER` carefully. If a `SECURITY DEFINER` function is used, its owner must be a controlled database role and it must not expose arbitrary table access.

### 5.2 Submission RPC

Use a volatile PL/pgSQL function at PostgreSQL's default Read Committed isolation. The insert and conflict lookup are separate SQL statements so the lookup can see a concurrent winner's commit. The RPC executes as one transaction. [PostgreSQL transaction isolation](https://www.postgresql.org/docs/17/transaction-iso.html)

```sql
create function public.save_consultation_request(
  p_name text,
  p_email text,
  p_business_name text,
  p_team_size text,
  p_main_challenge text,
  p_website text,
  p_idempotency_key uuid,
  p_payload_fingerprint bytea
)
returns table (outcome text, request_id uuid, notification_state text)
language plpgsql
volatile
security invoker
set search_path = ''
as $$
declare
  v_request_id uuid;
  v_fingerprint bytea;
  v_state text;
begin
  insert into public.consultation_requests (
    name, email, business_name, team_size, main_challenge, website,
    idempotency_key, payload_fingerprint
  )
  values (
    p_name, p_email, p_business_name, p_team_size, p_main_challenge, p_website,
    p_idempotency_key, p_payload_fingerprint
  )
  on conflict (idempotency_key) do nothing
  returning id into v_request_id;

  if found then
    insert into public.notification_jobs as job (request_id, provider_idempotency_key)
    values (v_request_id, 'consultation/' || v_request_id::text)
    returning job.state into v_state;
    return query select 'created'::text, v_request_id, v_state;
    return;
  end if;

  select req.id, req.payload_fingerprint, job.state
    into v_request_id, v_fingerprint, v_state
    from public.consultation_requests as req
    join public.notification_jobs as job on job.request_id = req.id
    where req.idempotency_key = p_idempotency_key;

  if not found then
    raise exception 'Consultation replay state unavailable';
  end if;
  if v_fingerprint is distinct from p_payload_fingerprint then
    return query select 'idempotency_conflict'::text, null::uuid, null::text;
    return;
  end if;
  return query select 'duplicate_same_payload'::text, v_request_id, v_state;
end;
$$;

revoke all on function public.save_consultation_request(
  text, text, text, text, text, text, uuid, bytea
) from public, anon, authenticated, service_role;
grant execute on function public.save_consultation_request(
  text, text, text, text, text, text, uuid, bytea
) to service_role;
```

Treat an unavailable replay state as unconfirmed persistence and retain the original key. The repository calls the RPC rather than issuing separate HTTP writes for the request and job.

### 5.3 Worker and limiter migration contracts

Add a second migration for the following server-only operations. Use `SECURITY INVOKER`, an empty `search_path`, fully qualified relation names, explicit grants to `service_role`, and revocations from `PUBLIC`, `anon` and `authenticated` in the same transaction as creation. [Supabase database functions and execution privileges](https://supabase.com/docs/guides/database/functions#function-privileges)

| Operation | Inputs | Atomic behavior and result |
|---|---|---|
| Claim due jobs | Optional request UUID for the immediate path, bounded batch limit | Lock eligible jobs, set lease and attempt fields per §6.3, return only job metadata and approved notification fields |
| Mark send started | Job UUID, lease token, provider payload fingerprint | Verify an active lease, payload match and retry window. Set the first-send and current-lease markers before returning permission to call Resend exactly once for that lease |
| Record attempt outcome | Job UUID, lease token, outcome, sanitized category and required acceptance or retry data | Update only an active matching lease, clear lease fields, and return whether the transition was recorded |
| Recover expired leases | Bounded batch limit | Lock expired processing rows, derive uncertainty from the current marker and prior attempts, clear lease fields and apply the §6 recovery rules |
| Consume rate limits | Per-client HMAC when available | Calculate bucket windows and update configured counters atomically. Return decision and reset delay per §7 |
| Prune expired buckets | Bounded batch limit | Delete only expired buckets using the expiry index and return an aggregate count |

## 6. Notification state machine

### 6.1 States

| State | Meaning | Eligible next states |
|---|---|---|
| `pending` | Job created; no attempt claimed yet | `processing` |
| `processing` | A worker owns a time-limited lease | `accepted`, `retry_wait`, `failed_permanent`, `exhausted`, `needs_reconciliation` |
| `retry_wait` | A transient failure occurred; waiting for `next_attempt_at` | `processing` |
| `accepted` | Resend accepted the send request | Terminal for automatic dispatch |
| `failed_permanent` | Provider rejected the request permanently, e.g. invalid sender/recipient configuration | Terminal; operator action required |
| `exhausted` | Automatic retry ceiling reached | Terminal for automatic dispatch; operator review |
| `needs_reconciliation` | Outcome is ambiguous and automatic resend could duplicate an email | Terminal until operator resolves |

`accepted` is not equivalent to delivered. If delivery/bounce events are added later, model them separately; do not overload this state.

### 6.2 State diagram

```mermaid
stateDiagram-v2
  [*] --> pending
  pending --> processing: atomic claim
  retry_wait --> processing: due and atomic claim
  processing --> accepted: provider acceptance recorded
  processing --> retry_wait: retry is safe and attempts remain
  processing --> failed_permanent: definite permanent failure
  processing --> exhausted: retry ceiling reached without uncertainty
  processing --> needs_reconciliation: safe retry unavailable or envelope changed
  processing --> retry_wait: lease expired, safe retry window remains
  needs_reconciliation --> accepted: operator verifies provider acceptance
```

Record authenticated operator transitions and supporting evidence in the approved audit trail. Terminal jobs are excluded from automatic dispatch. If the operator cannot verify provider acceptance, they still review the saved request and follow the approved consultation follow-up process. Document 16 will define the operational procedure.

### 6.3 Claim and lease behavior

A worker must claim a job atomically, not select rows and then update them in separate unprotected calls.

Recommended PostgreSQL approach:

- Begin a short transaction.
- Select due `pending`/`retry_wait` rows below the attempt ceiling, ordered by `next_attempt_at`, `created_at` and `id`, using `FOR UPDATE SKIP LOCKED`. The immediate path selects only the new consultation's job.
- Set `state = 'processing'`, increment `attempt_count`, set `last_attempt_at`, generate a fresh `lease_token`, set `lease_expires_at`, and clear `next_attempt_at`.
- Return only the claimed job and minimum request fields required for notification.
- Commit before making the Resend network call.

Use database time for job due times and leases. Set the batch size and concurrency so every send can start and finish within its lease and the remaining runtime. Require a matching unexpired lease for the send marker and completion updates. Clear the lease token, expiry and current-send marker when leaving `processing`. A stale completion affects zero rows.

### 6.4 Dispatch and completion

1. Claim and commit the lease. Build a deterministic plain-text envelope from approved sender and recipient configuration, a fixed subject and the minimum approved body. Use a fixed-order JSON array of the exact outgoing fields to compute the SHA-256 envelope fingerprint.
2. Commit the send marker using the active lease before any network call. On the first call, record the envelope fingerprint and first-send time. On later calls, proceed only if the fingerprint matches and the call fits inside the provider window with a safety margin. Send with the stored provider key and a timeout below the remaining lease and function budgets. Keep retry attempts under the dispatcher so they count toward the recorded budget.
3. On recorded acceptance, set `accepted`, the provider ID and `accepted_at`, and clear uncertainty. A successful provider response followed by a failed database update leaves the earlier send marker for lease recovery. The immediate endpoint returns saved-delayed until acceptance is recorded.

| Result | Transition |
|---|---|
| Definite transient rejection | Schedule a retry if attempts and the safe replay window remain. If attempts run out, use `exhausted` when no send is uncertain and `needs_reconciliation` otherwise. |
| Definite permanent rejection | Move to `failed_permanent` if no earlier send is uncertain. Preserve earlier uncertainty in `needs_reconciliation`. |
| Timeout, connection loss, unclassified 5xx, or conflicting concurrent request | Record `has_uncertain_send = true`. Retry the identical envelope and key while the safe window and attempt budget permit. Otherwise move to `needs_reconciliation`. |
| Envelope changed, provider rejected a same-key payload mismatch, or provider window elapsed | Stop automatic sends and move to `needs_reconciliation` for operator review. |
| Expired processing lease | In a bounded recovery transaction, lock expired rows with `FOR UPDATE SKIP LOCKED`. A current send marker makes the outcome uncertain. A claim that expired before its marker consumes an attempt and may retry without adding uncertainty. Apply the same budget and deadline rules. |

Resend documents a 24-hour idempotency window for Send Email and distinguishes concurrent submissions from a payload mismatch. Compute a conservative deadline from the first locally recorded send marker, and recheck just before sending. Verify the selected SDK passes the key and honors the timeout. Provider acceptance and deduplication do not establish inbox delivery. [Resend email idempotency](https://resend.com/docs/dashboard/emails/idempotency-keys)

### 6.5 Proposed retry schedule

The technical architecture proposes an immediate first attempt and up to three automatic retries. Candidate delays after preceding failures:

| Attempt | Proposed timing |
|---|---|
| 1 | Immediately after durable save |
| 2 | Approximately 5 minutes after transient failure |
| 3 | Approximately 30 minutes after the preceding failure |
| 4 | Approximately 2 hours after the preceding failure |
| After attempt 4 | `exhausted` for definite failures or `needs_reconciliation` for uncertain sends |

These timings are [CONFIRM]. Use the table as the backoff sequence with bounded positive jitter. Set the due time to the later of the resulting delay and a valid provider `Retry-After`, where supplied. If that makes a safe send impossible within the provider window, stop automatic attempts. Permanent failures stop early.

Vercel Cron every five minutes is [CONFIRM] and exceeds the documented Hobby cadence. Vercel documents missed, duplicate and overlapping invocations and does not retry failed cron calls. Keep retry timing in the database and verify the selected plan, execution budget and authentication. [Vercel Cron behavior and limits](https://vercel.com/docs/schedules/cron-jobs/manage-cron-jobs)

## 7. Rate limiting and abuse protection

### 7.1 Layers

- Enforce the JSON envelope and byte cap in §8.3 before parsing.
- When an Origin header is present, compare its exact origin against the deployment's trusted same-origin configuration. Reject opaque or mismatched origins with `403`. Use the canonical production origin and explicitly trusted preview/local origins. Do not derive trust from arbitrary forwarded headers, enable cross-origin requests or use Origin as bot detection.
- Apply distributed rate limits after request validation and before the save RPC, including on same-key retries. A rate limit on a retry does not resolve an earlier unknown save outcome.
- Apply a conservative global emergency limit.
- Consider a visually hidden honeypot field only if it is accessible and does not block assistive technology.
- Add an accessible challenge only if real abuse justifies it and the founder approves the additional provider and privacy implications.

### 7.2 Proposed rate-limit policy

The original brief requires abuse protection but does not set numerical thresholds. These are starting values for testing, not approved production limits:

| Scope | Proposed threshold | Window | Action |
|---|---:|---:|---|
| Pseudonymous client key | 5 requests | 15 minutes | HTTP 429 |
| Pseudonymous client key | 20 requests | 24 hours | HTTP 429 |
| Global endpoint | Configurable emergency ceiling | 1 minute | Temporary protection and alert |

Tune these values using observed legitimate traffic and abuse tests. Avoid blocking an entire shared office, mobile carrier or VPN because one visitor submitted a form.

### 7.3 Atomic fixed-window counter

Use one database function to read the current database time, calculate UTC fixed windows and increment counters atomically. Evaluate the global counter first. If it is blocked, skip per-client writes. Otherwise consume both client counters in a consistent order and allow counts through their configured threshold. On denial set `Retry-After` to the greatest remaining delay of any exceeded window, rounded up to whole seconds with a minimum of one. Cap each counter at one above the threshold to distinguish a denied request from the final allowed request.

```sql
insert into public.rate_limit_buckets
  (bucket_key, window_start, count, expires_at)
values
  (p_bucket_key, p_window_start, 1, p_expires_at)
on conflict (bucket_key, window_start)
do update set count = least(public.rate_limit_buckets.count + 1, p_threshold + 1)
returning count;
```

The final RPC must compare the incremented count to the selected threshold and return `allowed`, `retry_after_seconds` and a safe reason. The function must not expose raw keys or counters to browser roles. Grant execution only to the intended server role.

Derive each key using HMAC-SHA-256 over the scope, window type and normalized client IP, with unambiguous separators. Use a fixed purpose-specific HMAC input for the shared global bucket. Verify the trusted Vercel IP signal with the deployed proxy configuration. If no trusted IP is available, apply the global ceiling and log only that the signal was unavailable. Keep current buckets through their full window and prune expired rows in bounded batches using the expiry index. [CONFIRM] the expiry grace period and cleanup cadence. If the limiter cannot run, return a retryable service error before persistence. [Vercel request headers](https://vercel.com/docs/headers/request-headers)

## 8. Zod validation and normalization

The same browser-safe schema may be imported by the form for immediate feedback, but the server must parse the request independently. Keep server-only modules out of client imports.

### 8.1 Proposed validation rules

Exact limits are not specified by the original brief; the following are **proposed defaults** and require founder review:

| Field | Required | Proposed rule |
|---|---:|---|
| `name` | Yes | Trim; 1–120 characters; reject control characters |
| `email` | Yes | Trim; lowercase domain; valid email syntax; max 254; personal domains accepted |
| `businessName` | Yes | Trim; 1–160 characters; reject control characters |
| `teamSize` | Yes | `1-4`, `5-10`, `11-25`, `26-50`, `51-plus` |
| `mainChallenge` | Yes | Normalize CRLF/CR to LF, trim outer whitespace, preserve internal tabs and line breaks; 10–3000 characters |
| `website` | No | Missing, null or blank becomes `null`. Require an absolute HTTP(S) URL with a hostname and without embedded credentials, backslashes, spaces or control characters. Keep the trimmed input; max 2048. |

Do not reject a request solely because the email uses a personal domain or the business has more than 50 employees. Do not fetch or crawl the optional website URL. Avoid overly aggressive character allowlists that reject international names or legitimate punctuation.

### 8.2 Zod schema example

The example uses the Zod 4 API and counts Unicode code points to match PostgreSQL character limits. Keep the selected version and exact field error wording under the implementation checks. [Zod schema API](https://zod.dev/api)

```ts
import { z } from "zod";

const teamSizeSchema = z.enum([
  "1-4",
  "5-10",
  "11-25",
  "26-50",
  "51-plus",
]);

const singleLineText = z.string().refine(
  (value) => !/[\u0000-\u001f\u007f-\u009f\uD800-\uDFFF]/u.test(value),
  "Remove unsupported characters."
);

function characterRange(minimum: number, maximum: number) {
  return z.string().refine((value) => {
    const length = Array.from(value).length;
    return length >= minimum && length <= maximum;
  });
}

function validWebsite(value: string): boolean {
  if (!/^https?:\/\/[^/]/i.test(value) || /[\s\\]/u.test(value)) {
    return false;
  }
  try {
    const url = new URL(value);
    return Boolean(url.hostname) && !url.username && !url.password
      && !value.split("/")[2]?.includes("@");
  } catch {
    return false;
  }
}

const optionalWebsiteSchema = singleLineText.nullish()
  .transform((value) => value?.trim() || null)
  .pipe(characterRange(1, 2048).refine(validWebsite).nullable());

const emailSchema = singleLineText
  .transform((value) => value.trim())
  .pipe(characterRange(3, 254))
  .pipe(z.email())
  .transform((value) => {
    const at = value.lastIndexOf("@");
    return value.slice(0, at + 1) + value.slice(at + 1).toLowerCase();
  });

export const consultationSchema = z.strictObject({
  name: singleLineText.transform((value) => value.trim()).pipe(characterRange(1, 120)),
  email: emailSchema,
  businessName: singleLineText.transform((value) => value.trim()).pipe(characterRange(1, 160)),
  teamSize: teamSizeSchema,
  mainChallenge: z.string()
    .refine((value) => !/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f\uD800-\uDFFF]/u.test(value))
    .transform((value) => value.replace(/\r\n?/g, "\n").trim())
    .pipe(characterRange(10, 3000)),
  website: optionalWebsiteSchema,
});

export type NormalizedConsultation = z.output<typeof consultationSchema>;
```

Map Zod issues to approved English field messages from document 10. Validate the optional website as text for storage. The application performs no network requests to visitor-supplied URLs.

### 8.3 Request envelope

Require one `Idempotency-Key` header containing an RFC-compatible UUID v4 in canonical hyphenated form. Accept UTF-8 `application/json` with an optional UTF-8 charset and identity encoding. [CONFIRM] the proposed 80 KiB cap. Reject an excessive declared length and enforce the same limit while reading the request stream, including when length is absent. Decode strict UTF-8 before parsing and reject malformed JSON. Require a JSON object with only the defined fields. Validate and normalize before running the limiter, then compute the canonical fingerprint in server code.

Example request body:

```json
{
  "name": "Alex Morgan",
  "email": "alex@example.com",
  "businessName": "Example Business",
  "teamSize": "11-25",
  "mainChallenge": "We spend too much time preparing recurring reports.",
  "website": "https://example.com"
}
```

The values above are fictitious examples only.

## 9. HTTP API contracts

All handled JSON responses use `Content-Type: application/json`, `Cache-Control: no-store` and a stable response envelope. Do not return database rows, internal error strings, provider responses, SQL details or secrets.

### 9.1 `POST /api/consultation`

**Purpose:** Validate and durably save one consultation request, then attempt the first notification dispatch.

Headers:

```http
Content-Type: application/json
Accept: application/json
Idempotency-Key: <UUID v4 generated for this logical form submission>
```

Successful durable save, provider accepted:

```http
HTTP/1.1 201 Created
Cache-Control: no-store
```

```json
{
  "ok": true,
  "status": "saved",
  "notification": "accepted",
  "duplicate": false,
  "message": "Thank you. Your consultation request has been received. We’ll contact you using the email address you provided."
}
```

Saved, notification delayed or pending:

```http
HTTP/1.1 202 Accepted
Cache-Control: no-store
```

```json
{
  "ok": true,
  "status": "saved",
  "notification": "delayed",
  "duplicate": false,
  "message": "Your request has been saved. A notification is delayed, but you do not need to submit it again."
}
```

On same-key, same-payload replay, return `200` for recorded acceptance or `202` for every other job state, with `duplicate: true`. Replays read the existing state. The scheduler handles pending work. Public responses contain no request reference or internal ID.

### 9.2 Error response envelope

```json
{
  "ok": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Check the highlighted fields and try again.",
    "fieldErrors": {
      "email": ["Enter a valid email address."]
    },
    "retryable": false
  }
}
```

Only include `fieldErrors` for safe, user-correctable validation errors. Do not reveal whether a particular email or business already exists; this endpoint is not a lookup API.

### 9.3 HTTP status mapping

| HTTP | Error code / condition | Client behavior |
|---:|---|---|
| `400` | `INVALID_REQUEST` — malformed JSON or missing/invalid idempotency header | Show safe request error; retain values |
| `403` | `ORIGIN_NOT_ALLOWED` — present Origin does not match the trusted deployment origin | Show safe request error; retain values |
| `413` | `PAYLOAD_TOO_LARGE` | Ask visitor to shorten the message |
| `415` | `UNSUPPORTED_MEDIA_TYPE` | Client implementation error |
| `422` | `VALIDATION_ERROR` | Show inline field errors |
| `409` | `IDEMPOTENCY_CONFLICT` — same key, different normalized payload | Keep entries; resolve any earlier unknown attempt with its original snapshot and key |
| `429` | `RATE_LIMITED` | Show safe retry guidance and use the `Retry-After` response header |
| `500` | `PERSISTENCE_FAILED` — confirmed transaction failure | Show approved save-failure message |
| `503` | `TEMPORARILY_UNAVAILABLE` — dependency/configuration failure before persistence was attempted | Retain values and key; show safe retry guidance |
| `503` | `SAVE_UNCONFIRMED` — persistence may have completed | Show unknown-outcome copy; retry with the same payload and key |
| `201` | New saved request and recorded notification acceptance | Show saved confirmation |
| `200` | Existing saved request with recorded notification acceptance | Show saved confirmation |
| `202` | New or existing saved request with notification pending or delayed | Show saved-but-delayed confirmation |

Use `retryable: true` for `429`, `500` and both `503` codes. Other error codes use `false` for blind retries of the same input. A dropped connection during save returns `SAVE_UNCONFIRMED`. Once the save is confirmed, a new-request dispatch error or timeout returns `202` even if the worker cannot record an outcome. An earlier unknown attempt remains unresolved if its replay is rejected before the save RPC.

### 9.4 `GET /api/internal/notifications/retry`

**Purpose:** Authenticated machine endpoint invoked by the configured scheduler. It is not for browser navigation.

- Require `Authorization: Bearer <CRON_SECRET>`. Compare securely and reject missing or invalid credentials with `401` before database access. Fail closed on missing server configuration. Verify the scheduler sends the secret for the active deployment. [Vercel cron authorization](https://vercel.com/docs/schedules/cron-jobs/manage-cron-jobs#securing-cron-jobs)
- Only an authenticated GET may dispatch. Handle HEAD explicitly without invoking GET, and reject unsupported methods without database work.
- Use `Cache-Control: no-store`.
- Recover a bounded batch of expired leases, dispatch a bounded batch of due jobs and prune a bounded batch of expired limiter rows. Keep each step within the invocation budget.
- Return aggregate counts only; never include email, challenge text, request IDs or provider payloads.
- Prevent overlapping workers using leases and `FOR UPDATE SKIP LOCKED`.
- Protect the route with a strict runtime and execution budget.

Example aggregate response:

```json
{
  "ok": true,
  "recoveredLeases": 0,
  "claimed": 4,
  "accepted": 3,
  "retryScheduled": 1,
  "failedPermanent": 0,
  "exhausted": 0,
  "needsReconciliation": 0,
  "prunedBuckets": 0
}
```

Return `200` with counts of recorded transitions. If an infrastructure error prevents a scheduled pass from completing, return a sanitized `503`. A later invocation resumes from durable state. [CONFIRM] exact batch size, schedule and runtime after Vercel plan verification. Manual reconciliation is an operator procedure through restricted access.

## 10. Idempotency rules

1. Generate a cryptographically random UUID when the visitor begins a logical submission attempt.
2. Keep the key and exact submitted payload in the mounted form's memory for retries after timeout, network loss and an unknown commit outcome. Keep visible values during recovery and avoid browser storage for form data.
3. Send the key in `Idempotency-Key`.
4. Server validates the UUID and computes a SHA-256 fingerprint of canonical normalized payload.
5. Database unique constraint is authoritative.
6. Same key + same fingerprint → return existing request and notification status; do not insert another request or notification job.
7. Same key + different fingerprint → `409 IDEMPOTENCY_CONFLICT`. Preserve the existing request.
8. A deliberate edit after a definitively unsaved result may start a new logical attempt with a new key. After an unknown result, retry the original snapshot first. After any confirmed save, replace the editable form with the confirmation.
9. Never rotate the key automatically when the outcome is unknown.
10. Retain the idempotency key with the request. The guarantee applies while the record is retained and the same key is reused. Refresh or leaving the page can end the in-memory logical attempt.

Do not claim “exactly once” delivery. The goal is one durable request per logical form submission and controlled, deduplicated notification attempts where the provider supports idempotency.

## 11. Failure handling matrix

| Failure | Database request | Notification job | API/UI behavior |
|---|---|---|---|
| Invalid input | Not inserted | Not created | `422`; inline errors |
| Rate limit exceeded | Not inserted | Not created | `429`; safe retry guidance |
| Limiter unavailable | Not inserted | Not created | `503`; retryable |
| Transaction fails definitively | Not inserted | Transaction rolls back | `500`; approved save-failure copy |
| Commit outcome unknown | Unknown until same-key retry resolves | Atomic with request if committed | `503 SAVE_UNCONFIRMED`; retain same key and snapshot |
| Resend definite transient error | Saved | `retry_wait` | `202`; saved/delayed message |
| Resend permanent rejection | Saved | `failed_permanent` or `needs_reconciliation` if a prior send is uncertain | `202`; saved/delayed message; operator review |
| Resend timeout / ambiguous acceptance | Saved | Retry safely with same provider key or `needs_reconciliation` | `202`; saved/delayed message |
| Worker crashes before marking send started | Saved | Lease expires; recover within attempt budget | Same-key replay resolves a lost response to a saved state |
| Worker crashes after provider accepted but before DB update | Saved | Ambiguous after lease expiry | Reconcile using same provider idempotency key/provider logs; do not blindly resend |
| Duplicate same-key retry | Existing row | Existing job | Return existing state; no duplicate |
| Same key, changed payload | Existing row unchanged | Existing job unchanged | `409`; resolve any unknown original attempt using its original snapshot |

### 11.1 Visitor-facing wording

Preserve the source-approved messages:

- **Saved:** “Thank you. Your consultation request has been received. We’ll contact you using the email address you provided.”
- **Saved but notification delayed:** “Your request has been saved. A notification is delayed, but you do not need to submit it again.”
- **Confirmed save failure:** “We couldn’t save your request. Please try again. Your details are still here.”

For unknown persistence outcome, use the document 10 draft wording “We couldn’t confirm whether your request was saved. Please try again.” [CONFIRM] editorial approval. The retry uses the same key and submitted payload.

Do not say “email delivered” when Resend only accepted the send request. Do not tell the visitor to resubmit after a confirmed save merely because the notification failed.

## 12. Privacy, access and operational controls

### 12.1 RLS and grants

- Enable RLS on every table containing submissions, notification state or rate-limit identifiers.
- Create no `anon` or `authenticated` policies for these tables.
- Explicitly revoke direct table privileges from `PUBLIC`, `anon` and `authenticated`.
- Grant only the intended server role execution of narrowly scoped RPCs. Verify its direct table grants match §4.
- Revoke default function execution from `PUBLIC` for privileged functions.
- Use a fixed `search_path` and fully qualified table/function names in security-definer functions.
- Do not return raw form fields from claim or rate-limit functions unless the server worker needs them.
- The service-role key bypasses RLS. Protect it as a production secret and restrict its use to server-only repository code.
- No public read endpoint, browser query or direct client write is permitted.

### 12.2 Operator access

There is no admin panel in scope. An authorized operator may use the restricted Supabase dashboard or another explicitly approved secure operational method. Require MFA, least privilege and a documented owner. Do not share service-role keys with operators or place them in a browser. Establish a routine to review `failed_permanent`, `exhausted` and `needs_reconciliation` jobs even if Resend is unavailable.

### 12.3 Logs

Log request correlation ID, safe error category, route, duration and aggregate counts. Do not log:

- Name, email, business name or main challenge.
- Full request body or website URL.
- Raw IP address or raw forwarded headers.
- Supabase credentials, Resend API key, cron secret or HMAC secret.
- Raw provider response bodies.

Use structured logs with redaction. Keep error messages generic to visitors and detailed-but-sanitized for operators.

### 12.4 Retention and deletion

Retention duration is unresolved and is a production launch blocker. Before launch, define:

- Retention period for consultation requests.
- Deletion or anonymization procedure.
- How associated notification jobs are handled.
- Rate-limit bucket expiry and cleanup cadence.
- Backup retention and deletion limitations.
- Provider email retention and access.
- How a deletion request is authenticated and executed.

Do not add an automatic purge schedule until the founder approves the policy and applicable legal requirements are reviewed. Deleting a consultation row cascades to its notification job in the proposed schema; confirm that behavior is consistent with legal, operational and audit needs before production.

## 13. Environment variables

Names follow document 12. All are server-side unless explicitly described otherwise.

| Variable | Secret? | Purpose |
|---|---:|---|
| `SUPABASE_URL` | No, but server-only by convention | Environment-specific Supabase project |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Privileged server access; verify key type and rotate securely |
| `RESEND_API_KEY` | Yes | Resend send API |
| `NOTIFICATION_FROM` | No | Approved verified sender |
| `NOTIFICATION_TO` | Restricted config | Founder-approved notification recipient |
| `CRON_SECRET` | Yes | Bearer secret for the scheduler route |
| `RATE_LIMIT_HASH_SECRET` | Yes | HMAC pseudonymization of client identifiers |
| `SITE_URL` | No | Approved canonical site URL |
| `SITE_ENV` | No | `local`, `preview` or `production` |

No secret may use the `NEXT_PUBLIC_` prefix. `.env.example` contains names and safe placeholders only. Preview must use a test recipient or mocked email adapter and must not run the production scheduler. Do not use production consultation data in tests.

## 14. TypeScript API contract examples

These are proposed shared contracts; keep browser-safe types separate from server implementation.

```ts
export type TeamSize =
  | "1-4"
  | "5-10"
  | "11-25"
  | "26-50"
  | "51-plus";

export type ConsultationRequest = {
  name: string;
  email: string;
  businessName: string;
  teamSize: TeamSize;
  mainChallenge: string;
  website?: string | null;
};

export type ConsultationSuccess = {
  ok: true;
  status: "saved";
  notification: "accepted" | "delayed";
  duplicate: boolean;
  message: string;
};

export type ConsultationError = {
  ok: false;
  error: {
    code:
      | "INVALID_REQUEST"
      | "ORIGIN_NOT_ALLOWED"
      | "PAYLOAD_TOO_LARGE"
      | "UNSUPPORTED_MEDIA_TYPE"
      | "VALIDATION_ERROR"
      | "IDEMPOTENCY_CONFLICT"
      | "RATE_LIMITED"
      | "PERSISTENCE_FAILED"
      | "TEMPORARILY_UNAVAILABLE"
      | "SAVE_UNCONFIRMED";
    message: string;
    fieldErrors?: Record<string, string[]>;
    retryable: boolean;
  };
};
```

`ConsultationRequest` is the wire input type. The parsed `NormalizedConsultation` always has a `website` property with a string or null. `duplicate` is computed from the save RPC outcome.

## 15. Testing and acceptance criteria

Use Vitest for unit tests, integration tests against an isolated Supabase project, and Playwright for browser flows. Mock Resend for routine tests; perform a controlled provider smoke test only in an approved environment.

### 15.1 Database and migration tests

- [ ] Fresh migration applies successfully to the selected Supabase version.
- [ ] All required constraints and indexes exist.
- [ ] RLS is enabled on all three tables.
- [ ] `anon` and `authenticated` cannot select, insert, update or delete table rows. Check both actual Data API calls and database grants.
- [ ] Unprivileged roles cannot execute privileged RPCs.
- [ ] Direct table and RPC grants to the server role match the migration, including denial of consultation updates and deletes.
- [ ] Transaction rollback leaves neither request nor job.
- [ ] A successful transaction creates exactly one request and one notification job.
- [ ] Concurrent identical idempotency requests result in one request/job pair.
- [ ] Same key with different payload returns conflict and does not overwrite data.
- [ ] Notification job foreign key and unique request constraint behave correctly.
- [ ] Rate-limit upsert remains correct under concurrent requests.
- [ ] Expired rate-limit rows can be cleaned up without touching active buckets.

### 15.2 API and validation tests

- [ ] Required fields reject missing, empty and whitespace-only values.
- [ ] Personal email domains are accepted when syntax is valid.
- [ ] Invalid email, unsupported team-size code and invalid URL are rejected.
- [ ] Optional empty website becomes `null`.
- [ ] Omitted and null website normalize equivalently. Reject credentials, unsupported schemes and Unicode surrogate errors without fetching the submitted URL.
- [ ] Control characters and over-limit values are rejected safely.
- [ ] International names and legitimate punctuation are accepted.
- [ ] Unicode length limits agree with database character limits. LF and CRLF versions of the same challenge replay with the same fingerprint.
- [ ] Malformed JSON, unsupported content type or encoding, cross-origin requests and oversized bodies with or without a declared length return the specified status.
- [ ] Missing or invalid idempotency header is rejected.
- [ ] New and replay success responses follow the status table and contain no identifiers.
- [ ] Responses never include database details, provider payloads or secrets.
- [ ] Every response is `no-store`.
- [ ] Rate limiting returns 429 and safe retry information.
- [ ] Window boundaries and concurrent requests produce the expected allowed count and reset delay. Missing trusted client IP still applies the global limit.
- [ ] Limiter outage fails safely and does not silently bypass controls.

### 15.3 Notification and concurrency tests

- [ ] Resend accepted → state `accepted`, provider ID saved.
- [ ] Transient failure → `retry_wait`, bounded `next_attempt_at`.
- [ ] Permanent failure → `failed_permanent`, no automatic retry.
- [ ] Retry ceiling → `exhausted` for definite failure, `needs_reconciliation` for any unresolved send.
- [ ] Ambiguous send outcome → same provider idempotency key or `needs_reconciliation`.
- [ ] Worker crash before send recovers after lease expiry.
- [ ] Worker crash after provider acceptance is not blindly resent.
- [ ] Envelope drift across deployments, provider-key expiry and a delay beyond the safe deadline stop automatic resend.
- [ ] Two overlapping scheduler runs cannot claim the same active lease.
- [ ] Stale worker cannot update a job after losing its lease token.
- [ ] Duplicate send-marker calls do not authorize two network calls under one lease.
- [ ] Unauthorized GET and HEAD calls cannot dispatch or mutate jobs.
- [ ] A notification failure never deletes or changes the saved consultation.
- [ ] No automatic visitor email is sent.
- [ ] Logs contain no form PII, raw IP or secrets.

### 15.4 End-to-end acceptance

- [ ] A visitor can submit the consultation form by keyboard and on mobile.
- [ ] Success is shown only after durable save is confirmed.
- [ ] Saved-but-delayed copy is shown when the request exists but notification is not accepted.
- [ ] Confirmed save failure retains entered values and does not show success.
- [ ] Unknown outcome retains the same idempotency key for retry.
- [ ] An attempted edit or a rate-limited replay after an unknown save cannot silently create a second logical submission.
- [ ] Same logical retry does not create a second consultation.
- [ ] At least three representative users complete a valid mobile form in under two minutes, per the project brief.
- [ ] No accounts, admin panel, booking calendar, CRM, chatbot, payment or unapproved feature is introduced.

## 16. Implementation sequence

1. Founder reviews this specification, proposed field limits, team-size bands, thresholds, retry policy and operational details.
2. Verify Supabase PostgreSQL version, extensions, role/grant behavior, function security and project region.
3. Verify Resend API/SDK idempotency support and retention window, sender verification, recipient and terms.
4. Verify Vercel cron cadence, runtime and authentication on the selected plan.
5. Finalize and apply the versioned SQL migration in an isolated project.
6. Implement and test atomic submission, idempotency and rate-limit RPCs.
7. Implement Zod schema and `POST /api/consultation`.
8. Implement notification claim, dispatch, state transitions and bounded retry route.
9. Add integration, concurrency, failure-injection and browser tests.
10. Document operator review, failure reconciliation, backup and restore procedures.
11. Obtain privacy and operational approvals before production data collection.
12. Deploy to preview and run the complete acceptance checklist before launch.

Do not scaffold production behavior by guessing at unresolved settings. Keep them in environment/configuration with explicit validation and fail closed where necessary.

## 17. Founder approval register

| ID | Decision | Status |
|---|---|---|
| D01 | Required fields: name, work email, business name, team size, main challenge; website optional | Source baseline; confirm exact validation limits |
| D02 | Team-size bands `1–4`, `5–10`, `11–25`, `26–50`, `51+` | Proposed; founder confirmation |
| D03 | Field length limits, URL rules and 80 KiB request cap | [CONFIRM] Proposed baseline |
| D04 | One request and one notification job in atomic transaction | Architecture requirement |
| D05 | UUID idempotency key and payload fingerprint behavior | Proposed implementation |
| D06 | Notification states, stable send envelope and operator reconciliation | Proposed implementation |
| D07 | Four total attempts and candidate delays 0 / 5 min / 30 min / 2 hr | Proposed; provider-window verification |
| D08 | Rate limits: 5 / 15 min, 20 / 24 hr and global emergency limit | [CONFIRM] Global threshold and production tuning |
| D09 | HMAC identifier and rate-limit bucket retention | Privacy review and approval |
| D10 | Internal email content | [CONFIRM] Request reference and restricted review instructions proposed |
| D11 | Notification recipient, sender domain, review owner and escalation | Open; production blocker |
| D12 | Vercel Cron cadence, batch size and execution plan | Open; provider-plan verification |
| D13 | Data region, retention, deletion and backup policy | Open; production blocker |
| D14 | Legal identity, jurisdiction, privacy notice and lawful processing | Open; production blocker |
| D15 | Operator access method and review cadence | Open; operational blocker |
| D16 | Unknown-outcome and rate-limit messages | [CONFIRM] Document 10 wording |

## 18. Documentation progress

| Deliverable | Status |
|---|---|
| Documents 07–09 and 12 | Approved per the handover |
| Document 10 | Content direction approved; publication decisions remain open |
| Document 11 | Asset specifications approved; production assets require approval |
| Document 13 | Approved specification baseline |
| Documents 14–16 and `AGENTS.md` | Approvals recorded in [Document 16](16-deployment-maintenance.md#12-handover-and-review) |

After founder review and approval, prepare `14-seo-performance.md`, covering metadata, canonical URLs, structured data, sitemap, robots rules, indexation, Core Web Vitals, image/font loading, caching, analytics decision and measurable launch checks.

Approval records agreement on this technical baseline. Production data collection requires the separately approved operational and privacy decisions and the executed implementation checks above.
