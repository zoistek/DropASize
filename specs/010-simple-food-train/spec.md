# Spec 010: simpler Food and Train, compare everywhere, every country

Owner brief 2026-12-18 (voice notes, cleaned). Goal: a 5-year-old could use Food and Train.

## Owner decisions (2026-12-18)
1. Meals button: **"Cook with what I have"** ("Tell us what's in your kitchen, we'll make a recipe").
2. Savings are measured against **your usual shop** (Shop → "Same as usual"); if none is set, the dearest shop.
3. Train: **drop "More options"**. History becomes an icon in the Train header; tips and reminders go inside Coach training.
4. Eating out: **6 dishes**, swipe a dish to swap it (with Undo) and a "Show other dishes" link.

## Mobbin references (iOS)
- Alma "Describe your ingredients": one free-text box. https://mobbin.com/screens/d36744a7-6503-4790-b950-050fffb08007
- Cherrypick "Recipes to hand?": type ingredients, one button. https://mobbin.com/screens/ee6224a5-71ec-492a-9cd9-aa7df38f82d8
- Careem grocery "You saved": saving line under the price. https://mobbin.com/screens/3ff7279d-ce52-48ae-a13d-2a40195147db
- foodpanda "Save S$0.52": saving pill under the price. https://mobbin.com/screens/58d6da88-380c-449c-bf92-e28f1087f9fd
- From spec 009: MFP Today, Centr day plan, BitePal swap sheet.

## Requirements
- R1 Meals: remove the More/Fewer toggle and everything behind it. Add "Cook with what I have" and, under it, "Make today's shopping list".
- R2 Cook flow: what do you have at home → which meal → AI recipe sized to that meal's share of the target, using diet, allergies and cuisines. It replaces that meal in Today's plan, for that day only. Tapping it opens the food sheet: meal macros, recipe and Compare prices.
- R3 Unlog: tapping the tick on a logged meal unlogs it and removes it from Today's log. Deleting it on Today un-ticks it on Meals.
- R4 Eating out: 6 dishes that fit the calories left, swipe to swap with Undo, the Recipes-style filters, and a "Find the cheapest meal" button. Result: the dish, where to buy it, its price and the saving.
- R5 Shop: "My day" plans only the meals still left today, using the calories left. Week and family plans give full meals. Compare and cheapest on every result.
- R6 Compare everywhere shows meal macros (not per ingredient), the selected country's shops and currency, and a plain saving line, e.g. "Buy at Aldi and save £3.20 today", or "… this week" for week lists. Never "thanks to our app".
- R7 Remove the Food → Compare sub-tab.
- R8 Recipes: search, one Filter button and the recipe library only.
- R9 Train home: today's workout card and 4 rows. History is in the header.
- R10 Fasting is unchanged.
- R11 Every country the app offers uses its own shops, currency and dishes (the `qe[cc]` country table plus AI per country). Nothing is UK-only.

## Success checks
- SC1 The Meals tab has no More/Fewer toggle. The cook flow replaces the chosen slot, and the day total still matches the target.
- SC2 Tick/untick round-trips between Meals and Today.
- SC3 Eating out shows ≤ 6 dishes; swipe and Undo work; the cheapest sheet names the place and price.
- SC4 After logging 700 kcal, My day's prompt asks only for the remaining meals and the remaining calories.
- SC5 Every compare sheet shows a saving line in the selected country's currency (tested with UK and India).
- SC6 No Compare tab; Recipes shows search, Filter and the list only; Train has no "More options".
- SC7 Tests pass, the startup check is clean, no console errors, screenshots at Android and iPhone sizes.
- Backend change (additive): new `shared_meals` table for share links (migration 20261218_shared_meals.sql). Nothing existing changes. No build until the owner says so.

## Added after review (2026-12-18)
- R12 Eating out: search, "Where to buy" filter (restaurants, takeaways, the country's shops) and one "Find the cheapest meal" button. Only dishes within calories left.
- R13 Every suggested food (Meals, Eating out, Takeaway, Shop, AI recipes) follows the sign-up diet and allergies and today's calories left.
- R14 Train home has a "Start training" button.
- R15 Swipe a meal left (Meals) or a dish (Eating out): it follows the finger, slides out, and Undo brings it back. Swiping your own recipe removes it, with Undo.
- R16 Every AI result in Shop (Picks, Takeaway, My day, Whole day, Week ideas) has "Change" on each item: AI suggests another for the same meal, similar calories, same diet rules. Usage limits come later, once Dipak approves.
- R17 Share: food card, recipe page and shopping lists have Share. It saves a copy and makes a short link (dropasize-drop-as-ize.vercel.app/m/?abc123). People without the app see the meal and a download button (Google Play on Android, App Store on iPhone once it is public).
- SC8 Change replaces only that item and keeps the totals right; Share sends the short link to the phone's share sheet.
