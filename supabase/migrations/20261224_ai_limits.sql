-- AI daily limits set from the admin panel, no app build or function deploy needed.
-- ai_limit_defaults: per tier (free/premium) per counter; kind '*' = any other AI feature.
-- ai_limit_overrides: one member's own limit for a counter (wins over the tier default, free or premium).
-- ai-feature-test reads ai_limit_for(); if it returns null or fails, the function's built-in limits apply.
create table if not exists public.ai_limit_defaults (
  tier text not null check (tier in ('free','premium')),
  kind text not null check (kind ~ '^([a-z_]{2,30}|\*)$'),
  daily_limit int not null check (daily_limit between 0 and 1000),
  updated_at timestamptz not null default now(),
  primary key (tier, kind)
);
create table if not exists public.ai_limit_overrides (
  user_id uuid not null references auth.users on delete cascade,
  kind text not null check (kind ~ '^[a-z_]{2,30}$'),
  daily_limit int not null check (daily_limit between 0 and 1000),
  updated_at timestamptz not null default now(),
  primary key (user_id, kind)
);
alter table public.ai_limit_defaults enable row level security;
alter table public.ai_limit_overrides enable row level security;
drop policy if exists "coaches manage ai limit defaults" on public.ai_limit_defaults;
create policy "coaches manage ai limit defaults" on public.ai_limit_defaults for all to authenticated
  using (public.is_coach() or public.is_main_admin()) with check (public.is_coach() or public.is_main_admin());
drop policy if exists "coaches manage ai limit overrides" on public.ai_limit_overrides;
create policy "coaches manage ai limit overrides" on public.ai_limit_overrides for all to authenticated
  using (public.is_coach() or public.is_main_admin()) with check (public.is_coach() or public.is_main_admin());
grant select, insert, update, delete on public.ai_limit_defaults, public.ai_limit_overrides to authenticated;

-- today's live values (same as the function's built-in ones)
insert into public.ai_limit_defaults (tier, kind, daily_limit) values
  ('free','chat',10), ('free','food_log',10),
  ('premium','chat',50), ('premium','food_log',50), ('premium','recipe',20), ('premium','makeover',20), ('premium','rewrite',10), ('premium','*',50)
on conflict (tier, kind) do nothing;

create or replace function public.ai_limit_for(p_user uuid, p_kind text, p_premium boolean) returns int
language sql stable security definer set search_path = public as $$
  select coalesce(
    (select daily_limit from public.ai_limit_overrides where user_id = p_user and kind = p_kind),
    (select daily_limit from public.ai_limit_defaults where tier = case when p_premium then 'premium' else 'free' end and kind = p_kind),
    (select daily_limit from public.ai_limit_defaults where tier = case when p_premium then 'premium' else 'free' end and kind = '*'))
$$;
revoke execute on function public.ai_limit_for(uuid, text, boolean) from public, anon, authenticated;
grant execute on function public.ai_limit_for(uuid, text, boolean) to service_role;
