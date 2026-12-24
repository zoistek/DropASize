# 005 Price comparison (2026-12-15)

## Decisions (user)
- Prices are AI ESTIMATES (no paid feed, no scraping), labelled "Estimated" on every price screen.
- Launch in all 12 sign-up countries; stores come from the app's existing country table (grocery stores only, no rapid/delivery apps).
- Premium feature: free users see a blurred teaser + upgrade (server-enforced).
- "Usual store" is asked on the first compare, remembered, changeable.
- Shopping list result leads with ranked store cards + a "Split your shop" card.

## User scenarios
- US1 (Premium member, Compare tab): adds "milk, eggs, rice", keeps UK and Tesco as usual shop, taps Compare. Sees shops cheapest first, the weekly saving against Tesco, and a split-shop card when two shops beat one by 3% or more.
- US2 (Premium member, saved list): opens a saved shopping list, taps "Compare prices", picks shops or All shops, gets the same result without the people multiplier.
- US3 (Free member): taps Compare and sees a blurred example with "See Premium"; the server returns no prices.
- US4 (Coach): opens admin Prices, sees items members compared that have no price, sets a manual price or dismisses the item.

## Acceptance scenarios
- Given no usual shop is chosen, when Compare runs, then the member is asked for one and no saving is shown against any other shop.
- Given an item has no price in a shop being compared, when results show, then the item is listed as "not priced yet" and left out of every total.
- Given the member changes country or items while a compare is running, when the old answer arrives, then it is ignored.
- Given a coach saved a manual price, when the AI job runs, then that price is not overwritten and the product's pack size is unchanged.
- Given the AI kill switch is on or the daily budget is spent, when the price job runs, then it makes no OpenAI call.

## Success criteria
- SC-1: tools/tests/price-compare.test.js passes (ranking, weekly saving vs usual shop, no saving without a usual shop, split shop, pack counts).
- SC-2: a 10-item UK list returns a result in under 3 seconds on 4G (one RPC, no AI call while the member waits).
- SC-3: the job prices every product it links for all 12 countries within 7 days, at no more than one run per hour.
- SC-4: 0 price requests from free accounts return prices (server-enforced).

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
