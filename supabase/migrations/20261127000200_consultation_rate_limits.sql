begin;

create table public.rate_limit_buckets (
  bucket_key bytea not null check (octet_length(bucket_key) = 32),
  window_start timestamptz not null,
  count integer not null check (count >= 0),
  expires_at timestamptz not null check (expires_at > window_start),
  primary key (bucket_key, window_start)
);

create index rate_limit_buckets_expiry_idx on public.rate_limit_buckets (expires_at);
alter table public.rate_limit_buckets enable row level security;
revoke all on table public.rate_limit_buckets from public, anon, authenticated, service_role;
grant select, insert, update, delete on table public.rate_limit_buckets to service_role;

create function public.consume_consultation_rate_limit(
  p_global_key bytea,
  p_client_short_key bytea,
  p_client_daily_key bytea
)
returns table (allowed boolean, retry_after_seconds integer)
language plpgsql
volatile
security invoker
set search_path = ''
as $$
declare
  v_now timestamptz := now();
  v_policy record;
  v_start timestamptz;
  v_end timestamptz;
  v_count integer;
  v_wait integer := 0;
begin
  if p_global_key is null or octet_length(p_global_key) <> 32
    or (p_client_short_key is null) <> (p_client_daily_key is null) then
    raise exception 'Invalid consultation rate limit keys';
  end if;

  for v_policy in
    select * from (values
      (1, p_global_key, interval '1 minute', 60),
      (2, p_client_short_key, interval '15 minutes', 5),
      (3, p_client_daily_key, interval '24 hours', 20)
    ) as policy (sequence, bucket_key, window_size, threshold)
    where policy.bucket_key is not null
    order by policy.sequence
  loop
    v_start := date_bin(v_policy.window_size, v_now, timestamptz '2000-01-01 00:00:00+00');
    v_end := v_start + v_policy.window_size;
    insert into public.rate_limit_buckets as bucket (bucket_key, window_start, count, expires_at)
      values (v_policy.bucket_key, v_start, 1, v_end)
      on conflict (bucket_key, window_start) do update
        set count = least(bucket.count + 1, v_policy.threshold + 1)
      returning bucket.count into v_count;

    if v_count > v_policy.threshold then
      v_wait := greatest(v_wait, 1, ceil(extract(epoch from v_end - v_now))::integer);
      if v_policy.sequence = 1 then exit; end if;
    end if;
  end loop;

  if v_wait = 0 then
    delete from public.rate_limit_buckets as bucket
      where (bucket.bucket_key, bucket.window_start) in (
        select expired.bucket_key, expired.window_start from public.rate_limit_buckets as expired
        where expired.expires_at <= v_now
        order by expired.expires_at
        limit 100
        for update skip locked
      );
  end if;

  return query select v_wait = 0, v_wait;
end;
$$;

revoke all on function public.consume_consultation_rate_limit(bytea, bytea, bytea)
  from public, anon, authenticated, service_role;
grant execute on function public.consume_consultation_rate_limit(bytea, bytea, bytea) to service_role;

notify pgrst, 'reload schema';

commit;
