# Research: 011

## Opening Google Maps from the WebView
- **Decision**: Use a plain `<a href="https://www.google.com/maps/search/?api=1&query=Tesco%20near%20me" target="_blank">`. The App's `onShouldStartLoadWithRequest` already sends `https:` links to `Linking.openURL`. Android opens the Maps app through the URL. iPhone opens the Google Maps app if it is installed (universal link), otherwise Safari.
- **Rationale**: No native change and no new bridge message, so 1.0.25 builds already on phones work too.
- **Alternatives**: `comgooglemaps://` (iPhone needs LSApplicationQueriesSchemes, so a native change), `geo:` (Android-only).

## Per-shop ingredient prices
- **Decision**: Extend the 109 AI prompt so each shop returns `lines`. The page computes the total from the lines, so the total always matches what's shown.
- **Rationale**: One call, the same allowance, and the same 30-day cache.
- **Alternatives**: The server `price_compare` RPC (100) already returns per-item prices for shopping lists. But it prices whole packs, not one serving, and the client wanted per-meal numbers. Kept for shopping lists.

## Week generation
- **Decision**: One AI call for the whole week. It is given the daily kcal target, the slot split, diet + allergies (`Ee`), the shop and the number of people. Validate every item afterwards (`ntDietOk`, kcal cap); single bad items are fixed with the existing Change (116).
- **Alternatives**: One call per day (7× the cost), or the recipe library (it can't be limited to one shop's range).

## Meals search scope
- **Decision**: Search the same recipe pool the plan picks from (all four slots), after diet and filters.
- **Rationale**: Results always fit the user, as the client asked in 010.
