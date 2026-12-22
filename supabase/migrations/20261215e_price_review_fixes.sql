-- review fixes: price_compare ignores countries with no stores (no junk in the not-priced queue); admin prices must be >= 0.
create or replace function public.price_compare(p_country text, p_items text[]) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare prem boolean; st jsonb; res jsonb := '[]'::jsonb; it text; pid bigint; pr jsonb; pname text; punit text; upd timestamptz;
begin
  if auth.uid() is null then raise exception 'Please log in.'; end if;
  select coalesce(jsonb_agg(store order by sort), '[]'::jsonb) into st from public.price_stores where country = p_country;
  if st = '[]'::jsonb then return jsonb_build_object('premium', public.is_premium(auth.uid()), 'stores', st, 'items', '[]'::jsonb); end if; -- unknown country: nothing to price, nothing queued
  prem := public.is_premium(auth.uid());
  if not prem then return jsonb_build_object('premium', false, 'stores', st); end if;
  foreach it in array (coalesce(p_items, '{}'::text[]))[1:80] loop
    it := left(btrim(it), 120);
    continue when it = '' or public.price_norm(it) = '';
    pid := public.price_find(it); pr := null; pname := null; punit := null; upd := null;
    if pid is not null then
      select name, unit into pname, punit from public.price_products where id = pid;
      select jsonb_object_agg(store, price), max(updated_at) into pr, upd from public.store_prices where product_id = pid and country = p_country;
    end if;
    if pr is null then
      insert into public.price_unpriced (country, item) values (p_country, public.price_norm(it))
      on conflict (country, item) do update set seen = price_unpriced.seen + 1, last_seen = now();
    end if;
    res := res || jsonb_build_object('q', it, 'product', pname, 'unit', punit, 'prices', pr, 'updated', upd);
  end loop;
  return jsonb_build_object('premium', true, 'stores', st, 'items', res);
end $$;
revoke all on function public.price_compare(text, text[]) from public, anon;
grant execute on function public.price_compare(text, text[]) to authenticated;

create or replace function public.price_admin_set(p_country text, p_item text, p_product text, p_unit text, p_prices jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare pid bigint; k text;
begin
  if not (public.is_main_admin() or public.is_coach()) then raise exception 'Admins only.'; end if;
  insert into public.price_products (name, unit) values (lower(btrim(p_product)), coalesce(nullif(btrim(p_unit),''),'each'))
  on conflict (name) do update set unit = excluded.unit returning id into pid;
  insert into public.price_aliases values (public.price_norm(p_item), pid) on conflict (alias) do update set product_id = pid;
  for k in select jsonb_object_keys(coalesce(p_prices,'{}')) loop
    continue when nullif(p_prices->>k,'') is null or (p_prices->>k)::numeric < 0;
    insert into public.store_prices (country, store, product_id, price, source) values (p_country, k, pid, (p_prices->>k)::numeric, 'admin')
    on conflict (country, store, product_id) do update set price = excluded.price, source = 'admin', updated_at = now();
  end loop;
  delete from public.price_unpriced where country = p_country and item = public.price_norm(p_item);
end $$;
