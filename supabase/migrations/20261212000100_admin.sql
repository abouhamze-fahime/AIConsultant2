begin;
create table public.site_knowledge (
  id integer primary key check (id = 1),
  revision integer not null check (revision > 0),
  content jsonb not null
);
create table public.expert_reviews (
  request_id uuid primary key references public.consultation_requests(id) on delete cascade,
  ai_draft text,
  approved_reply text,
  reviewer_id uuid,
  approved_at timestamptz,
  check (approved_at is null or (approved_reply is not null and reviewer_id is not null))
);
create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  provider_booking_id text unique not null,
  starts_at timestamptz not null,
  ends_at timestamptz not null check (ends_at > starts_at),
  status text not null,
  request_id uuid references public.consultation_requests(id) on delete set null
);
create table public.knowledge_gaps (
  id uuid primary key default gen_random_uuid(),
  anonymized_question text not null,
  occurrence_count integer not null default 1,
  last_seen_at timestamptz not null default now(),
  resolved boolean not null default false
);
alter table public.site_knowledge enable row level security;
alter table public.expert_reviews enable row level security;
alter table public.bookings enable row level security;
alter table public.knowledge_gaps enable row level security;
revoke all on public.site_knowledge, public.expert_reviews, public.bookings, public.knowledge_gaps from public, anon, authenticated;
grant select,insert,update on public.site_knowledge, public.expert_reviews, public.bookings, public.knowledge_gaps to service_role;
grant select (id,created_at,name,email,business_name,team_size,main_challenge,website) on public.consultation_requests to service_role;
commit;
