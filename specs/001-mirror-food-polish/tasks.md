# Tasks: Camera mirror, cleaner Today food card, Search restaurant

- [x] T001 [US3] Rename "Somewhere else" to "Search restaurant" with search icon and new hint in `web/index.html`
- [x] T002 [US2] Add `NtFoodDay` component (rows, groups, Day so far) in `web/index.html`
- [x] T003 [US2] Replace the minified Today's food block with `NtFoodDay`, keeping edit/remove/open state
- [x] T004 [US1] Add `NtMirror` full-screen camera component (start, mirrored video, lines, stop on close/hidden, errors, tap-to-start)
- [x] T005 [US1] Add `NtMirrorChoice` and wire it into the morning ritual only; lines said in the mirror tick in the card
- [x] T006 [US1] Native config: CAMERA permission, optional camera feature plugin, iOS purpose string, `mediaCapturePermissionGrantType`
- [x] T007 Test `tools/tests/mirror-food-polish.test.js` (name split, hidden zeros, mirror wiring, config)
- [x] T008 Rebuild `node web/build.js`; run all `tools/tests`
- [x] T009 Before/after screenshots at 360 px and 390 px (Android and iPhone modes); show the user
- [x] T010 Android pixel check of unchanged screens
- [x] T011 CodeRabbit review; fix findings
- [ ] T012 Ask the user before starting Android and iPhone builds
