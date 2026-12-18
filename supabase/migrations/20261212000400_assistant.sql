begin;
create table public.assistant_settings(
 id int primary key check(id=1), rules text not null default '',
 budget_cents int not null default 3000 check(budget_cents between 0 and 100000),
 messages int not null default 30 check(messages between 1 and 200),
 searches int not null default 3 check(searches between 0 and 10),
 words int not null default 500 check(words between 50 and 1000),
 retention_months int not null default 12 check(retention_months between 1 and 36),
 session_minutes int not null default 30 check(session_minutes between 1 and 60)
);
insert into public.assistant_settings(id) values(1);
create table public.assistant_usage(
 id uuid primary key default gen_random_uuid(), created_at timestamptz not null default now(),
 kind text not null, reserved int not null check(reserved>0), charged int check(charged>=0)
);
create index usage_time on public.assistant_usage(created_at);
alter table public.assistant_usage enable row level security;
alter table public.assistant_settings enable row level security;
revoke all on public.assistant_settings,public.assistant_usage from public,anon,authenticated;
grant select,update on public.assistant_settings to service_role;
grant select,insert,update on public.assistant_usage to service_role;
create function public.reserve_ai(p_kind text,p_cents int) returns uuid language plpgsql set search_path='' as $$
declare cap int; spent bigint; result uuid;
begin
 select budget_cents into strict cap from public.assistant_settings where id=1 for update;
 select coalesce(sum(coalesce(charged,reserved)),0) into spent from public.assistant_usage
 where created_at>=date_trunc('month',now(),'UTC');
 if spent+p_cents>cap then return null; end if;
 insert into public.assistant_usage(kind,reserved) values(p_kind,p_cents) returning id into result;
 return result;
end $$;

create function public.cleanup_assistant() returns void language plpgsql security definer set search_path='' as $$
declare cutoff timestamptz;
begin
 select now()-make_interval(months=>retention_months) into strict cutoff from public.assistant_settings where id=1;
 delete from public.consultation_requests where closed_at < cutoff;
 delete from public.mail_outbox where created_at < cutoff;
 delete from public.assistant_usage where created_at < cutoff;
 delete from public.knowledge_gaps where last_seen_at < cutoff;
end $$;
revoke all on function public.reserve_ai,public.cleanup_assistant from public,anon,authenticated;
grant execute on function public.reserve_ai,public.cleanup_assistant to service_role;
commit;
