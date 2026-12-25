# Feature Specification: Camera mirror, cleaner Today food card, Search restaurant

**Feature Branch**: `001-mirror-food-polish`
**Created**: 2026-12-12
**Status**: Clarified
**Input**: "Morning ritual asks us to stand in front of a mirror, but what if the client has no
mirror? Open the front camera (no snap button), with permission. Option to open the camera or talk
to a mirror, and press each line to say it was said. The Today food card is messy on a small
Android screen; redesign it. Rename takeaway 'Somewhere else' to 'Search restaurant'. Polish the
design. Same on Android and iPhone."

## Clarifications

### Session 2026-12-12

- Q: Turn the Android camera permission on? -> A: Yes. Asked only when the member taps the camera
  option. Live view only, nothing saved.
- Q: Camera on the Night ritual too? -> A: Morning only. Night stays "eyes closed in bed".
- Q: Mirror look? -> A: Full screen, one line at a time, "I said it" moves to the next line.
- Q: Polish scope? -> A: The changed screens only (Today food card, morning ritual, Takeaway).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Say my lines into the phone camera (Priority: P1)

A member doing the morning ritual has no mirror nearby. They pick "Phone camera", the front camera
opens full screen like a mirror, they read each line out loud while looking at themselves and tap
"I said it" after each one. When all lines are said they close the mirror and finish the ritual.

**Why this priority**: The ritual is built around a mirror; without one the member cannot do it.

**Independent Test**: Open Mind in the morning, open the Morning ritual, choose Phone camera, allow
camera, tap "I said it" for every line, tap Done; every line shows a tick and "Start my day" works.

**Acceptance Scenarios**:

1. **Given** the morning ritual is open, **When** the member looks at the lines, **Then** they see a
   choice between "My mirror" and "Phone camera".
2. **Given** they choose Phone camera for the first time, **When** the camera opens, **Then** the
   phone asks for camera permission first, and nothing is asked before they choose.
3. **Given** the camera is open, **When** they tap "I said it", **Then** that line is ticked and the
   next unsaid line shows.
4. **Given** all lines are said, **When** the last one is ticked, **Then** the mirror says they are
   done and offers Done, which closes the camera and returns to the ritual with all lines ticked.
5. **Given** the member refuses the permission or the phone has no front camera, **When** the
   mirror opens, **Then** a plain message explains it and offers "Use my mirror instead".
6. **Given** the member chooses My mirror, **Then** the ritual works exactly as it does today.

---

### User Story 2 - A Today food card I can read on a small phone (Priority: P1)

A member logs three or more meals. On the Today screen the food card shows each meal as a clean
two-line row (name, then a short grey line with where it came from and its protein, carbs and fat),
the calories on one right edge, and a compact "Day so far" summary with progress against targets.

**Why this priority**: The card is on the home screen every day and looks cluttered today.

**Independent Test**: Log three Coach's meals and view Today at 360 px wide; nothing wraps into a
third line per meal, no "0g" chips are shown for values that were never tracked, and the summary
fits in about the height of two rows of today's tiles.

**Acceptance Scenarios**:

1. **Given** a logged item named "Lamb kofta with tabbouleh & yoghurt (Coach's meals)", **Then** the
   row shows "Lamb kofta with tabbouleh & yoghurt" and the grey line starts "Coach's meals".
2. **Given** an item with fibre and sugar of 0, **Then** the grey line shows protein, carbs and fat
   only.
3. **Given** the member taps the calories, **Then** the edit-estimate flow opens as today.
4. **Given** the member taps remove, **Then** the item is removed as today.
5. **Given** protein is over target or salt is over its maximum, **Then** the summary shows the true
   amount against the target, with the over-maximum salt in the warning colour.

---

### User Story 3 - Search restaurant (Priority: P2)

On Food > Takeaway the last option reads "Search restaurant". Tapping it opens the text box to type
the restaurant's name, as "Somewhere else" did.

**Acceptance Scenarios**:

1. **Given** the Takeaway screen, **Then** the last chip reads "Search restaurant" with a search
   icon, and the text box hint asks for the restaurant name.

### Edge Cases

- Member leaves the app or locks the phone while the mirror is open: the camera stops.
- Camera starts but the picture does not play (autoplay blocked): a "Tap to start the camera" button
  shows.
- Morning lines list grows with the member's own new beliefs: the mirror walks through all of them.
- Large text / 360 px screen: the line in the mirror wraps but stays above the button.
- Food items with no parenthetical source, or names in brackets mid-name, show unchanged.
- A day with only one item; a day with items in Snacks only.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The morning ritual MUST offer "My mirror" and "Phone camera"; the choice is remembered
  on the device.
- **FR-002**: Phone camera MUST open a full-screen, mirrored, live front-camera view with no capture
  or snap control, and MUST NOT record, save or send any image.
- **FR-003**: Camera permission MUST be asked only after the member chooses Phone camera.
- **FR-004**: The mirror MUST show one unsaid line at a time with an "I said it" button, progress for
  all lines, a way to go back to a line, and a close control.
- **FR-005**: Lines said in the mirror MUST count as ticked in the ritual card.
- **FR-006**: The camera MUST stop when the mirror closes, the app goes to the background, or the
  screen is left.
- **FR-007**: The Night ritual MUST stay unchanged.
- **FR-008**: The Today food card MUST show each item as a name line plus one grey detail line and
  the calories on one right edge, keeping the edit and remove actions.
- **FR-009**: A trailing bracketed source like "(Coach's meals)" or "(1 serving)" MUST move from the
  name to the grey line; the saved data MUST NOT change.
- **FR-010**: Values never tracked (0 fibre, 0 sugar) MUST NOT appear on the item rows.
- **FR-011**: "Day so far" MUST show carbs, fat and sugar as figures and protein, fibre and salt
  against their targets.
- **FR-012**: The Takeaway option "Somewhere else" MUST read "Search restaurant".
- **FR-013**: All of the above MUST look and work the same on Android and iPhone.

### Key Entities

- **Mirror choice**: on-device preference, "mirror" or "camera".
- **Ritual lines said**: the existing per-session list of ticked lines.

## Success Criteria *(mandatory)*

- **SC-001**: A member with no mirror can finish the morning ritual using only the phone.
- **SC-002**: On a 360 px wide screen, each logged meal takes at most 3 text lines (today: up to 4).
- **SC-003**: The Today food card with 3 meals is shorter than today (measured: 617 px -> 531 px at 360 px wide, 14% shorter) and shows no "0g" chips.
- **SC-004**: All existing tests pass; Android screens other than the three changed areas are
  pixel-identical to before.
- **SC-005**: The build passes App Store and Google Play review with the camera permission.

## Assumptions

- The mirror uses the camera through the existing in-app page, so it looks the same on both phones.
- The Android camera permission was blocked only because no feature needed it.
- Translations are switched off (English only), so no new translations are needed.
- Pressing a line is the member's own "I said it"; no speech detection.
