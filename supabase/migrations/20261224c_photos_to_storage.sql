-- Point recipe library photos at Supabase Storage instead of the GitHub repo, so the repo can go private.
-- Run only after every file is copied to recipe-images/library/.
update public.recipe_library
set photo = 'https://jzctsfvowmuowfxaiayy.supabase.co/storage/v1/object/public/recipe-images/library/' || regexp_replace(photo, '^.*/', '')
where photo ~ '^https://(raw\.githubusercontent\.com|cdn\.jsdelivr\.net/gh)/zoistek/DropASize';
