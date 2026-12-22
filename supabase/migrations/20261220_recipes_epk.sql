-- Everyday Protein Kitchen: 110 client recipes (R7001-R7100, R7191-R7200) with their own photos, batch 'epk'.
-- The 300 batch-002 recipes have no photo (they show as text cards): hidden, not deleted (active=false; undo: set active=true).
create temp table _nt_had_http as select exists(select 1 from pg_extension where extname = 'http') as had;
create extension if not exists http with schema extensions;
insert into public.recipe_library (id, meal, cuisine, diet, data, photo, batch, meal_types)
select r->>'id', r->>'meal', r->>'cuisine', r->>'diet', r->'data', r->>'photo', 'epk',
  array(select jsonb_array_elements_text(r->'data'->'meal_types'))
from jsonb_array_elements((select content::jsonb from extensions.http_get(
  'https://raw.githubusercontent.com/zoistek/DropASize/cdf28d853feaf48c6017fe1173d517d415ae31b7/recipes-epk/rows.json'))) r
on conflict (id) do update set meal = excluded.meal, cuisine = excluded.cuisine, diet = excluded.diet,
  data = excluded.data, photo = excluded.photo, batch = excluded.batch, meal_types = excluded.meal_types, active = true;
update public.recipe_library set active = false where batch = '002' and photo is null;
do $$ begin if not (select had from _nt_had_http) then drop extension if exists http; end if; end $$;
drop table _nt_had_http;
