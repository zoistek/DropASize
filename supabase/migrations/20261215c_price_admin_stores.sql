-- Admin not-priced list also returns the country's stores (for the manual price form).
drop function if exists public.price_admin_unpriced();
create function public.price_admin_unpriced() returns table(country text, item text, seen int, tries int, last_seen timestamptz, stores jsonb)
language sql stable security definer set search_path = public as $$
  select u.country, u.item, u.seen, u.tries, u.last_seen,
    (select jsonb_agg(s.store order by s.sort) from public.price_stores s where s.country = u.country)
  from public.price_unpriced u
  where (public.is_main_admin() or public.is_coach()) and u.country <> '*' order by u.seen desc, u.last_seen desc limit 300
$$;
revoke all on function public.price_admin_unpriced() from public, anon;
grant execute on function public.price_admin_unpriced() to authenticated;
