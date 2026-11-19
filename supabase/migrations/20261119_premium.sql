-- Premium status, filled by the revenuecat-webhook function (RevenueCat tells us who paid on Google Play).
-- Apps read their own row only; nothing but the service role can write it, so the app can never grant itself Premium.
create table if not exists public.premium_status (
  user_id uuid primary key references auth.users(id) on delete cascade,
  premium boolean not null default false,
  expires_at timestamptz,
  -- manual = set by hand (testers, Google's store reviewers). The webhook never changes these rows.
  manual boolean not null default false,
  event_ms bigint not null default 0,
  updated_at timestamptz not null default now()
);
alter table public.premium_status enable row level security;
drop policy if exists "own premium read" on public.premium_status;
create policy "own premium read" on public.premium_status for select to authenticated using ((select auth.uid()) = user_id);

create or replace function public.is_premium(p_user uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select s.premium and (s.expires_at is null or s.expires_at > now())
                   from public.premium_status s where s.user_id = p_user), false)
$$;
revoke all on function public.is_premium(uuid) from public, anon, authenticated;
grant execute on function public.is_premium(uuid) to service_role;

-- The app asks this right after a purchase, to wait until the server knows.
create or replace function public.my_premium() returns boolean
language sql stable security definer set search_path = '' as $$
  select public.is_premium((select auth.uid()))
$$;
revoke all on function public.my_premium() from public, anon;
grant execute on function public.my_premium() to authenticated;
