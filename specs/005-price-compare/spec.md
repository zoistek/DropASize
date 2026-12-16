# 005 Price comparison (2026-12-15)

## Decisions (user)
- Prices are AI ESTIMATES (no paid feed, no scraping), labelled "Estimated" on every price screen.
- Launch in all 12 sign-up countries; stores come from the app's existing country table (grocery stores only, no rapid/delivery apps).
- Premium feature: free users see a blurred teaser + upgrade (server-enforced).
- "Usual store" is asked on the first compare, remembered, changeable.
- Shopping list result leads with ranked store cards + a "Split your shop" card.

## Requirements
- FR-1 Food gets a "Compare" tab: add/remove items, country (defaults to sign-up country, changeable), stores (none picked = all), people 1–20, optional budget, Compare.
- FR-2 Result: stores ranked by basket total, cheapest highlighted, potential savings vs usual store: Weekly, Monthly average, Six months, Annual projection (assumes this is the weekly shop). Clear "Estimated prices, not live shop prices" warning.
- FR-3 Every saved shopping list (Food → Lists) gets "Compare prices": pick stores or "All stores", then the same result view (no people multiplier; the list is already sized).
- FR-4 Result is not a table: ranked store cards (tap to expand that store's items with cheapest-item badges) + "Split your shop" (best 2-store split and extra saving) + budget fit.
- FR-5 Items without a price show "Not priced yet" and are excluded fairly (store totals only cover items priced everywhere compared; count shown).
- FR-6 Data: canonical products + aliases (ingredient → product) + store prices per country/store with updated date. Unmatched items are logged.
- FR-7 Automatic job (hourly cron, bounded work per run): AI links logged items to canonical products (new ones created), then refreshes prices older than 7 days, one country batch at a time. Seeds itself from recipe_library ingredients.
- FR-8 Admin page: "Prices" section listing not-priced items and allowing a manual price per store (admin override, never overwritten by AI).
- FR-9 Backward compatible: new tables/RPCs/function only; old app versions untouched; no change to existing AI limits.

## Rules
- Brand: #5DBC01 / #0E351D, Plus Jakarta Sans, white cards on #F3F6F1. design-taste-frontend app-screen rules. Mobbin references for the result layout.
- Android must never break. No builds without the user's OK. Screenshot only the new screens (360 Android + 390 iPhone).
