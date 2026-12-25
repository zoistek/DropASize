-- Monthly AI spending cap per member (Premium: $3 a calendar month, UK time). The AI server adds the cost of every
-- answer to ai_month_spend and stops AI for a capped member once they reach their tier's budget. Coaches are never capped.
-- Budgets live in ai_month_budget so the admin panel can change them without a build or deploy.
create table if not exists public.ai_month_spend (
  user_id uuid not null references auth.users on delete cascade,
  month date not null,
  usd numeric(12,6) not null default 0,
  requests int not null default 0,
  updated_at timestamptz not null default now(),
  primary key (user_id, month)
);
create table if not exists public.ai_month_budget (
  tier text primary key check (tier in ('free','premium')),
  usd numeric(6,2) not null check (usd between 0 and 100),
  updated_at timestamptz not null default now()
);
alter table public.ai_month_spend enable row level security;
alter table public.ai_month_budget enable row level security;
drop policy if exists "coaches read ai month spend" on public.ai_month_spend;
create policy "coaches read ai month spend" on public.ai_month_spend for select to authenticated
  using (public.is_coach() or public.is_main_admin());
drop policy if exists "coaches manage ai month budget" on public.ai_month_budget;
create policy "coaches manage ai month budget" on public.ai_month_budget for all to authenticated
  using (public.is_coach() or public.is_main_admin()) with check (public.is_coach() or public.is_main_admin());
revoke all on public.ai_month_spend, public.ai_month_budget from anon;
grant select on public.ai_month_spend to authenticated;
grant select, insert, update, delete on public.ai_month_budget to authenticated;
insert into public.ai_month_budget (tier, usd) values ('premium', 3.00) on conflict (tier) do nothing;

-- the admin panel's "Used today" reads the real counters (ai_feature_usage), coaches only
drop policy if exists "coaches read ai feature usage" on public.ai_feature_usage;
create policy "coaches read ai feature usage" on public.ai_feature_usage for select to authenticated
  using (public.is_coach() or public.is_main_admin());
grant select on public.ai_feature_usage to authenticated;

-- What a member has left this month; null = no cap (coach, or no budget for their tier).
create or replace function public.ai_month_left(p_user uuid, p_premium boolean) returns numeric
language sql stable security definer set search_path = '' as $$
  select case when exists (select 1 from public.profiles p where p.id = p_user and p.role = 'coach') then null
    else (select b.usd from public.ai_month_budget b where b.tier = case when p_premium then 'premium' else 'free' end)
       - coalesce((select s.usd from public.ai_month_spend s where s.user_id = p_user
                   and s.month = date_trunc('month', now() at time zone 'Europe/London')::date), 0) end
$$;
create or replace function public.ai_month_add(p_user uuid, p_usd numeric) returns void
language sql security definer set search_path = '' as $$
  insert into public.ai_month_spend (user_id, month, usd, requests)
  values (p_user, date_trunc('month', now() at time zone 'Europe/London')::date, greatest(coalesce(p_usd, 0), 0), 1)
  on conflict (user_id, month) do update set usd = public.ai_month_spend.usd + excluded.usd,
    requests = public.ai_month_spend.requests + 1, updated_at = now();
$$;
revoke all on function public.ai_month_left(uuid, boolean), public.ai_month_add(uuid, numeric) from public, anon, authenticated;
grant execute on function public.ai_month_left(uuid, boolean), public.ai_month_add(uuid, numeric) to service_role;

-- lower Premium daily limits so one day can't use up the month
insert into public.ai_limit_defaults (tier, kind, daily_limit) values
  ('premium','chat',30), ('premium','food_log',20), ('premium','recipe',10), ('premium','makeover',10), ('premium','rewrite',5), ('premium','*',15)
on conflict (tier, kind) do update set daily_limit = excluded.daily_limit, updated_at = now();
