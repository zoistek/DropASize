-- Helpers for the price-refresh edge function (service role only). Name cleaning stays in SQL (price_norm).
-- Items still unmatched: drops ones that now match a product, bumps tries, returns the rest.
create or replace function public.price_job_pending(n int) returns setof text language plpgsql security definer set search_path = public as $$
declare a text[];
begin
  delete from public.price_unpriced u where public.price_find(u.item) is not null;
  select array_agg(item) into a from (select u.item from public.price_unpriced u where u.tries < 3 group by u.item order by min(u.tries), max(u.seen) desc limit n) q;
  update public.price_unpriced set tries = tries + 1 where item = any (coalesce(a, '{}'));
  return query select unnest(coalesce(a, '{}'));
end $$;
-- rows: [{item, product, unit}] -> product + alias; matched items leave the not-priced list
create or replace function public.price_job_link(rows jsonb) returns int language plpgsql security definer set search_path = public as $$
declare r jsonb; pid bigint; k int := 0;
begin
  for r in select * from jsonb_array_elements(coalesce(rows,'[]')) loop
    continue when nullif(btrim(r->>'product'),'') is null or public.price_norm(r->>'item') = '';
    insert into public.price_products (name, unit) values (left(lower(btrim(r->>'product')),80), left(coalesce(nullif(btrim(r->>'unit'),''),'each'),40))
    on conflict (name) do update set name = excluded.name returning id into pid;
    insert into public.price_aliases values (public.price_norm(r->>'item'), pid) on conflict (alias) do nothing;
    insert into public.price_aliases values (public.price_norm(r->>'product'), pid) on conflict (alias) do nothing;
    delete from public.price_unpriced where item = public.price_norm(r->>'item');
    k := k + 1;
  end loop;
  return k;
end $$;
-- The country with the biggest backlog and up to n of its products that are missing a store price or older than 7 days.
create or replace function public.price_job_stale(n int) returns jsonb language sql security definer set search_path = public as $$
  with need as (
    select s.country, p.id, p.name, p.unit from public.price_products p cross join (select distinct country from public.price_stores) s
    where (select count(*) from public.store_prices sp where sp.product_id = p.id and sp.country = s.country)
            < (select count(*) from public.price_stores x where x.country = s.country)
       or exists (select 1 from public.store_prices sp where sp.product_id = p.id and sp.country = s.country and sp.source = 'ai' and sp.updated_at < now() - interval '7 days')),
  c as (select country from need group by country order by count(*) desc limit 1)
  select case when (select country from c) is null then null else jsonb_build_object(
    'country', (select country from c),
    'currency', (select currency from public.price_stores where country = (select country from c) limit 1),
    'stores', (select jsonb_agg(store order by sort) from public.price_stores where country = (select country from c)),
    'products', (select jsonb_agg(jsonb_build_object('id', id, 'name', name, 'unit', unit)) from (select id, name, unit from need where country = (select country from c) order by random() limit n) q)) end
$$;
-- rows: [{id, p:{store: price}}]; admin prices are never overwritten
create or replace function public.price_job_save(p_country text, rows jsonb) returns int language plpgsql security definer set search_path = public as $$
declare r jsonb; k text; v numeric; n int := 0;
begin
  for r in select * from jsonb_array_elements(coalesce(rows,'[]')) loop
    continue when not exists (select 1 from public.price_products where id = case when coalesce(r->>'id','') ~ '^[0-9]{1,15}$' then (r->>'id')::bigint end);
    for k in select jsonb_object_keys(coalesce(r->'p','{}')) loop
      continue when not exists (select 1 from public.price_stores where country = p_country and store = k);
      v := case when jsonb_typeof(r->'p'->k) = 'number' then (r->'p'->>k)::numeric end;
      continue when v is null or v <= 0 or v > 100000;
      insert into public.store_prices (country, store, product_id, price, source) values (p_country, k, (r->>'id')::bigint, round(v, 2), 'ai')
      on conflict (country, store, product_id) do update set price = excluded.price, updated_at = now() where store_prices.source = 'ai';
      n := n + 1;
    end loop;
  end loop;
  return n;
end $$;
revoke all on function public.price_job_pending(int), public.price_job_link(jsonb), public.price_job_stale(int), public.price_job_save(text, jsonb) from public, anon, authenticated;
grant execute on function public.price_job_pending(int), public.price_job_link(jsonb), public.price_job_stale(int), public.price_job_save(text, jsonb),
  public.price_norm(text), public.price_find(text) to service_role;
