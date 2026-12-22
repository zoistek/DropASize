# Feature: Calm polish (whole app)

**Status**: Draft · **Created**: 2026-12-13 · **Branch**: feature/mirror-food-polish

## Goal
Make DropASize look professional and simple on Android and iPhone, the way Lifesum and Noom do: one clear thing per card, lots of space, short words. Fix the cramped Food, Recipes and Coach's meals screens. No features removed.

## References (Mobbin, iOS)
- Lifesum diary: one big number, meal rows = icon + title + one grey line + round "+".
- Lifesum recipes: 2-column cards, picture on top, name + kcal only, heart.
- Noom today: big heading, one fact per card, plenty of space.

## Requirements
- FR-1 Cards: white, rounded, no outline borders; one title, at most one short grey line.
- FR-2 Helper text: at most one short line under a heading; longer text removed or moved to detail.
- FR-3 No repeated banners: the shop/country line shows only in Shop.
- FR-4 Coach's meals: card = icon tile, meal label, title, "kcal · protein" line, round add button; tap opens recipe; Swap stays, smaller.
- FR-5 Recipes: no per-card "Protein-packed" badge, no section subtitles.
- FR-6 Shop: country & supermarkets collapse to one row with Change; usage-limit sentence removed.
- FR-7 Picture slot kept on recipe/meal cards so AI food photos can replace icons later (no photos this round).
- FR-8 Takeaway restaurant search: a free account sees "Upgrade to Premium…" and the paywall, never "AI service error (402)".
- FR-9 Android WebView props unchanged (crash fix from 1.0.20 code 22 stays).

## Success criteria
- SC-1 Side-by-side before/after of 8 main screens approved by the user before any build.
- SC-2 All tests in tools/tests pass; all-screens run has no new failures or console errors.
- SC-3 AI features answer (coach chat, food log, recipe, takeaway search on Premium).

## Out of scope
- AI food photos (user will generate with AI Studio before the next build).
- Navigation or feature changes.
