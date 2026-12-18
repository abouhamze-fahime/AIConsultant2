begin;
create function public.ai_spend() returns bigint language sql stable set search_path='' as $$
 select coalesce(sum(coalesce(charged,reserved)),0) from public.assistant_usage
 where created_at>=date_trunc('month',now(),'UTC')
$$;
revoke all on function public.ai_spend from public,anon,authenticated;
grant execute on function public.ai_spend to service_role;
commit;
