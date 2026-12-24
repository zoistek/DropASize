-- CodeRabbit review fixes (spec 005/006 jobs).
-- 1) Scheduled AI jobs obey the global kill switch and daily spend cap (no member identity needed).
create or replace function public.ai_job_paused() returns boolean
language sql stable security invoker set search_path = '' as $$
  select coalesce((select (value #>> '{}')::boolean from public.app_config where key = 'ai_kill_switch'), false)
      or coalesce((select usd from public.ai_spend_daily where day = (now() at time zone 'Europe/London')::date), 0)
         >= coalesce((select (value #>> '{}')::numeric from public.app_config where key = 'ai_daily_budget_usd'), 10)
$$;
revoke all on function public.ai_job_paused() from public, anon, authenticated;
grant execute on function public.ai_job_paused() to service_role;

-- 2) Pending list: only unmatched items go to the linker; a matched item stays visible to coaches until its country has prices.
create or replace function public.price_job_pending(n int) returns setof text language plpgsql security definer set search_path = public as $$
declare a text[];
begin
  delete from public.price_unpriced u where public.price_find(u.item) is not null
    and (u.country = '*' or exists (select 1 from public.store_prices sp where sp.product_id = public.price_find(u.item) and sp.country = u.country));
  select array_agg(item) into a from (select u.item from public.price_unpriced u where u.tries < 3 and public.price_find(u.item) is null
    group by u.item order by min(u.tries), max(u.seen) desc limit n) q;
  update public.price_unpriced set tries = tries + 1 where item = any (coalesce(a, '{}'));
  return query select unnest(coalesce(a, '{}'));
end $$;

-- 3) Linker only accepts items that are really pending and unmatched; it no longer deletes queue rows (pending() does, once prices exist).
create or replace function public.price_job_link(rows jsonb) returns int language plpgsql security definer set search_path = public as $$
declare r jsonb; pid bigint; k int := 0;
begin
  for r in select * from jsonb_array_elements(coalesce(rows,'[]')) loop
    continue when nullif(btrim(r->>'product'),'') is null or public.price_norm(r->>'item') = '';
    continue when not exists (select 1 from public.price_unpriced u where u.item = public.price_norm(r->>'item'))
               or public.price_find(r->>'item') is not null;
    insert into public.price_products (name, unit) values (left(lower(btrim(r->>'product')),80), left(coalesce(nullif(btrim(r->>'unit'),''),'each'),40))
    on conflict (name) do update set name = excluded.name returning id into pid;
    insert into public.price_aliases values (public.price_norm(r->>'item'), pid) on conflict (alias) do nothing;
    insert into public.price_aliases values (public.price_norm(r->>'product'), pid) on conflict (alias) do nothing;
    k := k + 1;
  end loop;
  return k;
end $$;
revoke all on function public.price_job_pending(int), public.price_job_link(jsonb) from public, anon, authenticated;
grant execute on function public.price_job_pending(int), public.price_job_link(jsonb) to service_role;

-- 4) A coach price never changes an existing product's pack (other shops' prices are for that pack).
create or replace function public.price_admin_set(p_country text, p_item text, p_product text, p_unit text, p_prices jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare pid bigint; k text;
begin
  if not (public.is_main_admin() or public.is_coach()) then raise exception 'Admins only.'; end if;
  insert into public.price_products (name, unit) values (lower(btrim(p_product)), coalesce(nullif(btrim(p_unit),''),'each'))
  on conflict (name) do update set name = excluded.name returning id into pid;
  insert into public.price_aliases values (public.price_norm(p_item), pid) on conflict (alias) do update set product_id = pid;
  for k in select jsonb_object_keys(coalesce(p_prices,'{}')) loop
    continue when nullif(p_prices->>k,'') is null or (p_prices->>k)::numeric < 0;
    insert into public.store_prices (country, store, product_id, price, source) values (p_country, k, pid, (p_prices->>k)::numeric, 'admin')
    on conflict (country, store, product_id) do update set price = excluded.price, source = 'admin', updated_at = now();
  end loop;
  delete from public.price_unpriced where country = p_country and item = public.price_norm(p_item);
end $$;
revoke all on function public.price_admin_set(text,text,text,text,jsonb) from public, anon;
grant execute on function public.price_admin_set(text,text,text,text,jsonb) to authenticated;

-- 5) Price job runs hourly (spec 005 FR-7), not every 30 minutes.
select cron.alter_job((select jobid from cron.job where jobname = 'price-refresh'), schedule := '0 * * * *')
where exists (select 1 from cron.job where jobname = 'price-refresh');
