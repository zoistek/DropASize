# 008 Food everywhere: open, price, compare, log

Client brief: every food in the app opens one sheet with full macros, an estimated price, Compare (cheapest shop and the saving) and Log. Meals rebuilt so suggestions fit the calories left and filters work. Eating Out filters. Create your own food and recipes. Revert macros to the AI plan. Train builder check.

## Decisions (owner, 2026-12-17)
1. Estimated price is free for everyone. Compare (per-shop table and savings) stays Premium, as today.
2. Eating Out: keep the UK dish list; other countries get an AI dish list made once and kept on the phone.
3. AI foods ask for full macros (kcal, protein, carbs, fat, fibre, sugar, salt). Older saved items show a dash where data is missing.
4. Three parts. A: food sheet + price/Compare/Log/Save everywhere + Revert macros. B: Meals rebuild + Eating Out filters. C: create food/recipe + Train check.

## Found in the current app
- Meals sizes each slot as a fixed share of the full daily target and ignores food already logged, so the plan does not match calories left.
- The Meals filter only applies to "All recipes"; today's meals ignore it, and Apply jumps away to All recipes.
- Meals shows one recipe per slot; only Swap cycles; no swiping.
- Eating Out shows calories left but dishes do not open, there are no macro/cuisine filters, and the list is UK only.
- Shop tabs (My day, Picks, Takeaway, Week, Saved): AI answers carry only kcal and protein; nothing opens.
- Goals editor overwrites the AI targets with no way back.
- price_compare returns no prices to free users.
- No way to create your own food or recipe.

## Direction (Mobbin, iOS references)
MyFitnessPal food detail and recipe screens (calorie ring, macro columns, full nutrition, one Log button at the bottom) and its My Foods "Create a food"; Noom filter sheet (meal type buttons, calorie and time sliders); NYT Cooking filter chips. Taken as structure only, in DropASize green, Plus Jakarta Sans and white cards.

## User scenarios
- US1 (A): A member taps any food anywhere and sees calories, protein, carbs, fat, fibre, sugar, salt, an estimated price marked as an estimate, and Compare, Log it and Save.
- US2 (A): A Premium member taps Compare and sees every selected shop (or all shops in their country), cheapest first, with the saving; for a recipe, every ingredient and the cheapest basket.
- US3 (A): A member who edited their macros taps Revert and gets the AI targets rebuilt from their profile.
- US4 (B): A member opens Meals and gets the meals still ahead today (by the clock), sized to the calories left; they swipe through options and filters change them.
- US5 (B): A member opens Eating Out and filters dishes by calories, macros and cuisine, from their country.
- US6 (C): A member creates a food or types a recipe; after Save they land in My Recipes with it open, with full macros, price and Compare.
- US7 (C): A member builds their own exercise and workout end to end.

## Acceptance
- SC-1: every food list in Meals, Recipes, Eating Out and all Shop sub-tabs opens the sheet (test counts the entry points).
- SC-2: Meals plan total is within 5% of calories left (or within the meal cap) for test days with 0, 1 and 3 logged items.
- SC-3: every filter changes the shown meals; an impossible filter shows a clear empty state.
- SC-4: Compare maths: cheapest shop and saving match a hand-worked basket.
- SC-5: Revert restores exactly what the profile formula gives.
- SC-6: the app starts with no console errors on Android and iPhone sizes.

## Requirements
- FR-1 One sheet component for all foods; missing values show a dash, never 0.
- FR-2 Every price shows "Estimated price" beside it.
- FR-3 New server function price_estimate (authenticated, any tier) returns an average price per item only; price_compare is unchanged. Applied only with owner OK.
- FR-4 Log it writes the same food-log entry shape used today (name, kcal, p, c, f, fiber, sugar, salt, slot).
- FR-5 Save adds the food to your saved recipes (ai-recipes) with full macros; every food in Shop > Saved builds opens the sheet.
- FR-6 Nothing existing is removed; Android must not break; old saved data still loads.
