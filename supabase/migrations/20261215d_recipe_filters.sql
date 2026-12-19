-- spec 006: recipe filter tags. New nullable columns only, so older app versions are unaffected.
alter table public.recipe_library
  add column if not exists region text,           -- finer cuisine (e.g. Punjabi, Greek, Lebanese); null = only the broad cuisine
  add column if not exists meal_types text[],     -- Breakfast, Lunch, Dinner, Snacks, Desserts, Smoothies & shakes, Soups & salads, Family meals, Meal prep
  add column if not exists diets text[],          -- diets the recipe is proven safe for (strict ones only when the ingredients prove it)
  add column if not exists sugar numeric,         -- g per serving, AI estimate
  add column if not exists tagged_at timestamptz;
