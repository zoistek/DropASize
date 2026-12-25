<!--
Sync Impact Report
- Version change: template -> 1.0.0
- Added principles: I. One App, Two Phones; II. Android Never Breaks; III. Store Approval Ready;
  IV. Private By Default; V. Small, Tested Changes
- Added sections: Platform Constraints, Workflow & Quality Gates, Governance
- Removed sections: none
- Deferred TODOs: none
-->

# DropASize Constitution

## Core Principles

### I. One App, Two Phones

Android and iPhone run the same web app (`web/index.html`) inside a WebView from the root Expo
project. Every screen MUST look and behave the same on both phones. iPhone-only differences are
allowed only where a store rule or a platform feature forces them (Sign in with Apple, Apple Health,
App Store wording) and MUST sit behind `window.NT_IOS`.
Rationale: the client asked for identical apps; the native iPhone look was rejected.

### II. Android Never Breaks

A change MUST NOT change Android behaviour or looks except where the feature asks for it.
Backend (Supabase) changes MUST stay backward compatible with builds already on phones.
All tests in `tools/tests` MUST pass before a build.
Rationale: Android is live with real users.

### III. Store Approval Ready

Every feature MUST pass Apple App Store and Google Play review as shipped: permissions are asked
only at the moment of use with a clear purpose string, camera/photo/health data stays on the
device unless the user chooses otherwise, and AI features keep the existing AI notice.
Rationale: the client needs both apps approved.

### IV. Private By Default

Camera, health and photo data MUST NOT be recorded, uploaded or stored unless the user asks for
it. Live camera views are preview only. Signing files (`credentials.json`, `.credentials/`) and
secrets MUST NEVER be committed or published.

### V. Small, Tested Changes

Use what the codebase already has (house components, `NtIcon`, theme colours, existing CSS
layers) before adding anything. No new dependency for a few lines. New logic leaves a small test
in `tools/tests`. Designs MUST work on a small Android screen (360 px wide) with large text.

## Platform Constraints

- Stack: Expo SDK 58, React Native 0.88, react-native-webview 14, page built by `node web/build.js`
  into `web/appHtml.js`.
- Native changes go through `app.json` and config plugins; never hand-edit `ios/` or `android/`.
- Native features reach the page through the `ReactNativeWebView.postMessage` bridge.

## Workflow & Quality Gates

1. Spec (`/speckit-specify`) -> clarify -> plan -> tasks -> implement.
2. Show the user a before/after of any visual change before building.
3. Gates before any build: all tests pass, `node web/build.js` succeeds, a CodeRabbit review has
   no open blocking issues, and the user has said yes to the build.
4. No EAS / TestFlight / Play build starts without the user's explicit OK.
5. Client-facing material never mentions the tools used to make it.

## Governance

This constitution overrides other habits in this repo. Amendments are written here with a version
bump (MAJOR: principle removed or redefined; MINOR: principle or section added; PATCH: wording).
Every plan MUST include a Constitution Check against the principles above.

**Version**: 1.0.0 | **Ratified**: 2026-12-12 | **Last Amended**: 2026-12-12
