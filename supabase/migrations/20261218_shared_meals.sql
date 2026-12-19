-- Short share links: a member saves a meal / list snapshot; anyone with the 6-letter id can read it (page /m/?id).
create table if not exists public.shared_meals (
  id text primary key check (id ~ '^[a-z0-9]{6}$'),
  kind text not null check (kind in ('food','list')),
  data jsonb not null check (octet_length(data::text) <= 12000),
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
