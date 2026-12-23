-- 005 Price comparison: AI-estimated grocery prices per country/store. New objects only (backward compatible).
-- Members read prices only through price_compare() (premium-gated). The price-refresh edge function (service role) fills them.
create extension if not exists pg_trgm with schema extensions;
create extension if not exists pg_net with schema extensions;
create extension if not exists pg_cron;

create table if not exists public.price_stores (country text not null, store text not null, sort int not null default 0, currency text not null, primary key (country, store));
create table if not exists public.price_products (id bigserial primary key, name text not null unique, unit text not null default 'each', created_at timestamptz not null default now());
create table if not exists public.price_aliases (alias text primary key, product_id bigint not null references public.price_products on delete cascade);
create table if not exists public.store_prices (
  country text not null, store text not null, product_id bigint not null references public.price_products on delete cascade,
  price numeric(10,2) not null check (price >= 0), source text not null default 'ai' check (source in ('ai','admin')),
  updated_at timestamptz not null default now(), primary key (country, store, product_id));
-- items nobody could match yet; country '*' = seed items (recipe ingredients, staples)
create table if not exists public.price_unpriced (country text not null, item text not null, seen int not null default 1,
  tries int not null default 0, last_seen timestamptz not null default now(), primary key (country, item));
create index if not exists price_aliases_trgm on public.price_aliases using gin (alias extensions.gin_trgm_ops);
alter table public.price_stores enable row level security;
alter table public.price_products enable row level security;
alter table public.price_aliases enable row level security;
alter table public.store_prices enable row level security;
alter table public.price_unpriced enable row level security;
revoke all on public.price_stores, public.price_products, public.price_aliases, public.store_prices, public.price_unpriced from anon, authenticated;

insert into public.price_stores (country, store, sort, currency) values
('uk','Tesco',0,'£'),
('uk','Aldi',1,'£'),
('uk','Sainsbury''s',2,'£'),
('uk','Lidl',3,'£'),
('uk','Asda',4,'£'),
('uk','Morrisons',5,'£'),
('uk','Iceland',6,'£'),
('uk','M&S Food',7,'£'),
('uk','Waitrose',8,'£'),
('uk','Co-op',9,'£'),
('in','DMart',0,'₹'),
('in','Reliance Fresh',1,'₹'),
('in','Star Bazaar',2,'₹'),
('in','Local kirana',3,'₹'),
('in','BigBasket',4,'₹'),
('in','JioMart',5,'₹'),
('us','Trader Joe''s',0,'$'),
('us','Ralphs (Kroger)',1,'$'),
('us','Whole Foods',2,'$'),
('us','Target',3,'$'),
('us','Walmart',4,'$'),
('us','Costco',5,'$'),
('us','Amazon Fresh',6,'$'),
('au','Woolworths',0,'A$'),
('au','Coles',1,'A$'),
('au','Aldi',2,'A$'),
('au','IGA',3,'A$'),
('au','Harris Farm',4,'A$'),
('au','Costco',5,'A$'),
('nz','Woolworths NZ',0,'NZ$'),
('nz','New World',1,'NZ$'),
('nz','PAK''nSAVE',2,'NZ$'),
('nz','FreshChoice',3,'NZ$'),
('ca','Loblaws',0,'C$'),
('ca','No Frills',1,'C$'),
('ca','Sobeys',2,'C$'),
('ca','Metro',3,'C$'),
('ca','Walmart',4,'C$'),
('ca','Costco',5,'C$'),
('ie','Tesco',0,'€'),
('ie','Dunnes Stores',1,'€'),
('ie','SuperValu',2,'€'),
('ie','Aldi',3,'€'),
('ie','Lidl',4,'€'),
('ae','Carrefour',0,'AED'),
('ae','Lulu',1,'AED'),
('ae','Spinneys',2,'AED'),
('ae','Waitrose UAE',3,'AED'),
('sg','FairPrice',0,'S$'),
('sg','Cold Storage',1,'S$'),
('sg','Sheng Siong',2,'S$'),
('sg','RedMart',3,'S$'),
('za','Pick n Pay',0,'R'),
('za','Checkers',1,'R'),
('za','Woolworths',2,'R'),
('za','Shoprite',3,'R'),
('za','Spar',4,'R'),
('ke','Naivas',0,'KSh'),
('ke','Carrefour',1,'KSh'),
('ke','Quickmart',2,'KSh'),
('ke','Chandarana',3,'KSh'),
('ke','Local duka / market',4,'KSh'),
('de','REWE',0,'€'),
('de','EDEKA',1,'€'),
('de','Aldi',2,'€'),
('de','Lidl',3,'€'),
('de','Kaufland',4,'€')
on conflict (country, store) do update set sort = excluded.sort, currency = excluded.currency;

-- "2 x 500g Chicken breast (skinless), diced" -> "chicken breast skinless diced"
create or replace function public.price_norm(t text) returns text language sql immutable set search_path = '' as $$
  select btrim(regexp_replace(regexp_replace(regexp_replace(lower(coalesce(t,'')),
    '\m\d+([.,]\d+)?\s*(x|kg|g|grams?|mg|ml|l|litres?|liters?|cl|oz|lb|lbs|tbsp|tsp|cups?|packs?|tins?|cans?|pcs?|pieces?)?\M', ' ', 'g'),
    '[^a-z ]+', ' ', 'g'), '\s+', ' ', 'g'))
$$;

create or replace function public.price_find(p_item text) returns bigint language sql stable set search_path = public, extensions as $$
  with n as (select public.price_norm(p_item) q)
  select coalesce(
    (select a.product_id from public.price_aliases a, n where a.alias = n.q),
    (select p.id from public.price_products p, n where lower(p.name) = n.q),
    (select a.product_id from public.price_aliases a, n where n.q <> '' and similarity(a.alias, n.q) >= 0.5 order by similarity(a.alias, n.q) desc limit 1))
$$;

create or replace function public.price_compare(p_country text, p_items text[]) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare prem boolean; st jsonb; res jsonb := '[]'::jsonb; it text; pid bigint; pr jsonb; pname text; punit text; upd timestamptz;
begin
  if auth.uid() is null then raise exception 'Please log in.'; end if;
  select coalesce(jsonb_agg(store order by sort), '[]'::jsonb) into st from public.price_stores where country = p_country;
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

-- Admin (coaches / main admins): not-priced list, manual prices (source 'admin' is never overwritten by AI), dismiss.
create or replace function public.price_admin_unpriced() returns table(country text, item text, seen int, tries int, last_seen timestamptz)
language sql stable security definer set search_path = public as $$
  select u.country, u.item, u.seen, u.tries, u.last_seen from public.price_unpriced u
  where (public.is_main_admin() or public.is_coach()) and u.country <> '*' order by u.seen desc, u.last_seen desc limit 300
$$;
create or replace function public.price_admin_set(p_country text, p_item text, p_product text, p_unit text, p_prices jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare pid bigint; k text;
begin
  if not (public.is_main_admin() or public.is_coach()) then raise exception 'Admins only.'; end if;
  insert into public.price_products (name, unit) values (lower(btrim(p_product)), coalesce(nullif(btrim(p_unit),''),'each'))
  on conflict (name) do update set unit = excluded.unit returning id into pid;
  insert into public.price_aliases values (public.price_norm(p_item), pid) on conflict (alias) do update set product_id = pid;
  for k in select jsonb_object_keys(coalesce(p_prices,'{}')) loop
    continue when nullif(p_prices->>k,'') is null;
    insert into public.store_prices (country, store, product_id, price, source) values (p_country, k, pid, (p_prices->>k)::numeric, 'admin')
    on conflict (country, store, product_id) do update set price = excluded.price, source = 'admin', updated_at = now();
  end loop;
  delete from public.price_unpriced where country = p_country and item = public.price_norm(p_item);
end $$;
create or replace function public.price_admin_dismiss(p_country text, p_item text) returns void
language sql security definer set search_path = public as $$
  delete from public.price_unpriced where (public.is_main_admin() or public.is_coach()) and country = p_country and item = p_item
$$;
revoke all on function public.price_admin_unpriced(), public.price_admin_set(text,text,text,text,jsonb), public.price_admin_dismiss(text,text) from public, anon;
grant execute on function public.price_admin_unpriced(), public.price_admin_set(text,text,text,text,jsonb), public.price_admin_dismiss(text,text) to authenticated;
revoke all on function public.price_norm(text), public.price_find(text) from public, anon, authenticated;

-- Seed: every recipe-library ingredient + common staples; the job links them to products and prices them.
insert into public.price_unpriced (country, item)
select distinct '*', public.price_norm(i->>'name') from public.recipe_library r, jsonb_array_elements(r.data->'ingredients') i
where public.price_norm(i->>'name') <> '' on conflict do nothing;
insert into public.price_unpriced (country, item)
select '*', x from unnest(array['milk','semi skimmed milk','eggs','bread','wholemeal bread','butter','cheddar cheese','greek yoghurt','natural yoghurt',
 'chicken breast','chicken thighs','beef mince','lean beef mince','pork chops','lamb mince','salmon fillets','cod fillets','tuna tin','prawns','tofu',
 'rice','basmati rice','pasta','spaghetti','porridge oats','cornflakes','flour','sugar','olive oil','vegetable oil','salt','black pepper',
 'onions','garlic','potatoes','sweet potatoes','carrots','tomatoes','chopped tomatoes tin','cucumber','lettuce','spinach','peppers','mushrooms',
 'broccoli','cauliflower','courgette','frozen peas','sweetcorn tin','baked beans','chickpeas tin','kidney beans tin','lentils','bananas','apples',
 'oranges','grapes','strawberries','blueberries','lemons','avocado','peanut butter','jam','honey','coffee','tea bags','orange juice','water bottle',
 'hummus','tortilla wraps','noodles','soy sauce','stock cubes','frozen mixed vegetables','ice cream','dark chocolate','crisps','mozzarella',
 'cottage cheese','protein bar','almonds','mixed nuts','ham','bacon','sausages','turkey breast','oat milk','soya milk','paneer','ginger','chillies',
 'coriander','basil','curry powder','cumin','paprika','ketchup','mayonnaise','mustard','vinegar','toilet roll','washing up liquid'
]) x on conflict do nothing;

-- Cron: every 30 min the edge function does a small bounded batch (links, then the stalest prices). The key lives in Vault.
select vault.create_secret(encode(extensions.gen_random_bytes(24), 'hex'), 'price_cron_key')
where not exists (select 1 from vault.secrets where name = 'price_cron_key');
create or replace function public.price_cron_ok(k text) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from vault.decrypted_secrets where name = 'price_cron_key' and decrypted_secret = k)
$$;
revoke all on function public.price_cron_ok(text) from public, anon, authenticated;
grant execute on function public.price_cron_ok(text) to service_role;
select cron.unschedule('price-refresh') where exists (select 1 from cron.job where jobname = 'price-refresh');
select cron.schedule('price-refresh', '*/30 * * * *', $c$
  select net.http_post(url := 'https://jzctsfvowmuowfxaiayy.supabase.co/functions/v1/price-refresh',
    headers := jsonb_build_object('Content-Type','application/json','x-cron-key',
      (select decrypted_secret from vault.decrypted_secrets where name = 'price_cron_key')),
    body := '{}'::jsonb, timeout_milliseconds := 140000)
$c$);
