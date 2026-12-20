# Quickstart: validate 011

## Prerequisites

Run from the repo root:

1. Build the page: `node tools/redesign/apply.js web/index.html` (run it on a clean `web/index.html` from before patch 110, since each patch must hit its anchor exactly once), then `node web/build.js` (`npm ci` first).
2. Tests, stopping on any unexpected failure (recipe-library has a known old failure):
   `fail=0; for f in tools/tests/*.test.js; do node "$f" >/dev/null || { case "$f" in *recipe-library*) ;; *) echo "FAIL $f"; fail=1;; esac; }; done; exit $fail`
3. Screens: open `web/index.html` in a phone-sized browser (360 px wide) and walk the scenarios below. The screenshot harness used for this spec lives outside the repo; any browser at that width works.

## Scenarios

| # | Do | Expect |
|---|---|---|
| 1 | Meals → type "chicken" | Only chicken meals; clear → plan back |
| 2 | Meals → food sheet → Compare → tap each shop | Ingredient lines + total = sum; note line shown |
| 3 | Eating out dish → Compare → tap shop | Item name + price |
| 4 | Any compare → Nearest | Maps link `…/maps/search/?api=1&query=<shop>%20near%20me` |
| 5 | Shop → Week → 5 days, 2 people → Make my week | 5 days × 4 items; each row opens the food sheet |
| 6 | Week → Change on one item | Only that item changes |
| 7 | Week → Compare cheapest options | "You chose … save …" or "already the cheapest"; shops expand |
| 8 | Leave Week, come back | Same week still there |

Shots to take, before and after: Meals top, compare sheet with a shop expanded, Week inputs, Week result, week compare.
