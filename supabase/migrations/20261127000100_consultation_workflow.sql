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

revoke all on table public.consultation_requests, public.notification_jobs
  from public, anon, authenticated, service_role;
revoke all on function public.set_notification_job_updated_at()
  from public, anon, authenticated, service_role;

-- No browser policies. These privileges support SECURITY INVOKER RPCs.
grant select, insert on table public.consultation_requests to service_role;
grant select, insert, update on table public.notification_jobs to service_role;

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
commit;
