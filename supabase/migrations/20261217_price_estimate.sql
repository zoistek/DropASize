-- 008: estimated price for every member (free and Premium) on the food sheet.
-- Returns only an average across the country's shops per item: no per-shop prices, so Compare stays Premium.
-- New function only; price_compare is unchanged, so older app versions are not affected.
create or replace function public.price_estimate(p_country text, p_items text[]) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare res jsonb := '[]'::jsonb; it text; pid bigint; est numeric; punit text;
begin
  if auth.uid() is null then raise exception 'Please log in.'; end if;
  if not exists (select 1 from public.price_stores where country = p_country) then
    return jsonb_build_object('items', '[]'::jsonb); -- unknown country: nothing to price, nothing queued
  end if;
  foreach it in array (coalesce(p_items, '{}'::text[]))[1:40] loop
    it := left(btrim(it), 120);
    continue when it = '' or public.price_norm(it) = '';
    pid := public.price_find(it); est := null; punit := null;
    if pid is not null then
      select unit into punit from public.price_products where id = pid;
      select round(avg(price)::numeric, 2) into est from public.store_prices where product_id = pid and country = p_country;
    end if;
    if est is null and public.is_premium(auth.uid()) then -- only Premium (who can Compare) feeds the queue
      insert into public.price_unpriced (country, item) values (p_country, public.price_norm(it))
      on conflict (country, item) do update set seen = price_unpriced.seen + 1, last_seen = now();
    end if;
    res := res || jsonb_build_object('q', it, 'unit', punit, 'est', est);
  end loop;
  return jsonb_build_object('items', res);
end $$;
revoke all on function public.price_estimate(text, text[]) from public, anon;
grant execute on function public.price_estimate(text, text[]) to authenticated;
