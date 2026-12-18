begin;
alter table public.consultation_requests
  add column source text not null default 'form',
  add column context jsonb not null default '{}',
  add column consent_at timestamptz,
  add column closed_at timestamptz;
grant update(source,context,consent_at,closed_at) on public.consultation_requests to service_role;

create function public.save_chat_request(p_name text,p_email text,p_business_name text,p_team_size text,
  p_main_challenge text,p_website text,p_idempotency_key uuid,p_payload_fingerprint bytea,p_context jsonb)
returns table(outcome text,request_id uuid,notification_state text)
language plpgsql security invoker set search_path='' as $$
declare r record;
begin
  if p_context->'consent' is distinct from 'true'::jsonb then raise exception 'Consent required'; end if;
  select * into strict r from public.save_consultation_request(p_name,p_email,p_business_name,p_team_size,
    p_main_challenge,p_website,p_idempotency_key,p_payload_fingerprint);
  if r.outcome='created' then
    update public.consultation_requests set source='chat',context=p_context,consent_at=now() where id=r.request_id;
    insert into public.expert_reviews(request_id) values(r.request_id);
  end if;
  return query select r.outcome,r.request_id,r.notification_state;
end $$;
revoke all on function public.save_chat_request from public,anon,authenticated;
grant execute on function public.save_chat_request to service_role;
commit;
