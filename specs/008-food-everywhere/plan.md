# 008 plan

Same build path as 003 to 007: numbered patches in tools/redesign/ applied to web/index.html, then web/build.js. Tests in tools/tests/. Screenshots with the scratch harness, edited tabs only.

## Part A (patch 105)
- `NtFoodSheet` + `ntOpenFood(food)`: one host mounted once at app level listens for an `nt-food` event, so any list can open a food without new state. Food shape: `{n, k, p, c, f, fib, sug, salt, serv, ing, slot, src}`; missing values are null and show a dash.
- Sheet: calorie ring with protein/carbs/fat columns (MyFitnessPal structure), then fibre, sugar, salt; estimated price line with "Estimated price" note; buttons Compare, Log it, Save.
- Price: `window.ntPriceEst(country, items)` calls the new `price_estimate` RPC; if the RPC is missing (not yet applied) or fails, the price line reads "Price not available yet" and nothing breaks.
- Compare: reuses `NtPriceCompare` with `list={title, sections:[{items}]}`. A single food sends its own name; a recipe sends its ingredients. Premium gating stays inside NtPriceCompare (free users see its teaser).
- Log it: existing `Yi()` food-log writer with `Qn()` slot. Save: existing `ntSaveAi()`; `ntAiNorm` keeps `fib/sug/salt` (additive).
- Wire-up: Coach meals recipe sheet (adds price + Compare + Save), Recipes detail, Eating Out rows, Shop: My day plan, Picks (shelf picks and whole day), Takeaway picks, Week dinners and recipe, Saved.
- AI prompts in Shop ask for `c, f, fib, sug, salt` too.
- Revert macros: `NtGoals` gets "AI plan" line and "Reset to AI plan" button, from `Mn()` with the profile, then `ntTargetFill`.
- Server: `supabase/migrations/20261217_price_estimate.sql`, a new function only. Applied only with owner OK.

## Part B (patch 106)
Meals day plan rebuilt: slots still ahead by the clock, sized to calories left; swipe row of options per slot; NtRecFilter applied to the day view (meal type, food type, cuisine, time, calories, protein); "Cheapest options" button. Eating Out: filter sheet (calories, protein/macros, cuisine), country dish list via AI for non-UK, cached.

## Part C (patch 107)
Create food and Create recipe (ingredients typed, macros from the food table or AI), Save goes to My Recipes with it open; Compare per ingredient. Train builder end-to-end check.
