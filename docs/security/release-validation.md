# Security release validation: 1.0.4 (5)

The user explicitly authorized promotion of the reviewed fixes to `main`, a new Android build, and checks of the Vercel admin panel. `origin/main` was verified as an ancestor of the reviewed source; `origin/test` had no additional changes to reconcile. The unrelated `audit-fixes` branch is preserved without merging its older product changes.

## Checks completed before promotion

- All 27 test files passed, including the new admin checks, existing product tests and billing regression tests.
- Android Hermes/JavaScript export compiled successfully against Expo SDK 58 (775 modules). This is a bundling check, not a device test or APK result.
- Vercel's build script produced 462 files, with exact copies of the app and admin HTML at `/` and `/admin/`.
- Both `https://dropasize-app.vercel.app/admin/` and `https://dropasize-web.vercel.app/admin/` returned HTTP 200 and the coach panel. Their served HTML executed the login DOM without script errors in local DOM checks.
- Admin DOM checks with mocked Supabase services exercised email login, logout, all seven main tabs, non-coach access denial and banned-account denial. No real member data was modified. These are not authenticated live CRUD or visual/device checks.
- The admin source now checks active account status before coach access and prevents a stale token refresh from restoring a logged-out or switched account. Logout clears the cached member list.
- Local Chromium could not start because the environment denies its singleton socket; DOM-based checks were used instead. No browser-layout pass is claimed.
- App/admin JavaScript syntax and `git diff --check` passed. Full ESLint and TypeScript remain unavailable as documented in the original audit.
- Pricing/payment/subscription code, RevenueCat implementation, `package.json`, lockfile and EAS profiles are unchanged. No dependency remediation was attempted again.

## Build identity

Version: **1.0.4**, Android versionCode **5**. Package remains `com.zoistek.nourishthrive`.

Existing Expo project verified from the previous successful build logs: **@zoistek/nourish-thrive**, UUID `7dd2040a-70ab-420c-9f11-cf8327edd1ab`. That UUID and owner are now explicit in app.json. The existing GitHub Android workflow uses the existing local signing keystore stored in GitHub secrets and the internal `preview` APK profile. No new project or signing key is intended.

`test` is kept aligned with the promoted source because the existing Vercel build documentation identifies it as the site's tracked branch. The release commit deliberately has no skip marker so the existing main-only Android build workflow can run. No separate duplicate Android build should be dispatched unless the automatic run is absent or fails.

## Boundaries that remain

This release does not deploy Supabase functions or apply the SQL review scripts. The prior restriction on shared-backend changes remains in force. Backend findings in the original audit therefore remain unresolved live, even where a source fix is included. Dependency findings also remain pending. Installed-phone testing, actual coach-account live CRUD and review of Vercel's post-push deployment must be distinguished from the checks above.
