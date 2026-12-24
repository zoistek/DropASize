# Requirements checklist: 005 Price comparison

- [x] Every user story (US1-US4) has acceptance scenarios.
- [x] Every requirement (FR-1 to FR-9) is covered by tools/tests/price-compare.test.js, the migration, or a screenshot check.
- [x] Success criteria are measurable (SC-1 to SC-4).
- [x] Owner decisions recorded (AI estimates, 12 countries, Premium, usual store, store cards + split).
- [x] Prices labelled as estimates on every price screen.
- [x] Free accounts get no prices (price_compare checks is_premium on the server).
- [x] AI job obeys the global kill switch and daily spend cap and records its spend.
- [x] Job cadence matches FR-7 (hourly).
- [x] Backward compatible: new tables, RPCs and functions only.
- [ ] Builds: only after the owner says yes.
