# Requirements checklist: mirror, food card, Search restaurant

- [x] Every user story (US1 mirror, US2 food card, US3 Search restaurant) has acceptance scenarios.
- [x] Every requirement (FR-001 to FR-013) can be tested and has a test in tools/tests/mirror-food-polish.test.js or a screenshot check.
- [x] Success criteria are measured (SC-003: 617 px to 531 px at 360 px wide).
- [x] The 4 open questions were answered (camera on, morning only, full screen one line, changed screens only).
- [x] Camera: front only, no audio, nothing recorded, saved or sent; stops when the app is hidden or the mirror closes.
- [x] Android: CAMERA declared, camera hardware optional, photo picking unchanged.
- [x] iPhone: camera text in Info.plist explains the mirror; behind NT_IOS where it differs.
- [x] No new dependencies.
- [x] All tests pass and the page parses (42 test files, 0 failures).
- [ ] Builds: only after the owner says yes.
