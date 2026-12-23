# Plan: 009 simplify the app

Web-only change (the WebView bundle). No backend, migration or native change. Android and iPhone get it together.

| Part | Patch | What it does |
|---|---|---|
| A Train | `tools/redesign/110-simple-train.js` | Train home = today's hero + 4 rows (Coach training, Make your own, Log manually, Workout library) + "More options". The old sections move into the Coach / Library / More views. Manual log asks Cardio or Strength (like MFP); Cardio estimates kcal from MET × weight × time. Voice and whistle are muted; the 3-2-1 beeps stay. |
| B Meals | `tools/redesign/111-meals-day-plan.js` | "Today's plan": Breakfast 25%, Lunch 30%, Dinner 35%, Snack 10% of the daily target, each recipe scaled to its share, so the day equals the target. Recipes first (diet, cuisines, filters, saved picks). An empty slot offers "Ask AI for one". Swap icon opens a 3-pick sheet; swiping left swaps at once with Undo. "Compare all prices" prices the whole day. The old carousel, slot tabs, Make your own and tips sit behind "More options". |
| C Compare | `tools/redesign/112-compare-everywhere.js` | "Cheapest that fits" at the bottom of Eating out, Shop (Picks, whole day, Takeaway, My day) and every Saved build. One AI estimate per list; ready-made foods are priced at the cheapest place that sells them, home-made ones by their ingredients. Foods over the calories left drop out. |

Prices reuse the 109 path: the `[DropASize:shop]` AI allowance (Premium, gated on the server), cached on the phone for 30 days, always labelled "Estimated".

Tests: `tools/tests/simplify-009.test.js`, plus updated `meals-plan`, `create-food`, `today-flows` and `saved-builds`.
