begin;
-- Only new notification jobs are mirrored. Earlier pending jobs require staff review.
create table public.mail_outbox(
 id uuid primary key default gen_random_uuid(),
 request_id uuid references public.consultation_requests on delete cascade not null,
 kind text not null check(kind in ('staff','receipt','reply')),
 recipient text, body text not null, created_at timestamptz not null default now(),
 state text not null default 'pending' check(state in ('pending','sending','accepted','failed','uncertain')),
 attempts integer not null default 0, due timestamptz not null default now(),
 provider_id text, unique(request_id,kind)
);
alter table public.mail_outbox enable row level security;
revoke all on public.mail_outbox from public,anon,authenticated;
grant select,insert,update on public.mail_outbox to service_role;
create function public.queue_acknowledgements() returns trigger language plpgsql set search_path='' as $$
begin
  insert into public.mail_outbox(request_id,kind,recipient,body)
  select new.request_id,'receipt',email,'We received your consultation request. A consultant will review it. No meeting has been booked.'
  from public.consultation_requests where id=new.request_id;
  insert into public.mail_outbox(request_id,kind,body)
    values(new.request_id,'staff','A new consultation is ready for review in the staff dashboard.');
  return new;
end $$;
create trigger queue_new_mail after insert on public.notification_jobs
 for each row execute function public.queue_acknowledgements();

create function public.queue_reply(p_id uuid,p_reply text) returns void language plpgsql set search_path='' as $$
begin
  insert into public.mail_outbox(request_id,kind,recipient,body)
  select r.id,'reply',r.email,v.approved_reply from public.consultation_requests r
  join public.expert_reviews v on v.request_id=r.id
  where r.id=p_id and r.closed_at is null and v.approved_reply=p_reply and v.approved_at is not null
  for update of v;
  if not found then raise exception 'Review changed or unavailable'; end if;
end $$;
create function public.take_mail() returns setof public.mail_outbox language plpgsql set search_path='' as $$
begin
 update public.mail_outbox set state='uncertain' where state='sending' and due<now();
 return query update public.mail_outbox set state='sending',attempts=attempts+1,due=now()+interval '5 minutes'
 where id=(select id from public.mail_outbox where state='pending' and due<=now() order by created_at for update skip locked limit 1)
 returning *;
end $$;
create function public.sync_staff_mail() returns trigger language plpgsql set search_path='' as $$
begin
 if new.kind='staff' and new.state in ('accepted','failed','uncertain') then
  update public.notification_jobs set next_attempt_at=null,
    state=case new.state when 'accepted' then 'accepted' when 'failed' then 'failed_permanent' else 'needs_reconciliation' end,
    provider_message_id=new.provider_id,accepted_at=case when new.state='accepted' then now() end
    where request_id=new.request_id and state in ('pending','needs_reconciliation');
 end if;
 return new;
end $$;
create trigger sync_staff after update on public.mail_outbox for each row execute function public.sync_staff_mail();
revoke all on function public.queue_reply,public.take_mail,public.sync_staff_mail,public.queue_acknowledgements from public,anon,authenticated;
grant execute on function public.queue_reply,public.take_mail to service_role;
commit;
