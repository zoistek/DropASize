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
- Tagging job: supabase/functions/recipe-tag (re-runnable, tags rows with tagged_at null). New recipes need one call to it.
