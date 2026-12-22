# Feature 003: Tab redesign (Lifesum/Noom-style calm look)

## Goal
Make the main tabs look professional, simple and uncluttered on Android and iPhone.
Approved mockups: https://claude.ai/artifact/11iuaF9N4ZrarrKoreUceC (2026-12-13).

## Scope (tabs)
Today, Food: Coach's meals (+ Food sub-tab bar, recipe sheet, All recipes, Food list), Recipes,
Eating out, Shop: Takeaway, Train (plan + setup questions), Mind, Progress.

## Requirements
- R1 Each tab matches its approved mockup: one main thing per screen, short labels, one line of text max under a title.
- R2 Every feature, button, handler and data source that exists today still works (nothing removed, only moved/folded).
- R3 Brand kept: green #5DBC01, deep green #0E351D, Plus Jakarta Sans, light ground #F3F6F1, white cards.
- R4 Stock food photos stay until AI Studio photos are added (photo slots ready).
- R5 Only web/index.html changes (via tools/redesign/*.js patches). App.js, app.json, package.json, plugins/, native/ unchanged,
  so the 1.0.20 Android start-up crash (iPhone-only WebView props reaching Android) cannot come back.
- R6 A render error in one tab must not blank the whole app.
- R7 Tap targets >= 40px, text >= 12px, works at 360px (small Android) and 390px (iPhone).
- R8 Revertable: restore points in C:\Users\OMI\DropASize-restore.

## Out of scope
AI food photos, new features, builds (only after the user's OK).
