# 1.0.10 (11): signup and Android interaction corrections

Health onboarding waits for the native connect response instead of finishing immediately. Confirmed data/permission success advances; denied, unsupported, update-required and failed requests display an inline message. A 60-second timeout restores Retry/Skip. Repeated Connect taps are ignored while pending. Skip removes the pending listener. Existing step imports and profile connection controls remain intact.

After permission UI replaces an already-mounted React root, startApp now requests a native remount instead of returning into the stale permission DOM. The completed-permissions flag prevents a loop. This covers Google/native-return paths as well as resumed signup; existing email-verification reload handling remains.

Android WebView textZoom is explicitly 100%; browser zoom controls and page pinch zoom are disabled in native mode. Interface text selection is disabled, with input/textarea/editable and explicitly selectable content exempt. Larger OS display sizes still change available viewport width; physical OPPO/Samsung verification is required.

Validation: 31 Node test files, including connection success, denied/unavailable/update responses, timeout, duplicate tap, skip listener cleanup, mounted-root recovery, email OTP and Google handoff regression tests. Android export succeeds. Bundled assets remain current (457 files). Phone APIs are mocked in tests, not physical-device-tested. Existing lint/typecheck setup limitations remain. No backend, pricing or billing changes.
