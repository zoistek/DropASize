# Tasks: Compare, week and clickable food fixes

**Input**: specs/011-compare-week-clickable/ (spec, plan, research, data-model, quickstart)

## Phase 1: Setup

- [X] T001 Take "before" shots of the Meals top, the meal compare sheet, the Week inputs and the eating-out compare, using the harness in scratchpad/shots
- [X] T002 Confirm the clean rebuild works from bak-110: run apply.js, then build.js, then the tests in tools/tests

## Phase 2: Foundational

- [X] T003 Add `ntNearest(shop)`, which renders an `<a>` link "Nearest" to the Google Maps search URL (target _blank). Put it in tools/redesign/118-shop-breakdown.js
- [X] T004 Add the pure helpers `ntBdTotal(lines)` and `ntWeekSave(rows, chosen)` in tools/redesign/118-shop-breakdown.js, and write tests for them and `ntNearest` in tools/tests/week-compare.test.js

## Phase 3: US1 – tap a shop to see the breakdown (P1)

**Independent test**: quickstart scenarios 2 and 3.

- [X] T005 [US1] In tools/redesign/118-shop-breakdown.js, change the 109 cook-it prompt to return `lines` per shop (data-model.md ShopBreakdown.lines). The `ntMpRows` total is the sum of priced lines. Bump the cache key to `v2|`
- [X] T006 [US1] Make the `NtMealCompare` rows expandable buttons in tools/redesign/118-shop-breakdown.js:
  - cook-it rows show the ingredient lines, "Not found", and the total;
  - ready-made rows show the item and its price.

  Change the disclaimer to "Prices are estimates and may differ in store."
- [X] T007 [US1] Let `NtMealCompare` take `chosen`, `title` and `per` props for the week and whole-day uses (data-model.md Comparison view state.chosen). Put this in tools/redesign/118-shop-breakdown.js

## Phase 4: US2 – simple week (P1)

**Independent test**: quickstart scenarios 5–8.

- [X] T008 [US2] Switch off both old `t==="weekshop"` blocks and render `NtWeekPlan` instead, in tools/redesign/119-week-simple.js
- [X] T009 [US2] Build the `NtWeekPlan` inputs: shop, People 1–20 (custom number) and Days 1–7 (data-model.md WeekPlan.shop, WeekPlan.people, WeekPlan.days), plus "Make my week". Put it in tools/redesign/119-week-simple.js
- [X] T010 [US2] Write the week AI prompt for 4 slots per day with the kcal split, diet, allergies and shop. Validate each item with `ntDietOk` and the kcal cap (data-model.md Item). Save with `te("week-plan")` and load it on mount. In tools/redesign/119-week-simple.js
- [X] T011 [US2] Render each day as a heading followed by 4 rows with slot labels. Each row opens `ntOpenFood` and has `NtAiSwap` Change. In tools/redesign/119-week-simple.js
- [X] T012 [US2] Add the "Compare cheapest options" button. It opens `NtMealCompare` with all ingredients × people and `chosen: shop`, and shows the saving message. In tools/redesign/119-week-simple.js

## Phase 5: US3 – every food opens (P1)

**Independent test**: walk every tab and tap each food name.

- [X] T013 [US3] Audit the Picks, Takeaway, Whole day, My day, Saved builds and cheap-sheet rows. Add `ntOpenFood` to every food row that has no tap action (audit: all already open; new Week + search rows open, so no 121 patch needed)

## Phase 6: US4 – Nearest everywhere (P2)

- [X] T014 [US4] Add `ntNearest` to the `NtPriceCompare` store rows (100) and to the `NtCheapSheet` rows that have a place (112), in tools/redesign/118-shop-breakdown.js

## Phase 7: US5 – Meals search (P2)

- [X] T015 [US5] Add a search input above the Meals filter row. When it has text, show matching recipes from every slot (diet and filters still apply) as rows that open the food sheet. Add a "No meals match" state with "Clear search". In tools/redesign/120-meals-search.js

## Phase 8: Polish

- [X] T016 Add string asserts to tools/tests/simplify-009.test.js, and stub any new globals in tools/tests/today-flows.test.js
- [X] T017 Rebuild, run all tests, and run startup.js (18 cases) in scratchpad/shots
- [X] T018 Take "after" shots of the same screens as T001 and show the user the before and after
- [X] T019 Add patches 118–121 and the spec to scratchpad/sync-back.py, and mark the tasks done

## Dependencies

- Setup → Foundational → US1.
- US2 and US4 use the T003, T006 and T007 compare.
- US3 and US5 are independent.
- [P] candidates: T013 and T015 (different files).

## MVP

US1 + US2 (the client's main complaints).
