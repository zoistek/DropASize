# Tasks 005
- [x] T1 Supabase migration: price_products, price_aliases, store_prices, price_unpriced, price_stores (seeded from the app's country table), RPC price_compare (premium-gated, logs unmatched), admin RPCs.
- [x] T2 Edge function price-refresh (OpenAI, bounded per run, obeys the AI kill switch and daily cap) + hourly pg_cron schedule (`0 * * * *`, set 2026-12-16; it ran every 30 min before); first runs seed from recipe_library.
- [x] T3 App patch 100-price-compare.js: Food "Compare" tab + Lists "Compare prices" + shared result view (store cards, split shop, savings, budget, teaser).
- [x] T4 Admin page Prices section (not-priced list + manual override).
- [x] T5 Tests (savings / split maths), screenshots of new screens only, fix visual issues.
