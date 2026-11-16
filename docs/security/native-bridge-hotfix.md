# Native bridge correction: DropASize 1.0.5 (6)

Version 1.0.4 introduced a native bridge regression in my origin filter. Android's react-native-webview 14.0.1 WebMessageListener passes `sourceOrigin.toString()` to onMessage. For the bundled page that value is `https://app.nourishthrive.local`, without the slash in the configured `BASE_URL`. The newly added `startsWith(BASE_URL)` check rejected it.

That prevented native requests from reaching Health Connect, bundled media lookup, reload/logout and other bridge handlers. It did not remove the native module or revert Claude's local media packaging. `native/bundledAssets.js`, `tools/build-native-assets.js` and `native/healthSteps.js` are byte-identical between the previous working release `e432523` and 1.0.4. The local bundle contains 246 exercise images, 210 audio clips and the voice manifest (457 files).

The correction accepts the exact origin without the trailing slash as well as the already allowed full bundled-page URL. Foreign and lookalike domains, HTTP, data and blob documents remain rejected. No media files, backend functions, billing, Health Connect permissions or Health Connect implementation were changed for this correction.

A new regression test executes the actual App.js onMessage callback with Android's origin-only event shape. Before the fix it reproduced the failure (zero asset replies). With the fix it delivers actual bundled image/audio data and the voice manifest, dispatches Health Connect permission/step requests through mocked native APIs, routes photo/Google callbacks and completes logout's notification cleanup and native reload. It also verifies that foreign origins cannot invoke those handlers.

All 28 test files pass; the media packer --check confirms all 457 bundled files are current; the Android Hermes export compiled. These are source/bridge regression checks with mocked native APIs, not a physical-device verification. The earlier tests checked the origin helper and handlers separately but omitted Android's origin-only message shape, which is why the regression was missed.

Version 1.0.5, versionCode 6, keeps the existing package, Expo project and signing setup so the corrected APK can update the existing installation.

Reference implementation: installed `node_modules/react-native-webview/android/src/main/java/com/reactnativecommunity/webview/RNCWebView.java`, lines 255–256 and 327 onwards. [Android WebMessageListener reference](https://developer.android.com/reference/androidx/webkit/WebViewCompat.WebMessageListener).

## Finished APK verification

Expo build completed successfully for commit `8875673`. The public APK was downloaded without an Expo login and inspected locally: package `com.zoistek.nourishthrive`, version 1.0.5, versionCode 6, READ_STEPS permission present, all 246 exercise images and 210 audio clips found in the compiled bundle. The signing certificate matches the previous release, so this APK can update the existing installation without uninstalling. See `native-bridge-apk-verification.json` for hashes and the direct download link.

Do not distribute 1.0.4 for native-feature testing; it contains the origin-filter regression. Physical-phone Health Connect and UI verification remains outstanding; native APIs in the regression test were mocked.
