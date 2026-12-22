# Implementation Plan: Camera mirror, cleaner Today food card, Search restaurant

**Spec**: [spec.md](./spec.md) | **Date**: 2026-12-12

## Summary

All three changes live in the shared page `web/index.html`, so Android and iPhone get them at once.
Two small new readable components are added next to the other `Nt*` components; the minified Today
and Mind code only gets a call to them. Native changes are config only.

## Technical Context

- Page: React (UMD) inside `web/index.html`, built to `web/appHtml.js` by `node web/build.js`.
- Camera: `navigator.mediaDevices.getUserMedia({video:{facingMode:'user'}})` inside the WebView.
  - Android: react-native-webview asks for `CAMERA` at runtime (`RNCWebChromeClient.onPermissionRequest`).
    Needs `android.permission.CAMERA` in the manifest (currently blocked in `app.json`) and
    `android.hardware.camera` marked not required so Play does not hide the app from camera-less devices.
  - iPhone: `NSCameraUsageDescription` (wording updated to name the mirror),
    `allowsInlineMediaPlayback` (already on), `mediaCapturePermissionGrantType="grantIfSameHostElsePrompt"`
    so only the system prompt shows, not a second web prompt.
- Tests: node scripts in `tools/tests/*.test.js`.

## Constitution Check

| Principle | How this plan meets it |
| --- | --- |
| I. One app, two phones | All UI in the shared page; no `NT_IOS` branch needed. |
| II. Android never breaks | Only the three areas change; other screens compared pixel for pixel. |
| III. Store approval | Permission asked at the moment of use; purpose string names the mirror. |
| IV. Private by default | Live preview only; tracks stopped on close/background; nothing stored. |
| V. Small, tested | Two components, no new dependency, one new test file. |

## Design (taste skill, app-screen rules)

- **Food rows**: two-line rows; name 15px ink (two lines max), detail 12.5px grey
  ("Coach's meals · 48g protein · 40g carbs · 18g fat"); calories right edge, tabular figures, tap to
  edit; remove as a 44px grey icon button. No chips, no emoji.
- **Meal groups**: 12.5px grey sentence-case label with the group's kcal on the same right edge.
- **Day so far**: three figures (Carbs, Fat, Sugar) in one row, then three thin bars at the true
  ratio with both ends labelled (Protein of target, Fibre of ~30 g, Salt of max 6 g). Brand green on
  bars; warning colour only for salt over maximum.
- **Mirror**: full-screen black, mirrored live video, close top-left, "2 of 5" top-right, the line in
  large white type on a dark scrim at the bottom, a full-width green "I said it" button, tappable
  progress dots, small "Only you can see this. Nothing is recorded."
- **Ritual card**: segmented "My mirror | Phone camera" above the lines (mirror icon / camera icon).

## Files

- `web/index.html`: `NtFoodDay`, `NtMirror`, `NtMirrorChoice` components; minified Today card and
  morning ritual call them; Takeaway label and hint.
- `App.js`: `mediaCapturePermissionGrantType` prop (iOS only).
- `app.json`: CAMERA moved from blocked to allowed; plugin for optional camera feature.
- `plugins/withCameraOptional.js`: adds `<uses-feature android:name="android.hardware.camera" android:required="false"/>`.
- `plugins/withIosPrivacy.js`: camera purpose wording.
- `tools/tests/mirror-food-polish.test.js`: new test.
