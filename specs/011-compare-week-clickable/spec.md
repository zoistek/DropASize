# Feature Specification: Compare, week and clickable food fixes

**Feature Branch**: `feature/mirror-food-polish`

**Created**: 2026-12-20

**Status**: Draft

**Input**: User description: "Meals search; every food tappable; tap a shop in compare to see ingredient prices; Nearest button to Google Maps; simple Week tab with per-item Change and Compare cheapest options."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Check the AI's shop comparison myself (Priority: P1)

I compare a meal I cook. The app lists shops and says which is cheapest. I tap Aldi and see every ingredient it compared with Aldi's price and the total. I go back, tap Lidl and see Lidl's prices, so I can check the answer myself. For ready-made food, tapping a shop shows the product name and its price there.

**Why this priority**: The client says tapping a shop does nothing today, so the comparison can't be trusted.

**Independent Test**: Open any cook-it meal, tap Compare, tap each shop row and check every ingredient and total shows; repeat for a ready meal.

**Acceptance Scenarios**:

1. **Given** a compare result for a cook-it meal, **When** I tap any shop, **Then** I see each compared ingredient, its price at that shop, and a total that equals the sum of the lines.
2. **Given** a compare result for a ready-made food, **When** I tap any shop, **Then** I see the product name and its price at that shop.
3. **Given** any shop breakdown, **Then** one line reads "Prices are estimates and may differ in store."
4. **Given** the cheapest shop is highlighted, **When** I tap a different shop, **Then** it opens just the same.

---

### User Story 2 - Simple week plan (Priority: P1)

I pick my shop, how many people and how many days (1–7), then tap "Make my week". I get each day with breakfast, lunch, dinner and a snack, fitted to my calories, macros, diet and allergies. Each item has Change to swap just that one. At the bottom, "Compare cheapest options" tells me: "You chose Tesco. This week costs £X there. At Aldi it's £Y, so you'd save £Z."

**Why this priority**: The client calls the current week option "sloppy and very confusing".

**Independent Test**: Open Week, set shop/people/days, make the week, change one item, run compare.

**Acceptance Scenarios**:

1. **Given** the Week tab, **Then** the only inputs are shop, people and days, plus one "Make my week" button.
2. **Given** I choose 5 days, **When** I tap Make my week, **Then** I get 5 days each with exactly breakfast, lunch, dinner and snack.
3. **Given** a week, **When** I tap Change on Tuesday's lunch, **Then** only that item is replaced, with a new food that fits my calories, diet and allergies and isn't already in the week.
4. **Given** a week, **When** I tap Compare cheapest options, **Then** I see the chosen shop's week total, the cheapest shop's total and the saving, and every shop is tappable for its ingredient breakdown.
5. **Given** my chosen shop is already cheapest, **Then** the message says so instead of a saving.

---

### User Story 3 - Every food opens (Priority: P1)

Any food name the app shows (AI lists, week plan, compare results, picks, takeaway, day plans) can be tapped to open the food sheet with macros, price compare and the shopping list button.

**Why this priority**: The client found lists of foods they can't open.

**Independent Test**: Walk every tab, tap each food name shown, and confirm the food sheet opens.

**Acceptance Scenarios**:

1. **Given** any list of foods in the app, **When** I tap a food, **Then** the food sheet opens with its macros, a compare button and an add-to-shopping-list button.

---

### User Story 4 - Find the nearest shop (Priority: P2)

Every shop in every compare list has a "Nearest" button. Tapping it leaves the app and opens Google Maps searching that shop near me.

**Why this priority**: The client wants to go and buy from the shop the app recommends.

**Independent Test**: Tap Nearest on a shop on Android and iPhone; Google Maps opens searching "<shop> near me".

**Acceptance Scenarios**:

1. **Given** any shop row in a compare list, **When** I tap Nearest, **Then** Google Maps opens (the app if installed, else the browser) with a search for that shop near me.
2. **Given** I tap the shop row itself (not Nearest), **Then** the breakdown opens and Maps does not.

---

### User Story 5 - Search meals (Priority: P2)

On the Meals tab a search bar sits above the filter. Typing narrows the meals by name or ingredient as I type.

**Independent Test**: Type "chicken" on Meals; only meals with chicken in the name or ingredients remain; clear it and all return.

**Acceptance Scenarios**:

1. **Given** the Meals tab, **When** I type text, **Then** the list shows only meals whose name or ingredients contain it (case doesn't matter), combined with any filter already set.
2. **Given** a search with no matches, **Then** I see a short "No meals match" message with a way to clear the search.

---

### Edge Cases

- AI pricing fails or times out: show "Couldn't compare prices. Try again." with a retry button; nothing is lost.
- A shop has no price for an ingredient: show "Not found" on that line and say the total excludes it.
- Change can't find a fitting swap: keep the old item and show "Try again".
- Days or people out of range: the inputs only allow 1–7 days and 1–20 people (People has a custom number box).
- The user hasn't set a shop: Week defaults to their usual shop from sign-up.
- No network: actions that need AI show an offline message; the last week made stays visible.
- Maps can't open: fall back to opening the Google Maps web page.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The Meals tab MUST show a search box above the filter that filters by meal name and ingredients as the user types, combined with existing filters.
- **FR-002**: Every food item shown anywhere in the app MUST open the food sheet when tapped.
- **FR-003**: Every shop row in every compare result MUST be tappable and open that shop's breakdown.
- **FR-004**: A cook-it breakdown MUST list each compared ingredient with its price at that shop and a total equal to the sum of its lines.
- **FR-005**: A ready-made breakdown MUST show the product name and its price at that shop.
- **FR-006**: Every breakdown MUST show "Prices are estimates and may differ in store."
- **FR-007**: Every shop row in every compare list MUST have a "Nearest" button that opens Google Maps searching "<shop> near me", the app if installed else the browser, on Android and iPhone.
- **FR-008**: The Week tab MUST contain only: shop, people (1–20, any number), days (1–7), a "Make my week" button, the resulting day list and a "Compare cheapest options" button.
- **FR-009**: Each generated day MUST have exactly breakfast, lunch, dinner and snack, fitted to the user's calorie target, macros, diet and allergies, scaled to the people count.
- **FR-010**: Each week item MUST be tappable (food sheet) and have Change, which replaces only that item with a different one that fits the same rules.
- **FR-011**: "Compare cheapest options" MUST show the chosen shop's week total, the cheapest shop and its total, and the saving; if the chosen shop is cheapest, it MUST say so. Every shop in it MUST be tappable for the ingredient breakdown and have Nearest.
- **FR-012**: The last week made MUST stay visible when the user leaves and returns to the tab.
- **FR-013**: Existing features outside these screens MUST keep working on Android and iPhone; older app versions MUST keep working against the backend.

### Key Entities

- **Week plan**: shop, people, days, and per day four items (slot, food name, kcal, protein, carbs, fat, ingredients).
- **Shop price breakdown**: shop name, line items (ingredient or product, amount, price or "not found"), total.
- **Comparison**: the food or week being compared, the chosen shop, a breakdown per shop, the cheapest shop.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of food names shown across all tabs open the food sheet when tapped (checked by walking every tab).
- **SC-002**: 100% of shop rows in every compare list open a breakdown, and each has a working Nearest button.
- **SC-003**: In every cook-it breakdown, the total equals the sum of the lines shown.
- **SC-004**: A user can go from opening Week to a full week plan in 3 taps or fewer after choosing inputs.
- **SC-005**: Meals search narrows results within a moment of each keystroke, with no button press.
- **SC-006**: Every generated or changed item respects the user's diet and allergies (0 violations in test runs).
- **SC-007**: The app still opens and every existing tab works on Android and iPhone after the change.

## Assumptions

- Prices are AI estimates, not live shop data; the "estimated" line covers this.
- 4 items per day (breakfast, lunch, dinner, snack) is the client's choice.
- Google Maps is used on both platforms (client's choice), via its universal link.
- The old Week tab content is removed entirely (client's choice).
- The shops offered are the same list the app already uses for the user's country.
- AI usage limits come later, after Dipak approves; this feature doesn't add any.
- Designs follow Mobbin references and the app-screen design rules, keeping DropASize colours, font and components.
- No build, deploy or push without the user's say-so; CodeRabbit reviews before any build.
