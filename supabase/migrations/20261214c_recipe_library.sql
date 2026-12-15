-- Recipe library (batch 001: 295 photographed recipes). Read-only for members; new batches are rows, no app build.
create table if not exists public.recipe_library (
  id text primary key,
  meal text not null,
  cuisine text,
  diet text,
  data jsonb not null,
  photo text,
  batch text not null,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists recipe_library_active_idx on public.recipe_library (active);
alter table public.recipe_library enable row level security;
revoke insert, update, delete, truncate on public.recipe_library from anon, authenticated;
grant select on public.recipe_library to anon, authenticated;
drop policy if exists "recipe_library read active" on public.recipe_library;
create policy "recipe_library read active" on public.recipe_library
  for select to anon, authenticated using (active);

-- Load batch 001 from the pinned commit (raw GitHub: jsDelivr refuses this repo's JSON, it is over its 50 MB package limit).
-- Remember whether http was already installed, so only an extension this migration created gets dropped.
create temp table _nt_had_http as select exists(select 1 from pg_extension where extname = 'http') as had;
create extension if not exists http with schema extensions;
insert into public.recipe_library (id, meal, cuisine, diet, data, photo, batch)
select r->>'id', r->>'meal', r->>'cuisine', r->>'diet', r,
  'https://cdn.jsdelivr.net/gh/zoistek/DropASize@647b1fc38fddb4461884879362c0dd9b2765c3d7/web/library/photos/' || (r->>'id') || '.jpg',
  '001'
from jsonb_array_elements((select content::jsonb from extensions.http_get(
  'https://raw.githubusercontent.com/zoistek/DropASize/647b1fc38fddb4461884879362c0dd9b2765c3d7/web/library/recipes-001.json'))) r
on conflict (id) do update set meal = excluded.meal, cuisine = excluded.cuisine, diet = excluded.diet,
  data = excluded.data, photo = excluded.photo, batch = excluded.batch;
do $$ begin if not (select had from _nt_had_http) then drop extension if exists http; end if; end $$;
drop table _nt_had_http;
