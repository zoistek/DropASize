# 004 Client changes (chang.pdf, 2026-12-14)

## Decisions (user)
- Past days: view + edit. AI recipes tab renamed "Made for you". Coach button: solid green "Coach" pill with sparkle. Admin panel: deploy straight to Vercel.

## Requirements
- FR-1 Today: week strip days tappable + calendar icon opens month calendar (signup day → today). Picking a day shows Today for that date (kcal, food, steps/walks, water) and allows editing. Clear "Back to today".
- FR-2 Food > Meals: remove "All recipes" and "Food list" rows.
- FR-3 Recipes: rename "AI recipes" → "Made for you"; give it and "Makeover" a shared tint + border so Makeover results visibly save there.
- FR-4 Custom servings: number input (1–20) beside presets on Recipes (family) and Shop > Week; plans/lists scale to it.
- FR-5 Premium: on any recipe, cross out ingredients → AI rewrites recipe without them → cook mode uses rewrite. 10/day for premium (server-enforced); free sees upgrade.
- FR-6 Meditation voice: prompts much more frequent, no long silences.
- FR-7 Mind: Voice toggle gets proper top gap from header.
- FR-8 Header coach button: stands out (green "Coach" pill). Free 10 chats/day, premium unchanged (server-enforced).
- FR-9 All signup answers saved to Supabase; coach/admin panel shows them per client. Backward compatible.
- FR-10 Today: edit daily kcal + protein/carbs/fat/fibre targets in one tap from the calorie card (free + paid).
- FR-11 Macro bars: distinct colours (protein / carbs / fat / fibre).
- FR-12 Today: water editable directly (+/− and set amount).

## Rules
- Brand: #5DBC01 / #0E351D, Plus Jakarta Sans, white cards on #F3F6F1. App-screen house rules (design-taste-frontend app-screens). Android must never break; backend backward compatible. No builds.
- Verify: screenshot only edited screens.
- FR-13 Diet + allergies from sign-up (halal, vegetarian, vegan, lactose, nuts, gluten…) filter Recipes, Coach meals and all AI recipe output for that account (server-side in AI prompts too). Empty state if nothing matches.
