-- Short share links: a member saves a meal / list snapshot; anyone with the 6-letter id can read it (page /m/?id).
create table if not exists public.shared_meals (
  id text primary key check (id ~ '^[a-z0-9]{6}$'),
  kind text not null check (kind in ('food','list')),
  data jsonb not null check (octet_length(data::text) <= 32000),
  owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.shared_meals enable row level security;
create policy "members share their own" on public.shared_meals for insert to authenticated with check (owner = (select auth.uid()));
create policy "anyone with the link can read" on public.shared_meals for select to anon, authenticated using (true);
create policy "owners delete their own" on public.shared_meals for delete to authenticated using (owner = (select auth.uid()));
create index if not exists shared_meals_owner_idx on public.shared_meals(owner);
revoke all on public.shared_meals from anon, authenticated;
grant select on public.shared_meals to anon, authenticated;
grant insert (id, kind, data), delete on public.shared_meals to authenticated;

-- Review fix: nobody can list the table. A link opens one share through this function (no owner id returned).
alter table public.shared_meals drop constraint if exists shared_meals_data_check;
alter table public.shared_meals add constraint shared_meals_data_check check (octet_length(data::text) <= 32000);
drop policy if exists "anyone with the link can read" on public.shared_meals;
create policy "owners read their own" on public.shared_meals for select to authenticated using (owner = (select auth.uid()));
revoke select on public.shared_meals from anon, authenticated;
create or replace function public.get_shared_meal(p_id text)
returns table(kind text, data jsonb) language sql stable security definer set search_path = '' as $$
  select s.kind, s.data from public.shared_meals s where s.id = p_id and p_id ~ '^[a-z0-9]{6}$'
$$;
revoke all on function public.get_shared_meal(text) from public;
grant execute on function public.get_shared_meal(text) to anon, authenticated;

-- owners can withdraw one share by id: DELETE ... WHERE id = $1 needs SELECT on the columns it filters on.
-- RLS ("owners read their own") still limits this to the owner's own rows; anon stays without any read.
grant select (id, owner) on public.shared_meals to authenticated;
