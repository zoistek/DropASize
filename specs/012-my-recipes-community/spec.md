# Feature Specification: My recipes and community recipes

**Feature Branch**: `feature/mirror-food-polish`

**Created**: 2026-12-20

**Status**: Draft

**Input**: User description: "Add an option on saved recipes for creating my own recipes that stays in my account but I can also share with the community. AI needs to evaluate the macros on my recipes and add them by itself, or I can add them manually while creating. Also I need to be able to edit saved recipes."

## Clarifications

### Session 2026-12-20

- Q: When a member shares a recipe, when do others see it? → A: After a coach approves it in the coach panel.
- Q: Where do community recipes show? → A: A new "Community" chip on the Recipes tab, filtered by each member's own diet and allergies.
- Q: Photos? → A: No photos for now (text only).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Create my own recipe (Priority: P1)

From Saved / My recipes, I tap "Create recipe". I type a name, servings, ingredients (one per line) and steps. I choose how to get the macros: either "Work it out for me", where the AI estimates kcal, protein, carbs and fat per serving, or "I'll type them", where I enter them myself. I can still adjust the AI numbers before saving. The recipe is saved to my account and shows in My recipes on any phone I sign in on.

**Acceptance Scenarios**:

1. **Given** Saved / My recipes, **Then** a "Create recipe" button is visible at the top.
2. **Given** the create form with ingredients filled in, **When** I choose "Work it out for me", **Then** kcal, protein, carbs and fat per serving are filled in and I can edit them.
3. **Given** I choose "I'll type them", **Then** I can enter kcal, protein, carbs and fat. Save needs kcal > 0.
4. **Given** I save, **When** I sign in on another phone, **Then** the recipe is in My recipes.

### User Story 2 - Edit saved recipes (Priority: P1)

Any recipe in Saved or My recipes has Edit.
- My own recipe is edited in place.
- A saved library recipe opens as an editable copy ("My version of …"), and the original stays unchanged.

When I change ingredients, the macros can be recalculated (AI) or typed again.

**Acceptance Scenarios**:

1. **Given** my own recipe, **When** I edit and save, **Then** the same recipe is updated (no duplicate).
2. **Given** a saved library recipe, **When** I tap Edit and save, **Then** a new recipe appears in My recipes and the library one is unchanged.
3. **Given** I changed ingredients, **Then** I'm offered "Recalculate macros" before saving.

### User Story 3 - Share with the community (Priority: P2)

On my own recipe I tap "Share with community". It goes for coach approval and shows "Waiting for approval". Once a coach approves it, other members see it under a "Community" chip on Recipes, with my first name as the author. I can withdraw it at any time. If a coach rejects it, I see "Not approved" and it stays private.

**Acceptance Scenarios**:

1. **Given** my recipe, **When** I share it, **Then** its status shows "Waiting for approval" and nobody else sees it.
2. **Given** a coach approves it in the coach panel, **Then** it appears for other members under Community, if it fits their diet and allergies.
3. **Given** I withdraw it, **Then** it disappears from Community at once.
4. **Given** I edit a shared recipe, **Then** it goes back to "Waiting for approval" until a coach approves the new version.

### User Story 4 - Coach approves community recipes (Priority: P2)

In the coach panel (/admin/), a "Community recipes" list shows pending recipes with name, author, ingredients, steps and macros. The coach taps Approve or Reject.

**Acceptance Scenarios**:

1. **Given** pending recipes, **When** the coach approves one, **Then** it becomes visible in Community.
2. Only coaches/admins can approve. Members can't approve their own.

### Edge Cases

- If the AI macro estimate fails, show "Couldn't work out the macros. Type them in or try again."; the form keeps what was typed.
- Ingredients that are empty, or kcal of 0, can't be saved.
- Offline: saving works on the phone and syncs later. Sharing needs a connection and says so.
- A member deletes a shared recipe, so it is removed from Community.
- A community recipe that conflicts with a member's allergies is never shown to that member.
- Old app versions keep working; the new table is only used by the new version.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Saved / My recipes MUST show a "Create recipe" button.
- **FR-002**: The create/edit form MUST offer AI macros ("Work it out for me") and manual macros ("I'll type them"). AI values MUST be editable before saving.
- **FR-003**: Own recipes MUST be stored in the member's account and appear on every device they sign in on.
- **FR-004**: Every own recipe MUST be editable in place; every saved library recipe MUST be editable as a personal copy.
- **FR-005**: Changing ingredients MUST offer to recalculate macros.
- **FR-006**: An own recipe MUST have "Share with community". A shared recipe is visible to others only after coach approval, and MUST show its status (Waiting, Shared, Not approved).
- **FR-007**: The member MUST be able to withdraw a shared recipe; editing it MUST send it back for approval.
- **FR-008**: The Recipes tab MUST have a "Community" chip listing approved recipes that fit the viewer's diet and allergies, with the author's first name.
- **FR-009**: The coach panel MUST list pending community recipes with Approve and Reject; only coach/admin roles can do this (enforced on the server).
- **FR-010**: Community recipes MUST contain no photo and no personal data beyond the author's first name.
- **FR-011**: Existing app versions MUST keep working (backward-compatible backend).

### Key Entities

- **Own recipe**: name, servings, ingredients, steps, kcal/protein/carbs/fat per serving, macro source (ai/manual), share status. Kept in the member's account.
- **Community recipe**: a copy of an own recipe plus author id, author first name, status (pending/approved/rejected), and the reviewer and time.

## Success Criteria *(mandatory)*

- **SC-001**: A member can create and save a recipe with AI macros in under 1 minute.
- **SC-002**: 100% of approved community recipes shown to a member pass that member's diet and allergy check.
- **SC-003**: No pending or rejected recipe is ever visible to another member (verified by a server-side test with two accounts).
- **SC-004**: Editing a library recipe never changes the library recipe.
- **SC-005**: The app starts and all existing tabs work on Android and iPhone after the change.

## Assumptions

- Own recipes reuse the existing "My recipes" store (already synced to the account) and the existing create form (spec 008), which gets a manual-macros switch.
- Coach approval reuses the existing /admin/ coach panel and coach roles.
- AI macro estimates use the existing food-estimate allowance; AI usage limits come later, after Dipak approves.
- No photos in this version (client's choice).
