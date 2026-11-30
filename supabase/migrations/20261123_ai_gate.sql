-- Native app Phase 2: server flags, global AI spend cap + kill switch, per-minute burst limit.
-- Additive only: the Android app is unaffected unless the kill switch is on or today's budget is spent.

-- Server-side switches. Members can read them (nothing secret); only the service role can change them.
create table if not exists public.app_config (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.app_config enable row level security;
revoke all on public.app_config from public, anon, authenticated;
grant select on public.app_config to authenticated;
drop policy if exists "members read app config" on public.app_config;
create policy "members read app config" on public.app_config for select to authenticated using (true);
insert into public.app_config(key, value) values
  ('paywall_enabled_ios', 'false'),   -- false: iPhone app shows no paywall and gets Premium limits free
  ('ai_kill_switch', 'false'),        -- true: every AI request is refused straight away
  ('ai_daily_budget_usd', '10')       -- AI pauses for everyone once today's estimated OpenAI cost reaches this
on conflict (key) do nothing;

-- Estimated OpenAI spend per UK day (service role only).
create table if not exists public.ai_spend_daily (
  day date primary key,
  usd numeric(12,6) not null default 0,
  requests integer not null default 0
);
alter table public.ai_spend_daily enable row level security;
revoke all on public.ai_spend_daily from public, anon, authenticated;

-- Requests per member per minute (service role only); old minutes are trimmed as we go.
create table if not exists public.ai_burst (
  user_id uuid not null references auth.users(id) on delete cascade,
  minute timestamptz not null,
  count integer not null default 0,
  primary key (user_id, minute)
);
alter table public.ai_burst enable row level security;
revoke all on public.ai_burst from public, anon, authenticated;

-- One round trip per AI request: is AI paused, is the member within the burst limit, is the iOS paywall on.
create or replace function public.ai_gate(p_user uuid, p_burst integer) returns jsonb
language plpgsql security invoker set search_path = '' as $$
declare
  d date := (now() at time zone 'Europe/London')::date;
  m timestamptz := date_trunc('minute', now());
  n integer;
  spent numeric;
  cfg jsonb;
begin
  select coalesce(jsonb_object_agg(key, value), '{}'::jsonb) into cfg from public.app_config;
  select coalesce((select usd from public.ai_spend_daily where day = d), 0) into spent;
  insert into public.ai_burst(user_id, minute, count) values (p_user, m, 0) on conflict do nothing;
  update public.ai_burst set count = count + 1
   where user_id = p_user and minute = m and count < p_burst returning count into n;
  delete from public.ai_burst where user_id = p_user and minute < m - interval '10 minutes';
  return jsonb_build_object(
    'paused', coalesce((cfg->>'ai_kill_switch')::boolean, false)
              or spent >= coalesce((cfg->>'ai_daily_budget_usd')::numeric, 10),
    'burst_ok', n is not null,
    'paywall_ios', coalesce((cfg->>'paywall_enabled_ios')::boolean, false)
  );
end $$;

create or replace function public.ai_spend_add(p_usd numeric) returns void
language sql security invoker set search_path = '' as $$
  insert into public.ai_spend_daily(day, usd, requests)
  values ((now() at time zone 'Europe/London')::date, greatest(coalesce(p_usd, 0), 0), 1)
  on conflict (day) do update
    set usd = public.ai_spend_daily.usd + excluded.usd,
        requests = public.ai_spend_daily.requests + 1;
$$;

revoke all on function public.ai_gate(uuid, integer) from public, anon, authenticated;
revoke all on function public.ai_spend_add(numeric) from public, anon, authenticated;
grant execute on function public.ai_gate(uuid, integer) to service_role;
grant execute on function public.ai_spend_add(numeric) to service_role;

-- Legacy "ai" / "ai-test" functions (unused since 2026-11-09) still call ai_take: make them obey the
-- kill switch and budget too, so they can't be used to get around the cap. -1 = "limit reached".
create or replace function public.ai_take(p_user uuid, p_kind text, p_limit integer) returns integer
language plpgsql security definer set search_path = '' as $$
declare d date := (now() at time zone 'Europe/London')::date; n int;
begin
  if exists (select 1 from public.app_config where key = 'ai_kill_switch' and value = 'true'::jsonb)
     or coalesce((select usd from public.ai_spend_daily where day = d), 0)
        >= coalesce((select (value #>> '{}')::numeric from public.app_config where key = 'ai_daily_budget_usd'), 10)
  then return -1; end if;
  insert into public.ai_usage(user_id, day, kind, count) values (p_user, d, p_kind, 0)
  on conflict (user_id, day, kind) do nothing;
  update public.ai_usage set count = count + 1
   where user_id = p_user and day = d and kind = p_kind and count < p_limit
   returning count into n;
  return coalesce(n, -1);
end;
$$;
