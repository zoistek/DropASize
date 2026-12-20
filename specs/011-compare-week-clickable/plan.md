# Implementation Plan: Compare, week and clickable food fixes

**Branch**: `feature/mirror-food-polish` | **Date**: 2026-12-20 | **Spec**: [spec.md](spec.md)

## Summary

Five page-only changes, made as new patches (`tools/redesign/118-*.js` and up) on top of 110–117:

- Shop rows in the meal compare open a breakdown.
- Every shop row gets a Nearest link.
- A new simple Week tab, built from one AI call.
- A search box on Meals.
- A sweep so every food row opens the food sheet.

No native change is needed. External `https:` links already open in the phone's own apps (App.js `onShouldStartLoadWithRequest`). No backend change.

## Technical Context

**Language/Version**: browser JS (React UMD, `h`/`ce` = `React.createElement`), patched into `web/index.html` by `tools/redesign/apply.js`

**Primary Dependencies**: none new. Reuse:
- `Re` (AI, "shop" allowance)
- `ntOpenFood`
- `NtMealCompare` (109)
- `NtPriceCompare` (100)
- `NtCheapSheet` (112)
- `NtAiSwap` (116)
- `ntDietOk`, `ntAllergyNow`, `Ee`, `te`/`ee`

**Storage**: phone storage (`te`/`ee`), keys `nt:meal-prices` (cache) and new `week-plan`

**Testing**:
- `tools/tests/*.test.js`, with a new `week-compare.test.js` for the pure helpers
- Playwright harness in `scratchpad/shots` for before/after shots

**Target Platform**: the same WebView page on Android and iPhone

**Constraints**:
- 360 px wide screens
- Android looks don't change outside these screens
- old app builds keep working (nothing server-side changes)

## Constitution Check

| Principle | Status |
|---|---|
| I. One App, Two Phones | Pass. Page-only change, identical on both. |
| II. Android Never Breaks | Pass. No native or backend change; tests must pass. |
| III. Store Approval Ready | Pass. No new permission; Maps opens as an external link; AI notice kept. |
| IV. Private By Default | Pass. No location is read; Google Maps does "near me" itself. |
| V. Small, Tested Changes | Pass. Reuses existing components; new pure helpers get a test. |

Gates before build: tests pass, `node web/build.js` succeeds, CodeRabbit review, before/after shown to the user.

## Design (backed by Mobbin)

| Screen | Decision | References (iOS) |
|---|---|---|
| Meals search | Full-width search field on top, filter chips under it, results list below | [Noom](https://mobbin.com/screens/99817269-341f-4d2d-bf05-17162018a65b), [Lifesum](https://mobbin.com/screens/9473c697-fd5a-49d4-8041-ad1796473435), [Recime](https://mobbin.com/screens/79a1f733-45f7-4599-84d0-2d673cfd9acc), [NYT Cooking](https://mobbin.com/screens/67458ec7-db2f-4a6c-a9fd-21a1d3fe39f8) |
| Week plan | Day heading, then one row per meal with a small slot label (BREAKFAST / LUNCH…) over the dish name and kcal; one big primary button | [Wabi](https://mobbin.com/screens/a6147a60-54d3-46a6-9e80-4a6949846227), [BitePal](https://mobbin.com/screens/6fe19c81-cca8-4b7a-a83c-924360c77685), [Crouton](https://mobbin.com/screens/8152dc30-0ed1-43b2-bad3-e2d5783dc246) |
| Shop rows + Nearest | Each store row has a secondary "Get directions" style button beside its main action | [Warby Parker](https://mobbin.com/screens/81c37570-e493-44f0-8805-2b7fad927f7e), [Crate & Barrel](https://mobbin.com/screens/c50d12ea-1a47-48a6-863f-c4d6f3f6cc66), [Honest Greens](https://mobbin.com/screens/5a6a205f-82d7-4fc2-b025-992f2fd8c3aa) |
| Shop breakdown | Tap row expands an item list under it (the house pattern already used by shopping-list compare) | existing `NtPriceCompare` (100); [Swiggy list results](https://mobbin.com/screens/70012bf5-fa9b-4d18-ab22-bf26b455c82f) |

App-screen rules (design-taste-frontend):
- Brand colours and Plus Jakarta Sans only; no new icon set.
- Quiet borders; one primary button per screen.
- Tap targets of at least 44 px; real numbers that add up.

## Changes by file

1. **`118-shop-breakdown.js`** (spec US1 + US4)
   - `NtMealCompare`: the cook-it prompt also asks for `lines:[{t,price}]` per shop.
   - Each shop total = the sum of its lines; a line with no price shows "Not found" and is left out of the total, with a note.
   - Rows become expandable buttons:
     - cook-it: ingredient lines and the total;
     - ready-made: the item name and price.
   - The disclaimer text becomes "Prices are estimates and may differ in store."
   - New `ntNearest(shop)` makes an `<a>` link to `https://www.google.com/maps/search/?api=1&query=<shop> near me`. It is added to the rows of `NtMealCompare`, `NtPriceCompare` and `NtCheapSheet` (beside the place name).
   - The cache key gets a version bump so the old cached rows with no lines are not reused.
2. **`119-week-simple.js`** (US2)
   - The old two `t==="weekshop"` blocks are switched off.
   - `NtWeekPlan({diet,shop,setShop})` is rendered in their place:
     - shop choice (the existing `NtChoice` + `ntShopOptions`);
     - People (presets + custom number up to 20, existing `NtServ`);
     - Days chips 1–7;
     - "Make my week".
   - One AI call returns `{days:[{items:[{slot,n,k,p,c,f,ing:[[t,qty]],steps}]}]}`.
   - Every item is checked with `ntDietOk` and kcal against the daily target split (25/30/35/10 %). A failing item is shown with Change pre-armed.
   - Rows open `ntOpenFood`. `NtAiSwap` handles Change.
   - Saved with `te("week-plan")`.
   - "Compare cheapest options" opens `NtMealCompare` with the whole week's ingredients × people and `chosen:shop`. Its hero says: "You chose X. This week costs £A there. At Y it's £B, so you'd save £C." Otherwise it says "X is already the cheapest."
3. **`120-meals-search.js`** (US5)
   - A search input above the `We` filter row on the Meals day view.
   - When it has text, a results list (name or ingredient match across all slots, keeping diet + filters) replaces the plan.
   - Rows open the food sheet.
   - An empty state has a "Clear search" button.
4. **`121-tap-every-food.js`** (US3)
   - A sweep of Shop Picks/Takeaway/Whole day/My day rows.
   - Any row that shows a food name and is not already a tap target gets `onClick: ntOpenFood(...)`.
5. **Tests**:
   - `tools/tests/meal-compare.test.js`: line-sum totals, saving message, week prompt slot count, Nearest URL encoding.
   - Extend `simplify-009.test.js` with string asserts.

## Project Structure

```text
specs/011-compare-week-clickable/  spec.md plan.md research.md data-model.md quickstart.md tasks.md
tools/redesign/118-shop-breakdown.js 119-week-simple.js 120-meals-search.js 121-tap-every-food.js
tools/tests/meal-compare.test.js
```

## Complexity Tracking

None. No constitution violations.
