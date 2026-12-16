# 006 Recipe filters

Dipak wants every recipe filterable by cuisine, meal type, nutrition, diet, allergies and cooking time.
His reference is a single wall of tag chips; ours does the same job in a grouped sheet.

## Decisions (2026-12-15)
- Access: everyone (not Premium).
- Empty options: every option is shown; options with 0 recipes are greyed with "0" and light up as recipes are added.
- More recipes for empty cuisines/meal types: later, separate task.
- Low-sugar: sugar per serving estimated by AI in the backfill; low-sugar = <= 5 g.

## Direction (Mobbin, iOS)
Bottom sheet with titled groups and a sticky "Show N recipes" button; results get a filter button with a count badge
and a row of removable chips. Seen in HelloFresh, Yazio, Noom (filter sheets) and NYT Cooking, Yazio, HelloFresh (chip row).

## User scenarios
- US1 (member, Recipes): taps Filters, picks Vegetarian and High protein, sees "Show N recipes" update, applies, and sees removable chips above the results.
- US2 (member with a nut allergy): leaves out Nuts; no recipe with nuts, almonds, cashews or peanut butter shows.
- US3 (member, Coach meals): opens Filters from the day view, applies, and lands on All recipes filtered, with counts that match the grid.
- US4 (member, too many filters): gets "No recipes match all of these" and a button that removes the filter blocking the most recipes.

## Acceptance scenarios
- Given a filter would give 0 recipes, when the sheet is open, then that option is greyed with "0" and cannot be tapped.
- Given Pescatarian is on, when a fish-only built-in recipe (e.g. salmon frittata) is checked, then it is shown, and a chicken recipe is not.
- Given Dairy-free is on, when a built-in recipe has paneer or yoghurt in its ingredients, then it is hidden.
- Given the sheet opens, when the member presses Tab, then focus stays inside the sheet, and closing it returns focus to the Filters button.

## Success criteria
- SC-1: tools/tests/recipe-filters.test.js passes (logic, counts, diets, allergens, saved state).
- SC-2: the count on "Show N recipes" always equals the number of recipes shown after Apply (Recipes and Coach meals).
- SC-3: the sheet opens in under 300 ms with 600+ recipes on a mid-range Android phone.
- SC-4: every recipe_library row has tagged_at set after the backfill (rerun until it reports done).

## Requirements
- FR-1 Entry: a "Filters" button beside the Recipes search, with a count badge when filters are on.
- FR-2 Sheet groups, in order: Quick picks, Calories, Meal type, Diet, Nutrition, Cuisine, Cooking time, Allergies.
  Each group collapses; Cuisine has search and "Show more"; Indian sub-regions open under Indian.
- FR-3 Calories: two-thumb range 50-2,000 kcal plus presets (<300, 300-500, 500-700, 700+).
- FR-4 Logic: OR inside Meal type and Cuisine; AND inside Diet and Nutrition (a halal vegan needs both); AND across groups. Leave-outs exclude. Each option shows its live count; 0 = greyed, not tappable.
- FR-5 Sticky footer: "Clear" + "Show N recipes" (live count).
- FR-6 Results: removable chips row above results with "Clear all"; filters remembered per user (storage key "recipe-filters").
- FR-7 Empty result: names the filter to loosen, with a button that removes it.
- FR-8 Same component on Coach meals: a Filters pill in its chip row; applying opens its All recipes grid, filtered (remembered separately as "coach-filters").
- FR-9 Data: new columns on recipe_library only (region, meal_types text[], diets text[], sugar numeric, tagged_at).
  Nutrition flags are computed in the app from kcal/protein/carbs/fat/fibre/sugar. Old app versions are untouched.
- FR-10 Backfill: one-off AI job tags region, meal_types, diets and sugar; strict diets (Jain, Halal; Swaminarayan,
  No onion & garlic) only when the ingredients prove it. Unsure = no tag.

## Nutrition rules (per serving)
- High-protein: protein kcal >= 30% of kcal. Low-carb: carbs <= 20 g. Low-sugar: sugar <= 5 g. High-fibre: fibre >= 6 g.
- Macro-balanced: protein 20-35%, carbs 35-55%, fat 20-35% of kcal. Weight management: <= 500 kcal and high-protein or high-fibre.
- Dessert variants = the same rule on recipes whose meal type is Desserts.

## Notes
- Jain and Halal need the AI tag on tagged rows; Vegetarian/Vegan/Pescatarian/Non-veg, Dairy-free, Gluten-free, No onion & garlic and Swaminarayan come from ingredients + allergens (the AI once tagged a naan dish gluten-free).
- Tagging job: supabase/functions/recipe-tag (re-runnable, tags up to 25 rows with tagged_at null per call, obeys the AI kill switch and daily cap).
  After adding recipes, call it repeatedly until it returns `{"done":true}`. If a call reports `tagged` lower than `of`, or fails, check the function logs before calling again.
