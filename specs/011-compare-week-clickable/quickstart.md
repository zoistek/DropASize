# Quickstart: validate 011

## Prerequisites

Run from `C:\Users\OMI\DropASize`:

1. `cp scratchpad/bak-110/index.html web/index.html && node tools/redesign/apply.js web/index.html`
2. `NODE_PATH=C:/Users/OMI/DropASize/node_modules node web/build.js`
3. `for f in tools/tests/*.test.js; do node "$f"; done`: everything passes except recipe-library, which already failed before this work.
4. Harness: `scratchpad/shots`, `NT_NOW=2026-12-17T21:00:00Z node startup.js <out>`. All 18 cases must be clean.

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
