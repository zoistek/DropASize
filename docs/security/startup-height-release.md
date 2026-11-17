# DropASize 1.0.7 (8): startup and registration

The native wrapper now holds one centred logo surface through HTML parsing, session restoration and the first usable app screen. A gentle native-driver logo pulse runs until a trusted `startup-ready` message arrives after two rendering frames; the overlay then fades away. Welcome, login, verification, recovery and permission screens also signal readiness. WebView load completion no longer dismisses the cover. A slow startup offers a retry after 20 seconds rather than exposing unfinished content. The launch background is explicitly white in light/dark splash configuration and the app window.

Height accepts 100–250 cm, including converted feet/inches, and rejects non-finite, negative, malformed and out-of-range entries. Inline error text explains the range. Both the quiz progression and final registration guard validate height, including stale draft values. Existing profiles are not rewritten.

Validation: all 30 Node test files passed, including new readiness/height checks and the existing native bridge, Health Connect, logout, media and security tests. Android Expo export succeeded (776 modules). Bundled asset verification passed (457 files). Babel parsed both native source files. Full lint could not run: no existing lint setup and Expo's setup request timed out through the proxy. Typecheck could not run: TypeScript/configuration are absent. No dependencies were changed.

Physical Android startup/cold-launch appearance, system dark mode, slow/offline recovery and on-device registration still need testing using the signed APK. Android's OS-controlled initial splash cannot itself execute React Native animations; its logo/background match the continuing native animation. No backend, billing, signing credentials, bundled media or Health Connect logic changed.

## 1.0.8 (9) correction

Device screenshots exposed a missed RN 0.88 incompatibility: `StyleSheet.absoluteFillObject` no longer exists. Spreading undefined silently omitted positioning, placing the logo beneath the WebView. The cover now uses explicit absolute positioning and all four edges; a test evaluates the actual style with no removed property available.

The native theme plugin disables Force Dark and explicitly specifies white OS splash/window/status/navigation backgrounds. Introspection of the complete plugin chain verified the final launch and application styles and both day/night color resources. Plugin ordering matters: the launch-theme patch runs after Expo generates its splash style. This is a mitigation for the reported POCO dark-mode appearance, not proof of physical-device behavior.

All 30 test files pass; Android export and 457 bundled asset verification pass. No dependency, backend or billing changes. No phone/emulator visual verification available. Lint/typecheck remain blocked by the existing missing setup described above.
