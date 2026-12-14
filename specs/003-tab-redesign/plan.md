# Plan 003

- Patches live in tools/redesign/NN-name.js and are applied in order by `node tools/redesign/apply.js [file]`.
  Each patch uses exact-match anchors (fails loudly if an anchor is missing or duplicated) and is skipped if already applied.
- 00-base: shared `rd-` CSS classes (from the mockup design system) + error boundary.
- 10-today, 20-food (sub-tab bar, Coach's meals, recipe sheet, All recipes, Food list), 30-recipes, 40-eatout (Eating out, Shop/Takeaway),
  50-train, 60-mind, 70-progress.
- New styling uses `rd-` classes, never dark inline colours (the global `[style*=...]` override layer would repaint them).
- Checks: all tools/tests, script syntax check, full screenshot run Android + iPhone with zero page errors,
  start-up smoke (startup-ready fires), native files hash-identical to the restore snapshot.
