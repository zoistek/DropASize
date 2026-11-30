# Phase 5 hardening — results (2026-11-24)

## Security
- **RLS, member** (impersonating a real member, everything rolled back): 0 rows of anyone else's data readable in
  user_data, profiles, premium_status, coach_notes, reports, ai_usage, client docs, avatars.
  13 write attacks all blocked: write/update/delete another member's data, grant self Premium, promote self to coach,
  write coach notes, shared config, someone else's shared doc, publish a recipe, call ai_feature_take / is_premium.
- **RLS, signed out**: 0 rows from every member table; coach food tables denied; inserts blocked.
- Re-run any time: `tools/rls-test.sql` (paste into the Supabase SQL editor).
- **Advisor**: unchanged, no errors. Remaining notices are intentional (locked tables with no policies; coach/admin
  functions that check the role inside) plus "leaked password protection" → switch on in Auth settings (dashboard).
- **Secrets**: none in the app (only the publishable key). No console logging in app code.
- **Dependencies** (`npm audit --omit=dev`): 12 findings (1 high), all in build-time tooling (config plugins, plist /
  Xcode helpers, glob) — none ships inside the app; no non-breaking fix yet. Recheck before submission.

## Performance
- Main query (`user_data` by user + key) is an index lookup: ~1.4 ms in the database.
- Largest row: 89 KB (a member's photo sets); loaded only on the Photos screen.
- API smoke test from this PC (anonymous, 10 simulated members, 20 s): 560 requests, 0 errors,
  p50 243 ms, p95 404 ms (most of it is network distance to eu-north-1).
- The realistic signed-in test (`tools/loadtest.mjs`, see header) needs a test account; on the free plan keep it
  ≤ 50 users at a quiet time. The full 500-user run belongs on Pro or a branch before launch.
- Screens now open from the on-phone copy instantly, then refresh.

## Offline
- Every read is cached on the phone; offline, screens show the last copy. App launch works offline after first use.
- Food log, check-ins, habits, streak days and photo sets save offline into a queue that replays (in order, with
  compare-and-swap) at launch and whenever the app returns to the foreground. Today shows "N changes will sync".
- Online-only by nature: AI food estimates, coach chat, sign-in, account deletion.
- Sign-out sends pending changes first and warns if any would be lost; it also wipes the on-phone copy.

## Crash reporting & analytics (both off until keys are added in src/lib/config.ts)
- Sentry: no user, request bodies, headers, console text or query strings; a root error screen replaces any crash.
- PostHog EU: anonymous, only the spec's events with short enum values (free text is dropped), no autocapture,
  replay or GeoIP; members can switch it off in Me › Privacy.

## Accessibility
- VoiceOver labels on all controls; rows that open delete options say so; water stepper is an adjustable control;
  chart has a spoken summary. Text uses Dynamic Type (no fixed line heights). Tint colours meet 4.5:1.
