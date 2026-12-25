# 009 Simplify the app: Meals day plan, Compare everywhere, Train

Client brief: the app must be very simple. Keep every feature, but move the extras off the front screens behind a "More options" row lower down. Inspiration: MyFitnessPal (look and feel, not a copy).

## Decisions (owner, 2026-12-18)
1. Day plan source: recipe database first, scaled to the calorie target; AI only fills a slot when no recipe matches.
2. Meals layout: MyFitnessPal-style calorie bar at the top + Centr-style photo card per meal (Breakfast, Lunch, Dinner, Snack) with a swap icon; "Compare all prices" button at the bottom.
3. Swipe a meal left = instant replacement with similar kcal + Undo toast. The swap icon opens a 3-pick sheet.
4. "Compare all" (whole day) is Premium; free users see a lock and the paywall. Single-meal Compare stays as it is today.
5. Train "Coach training" = the existing Your Formula 6-week plan. "Today's training" = the AI pick.
6. Workout sound: no voice at all and no whistle; only the 1-2-3 counter beeps.
7. Log a workout manually: Cardio (activity, minutes, kcal auto-estimated) or Strength (exercise, sets, reps, kg), like MyFitnessPal's Add Exercise.

## Found in the current app
- Meals suggests meals sized against the wrong total (e.g. a 1,800 kcal breakfast on a 2,500 kcal day) and shows only a few recipes.
- Sign-up cuisine/diet preferences are not used to pick meals.
- Meals has no whole-day price comparison; food tabs (Eating out, Takeaway, Shops, My day, My week, Saved) have no "cheapest" button.
- Train shows many boxes on the main screen.
- Workouts play a whistle and say "Start the exercise." (ntWhistle, ntStart in web/index.html).

## Direction (Mobbin, iOS references)
- MyFitnessPal Today: calorie bar "782 cal / 2,930 · 2,148 left", simple white cards, one list of extras (Water, Weight, Exercise) lower down. https://mobbin.com/screens/e8cac0cb-8702-4d5c-909d-11d2accb606e
- MyFitnessPal Add Exercise sheet: Cardio / Strength / Workout Routines. https://mobbin.com/screens/ea2bb5c8-7734-4fd1-bc9e-b338fb15e8ab
- Centr day meal plan: one photo card per meal with a swap icon and a Shopping list button. https://mobbin.com/screens/718c28d7-fa13-491b-8fa1-f695bc360164
- BitePal "Meals to swap": current meal, recommended picks with kcal, one Swap button. https://mobbin.com/screens/2da55589-9874-4853-a17f-5e02c83b49cc
- Instacart shopping list: one estimated total and savings line at the bottom. https://mobbin.com/screens/eb7106c4-6fb8-4d7c-82f9-3f8eac844fc0
- Owner's Train HTML (DropASize-Train-Workout-Library.html): hero card for today's workout, workout library split by location, focus and level.
Structure only; DropASize green, Plus Jakarta Sans, white cards.

## User scenarios
- US1: A member opens Meals and sees today's 4 meals in their cuisine; the 4 add up to their daily target.
- US2: A member applies filters (e.g. Indian + High calorie); today's 4 meals are replaced with matching recipes, still on target.
- US3: A member swipes a meal away and gets a similar-calorie replacement, with Undo; or taps swap and picks from 3.
- US4: A member taps a meal and gets recipe, Cook mode, Make shopping list, Compare (price, ingredients, macros), Save, and links to saved recipes and saved shopping lists.
- US5: A Premium member taps "Compare all prices" and sees the day's total per shop, cheapest first, and the saving. Ready-made food shows the cheapest restaurant/shop; cooked food prices the ingredients.
- US6: On Eating out, Takeaway and Shops, "Cheapest" shows the cheapest meal that fits the calories left today.
- US7: On My day, My week, Saved and the day plan, "Compare all" prices the whole day together.
- US8: A member opens Train and sees only 5 items: Today's training, Coach training, Make your own workout, Log a workout manually, Workout library.
- US9: The Workout library lists everything else (Gym, Home, Chair, Low impact, Menopause, by focus) in clear sections.
- US10: During a workout the member hears only the 1-2-3 beeps.

## Acceptance
- SC-1: day plan total is within 5% of the daily target for targets 1,400 / 2,000 / 2,500 / 3,200 kcal; no single meal is over 40% of the target.
- SC-2: with a cuisine set at sign-up, at least 3 of 4 meals match it when the database has matches.
- SC-3: every filter combination changes today's meals or shows a clear empty state.
- SC-4: swipe replaces within ±15% kcal of the old meal; Undo restores it.
- SC-5: Compare-all maths: per-shop totals and the cheapest shop match a hand-worked day.
- SC-6: Train main screen has exactly 5 entries; every old workout type is reachable from the library.
- SC-7: no speech and no whistle during a workout; the beeps still play.
- SC-8: app starts with no console errors at Android and iPhone sizes; startup check passes.

## Requirements
- FR-1 Nothing existing is removed; extras move behind "More options".
- FR-2 Plan uses the signed-up profile (target kcal, diet, cuisine, allergies); allergens are never suggested.
- FR-3 Day plan is kept per date on the phone so it does not change on each open.
- FR-4 Prices always show "Estimated".
- FR-5 Compare-all reuses the existing price estimate cache and shop prompt; Premium gate is the existing one.
- FR-6 Manual workout saves to the existing workout history shape.
- FR-7 Android must not break; old saved data still loads; backend unchanged.
