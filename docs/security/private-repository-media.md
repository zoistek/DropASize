# Private repository media readiness

The built-in images/audio are packaged in the APK. Version 1.0.5 corrected native message delivery, but a follow-up inspection found GitHub Pages stock-image URLs in the coach catalogue and potentially saved custom plans. Those URLs could bypass local lookup.

Version **1.0.6 (7)** normalizes saved GitHub/Vercel stock-image URLs to the bundled local exercise path in the Android app; the website/admin use public Vercel copies. User-generated custom images in Supabase Storage are preserved. New catalogue entries use Vercel URLs. The coach image-generation reference now uses the same image on Vercel (deployed as coach-training-images-test v3); no AI model, prompt, permission or key was changed.

Tests cover 350 catalogue frame references, old saved URLs, native local lookup and web/admin URL handling. All 29 test files and Android bundle compilation passed. The native bundle remains 246 exercise images, 210 audio clips and the voice manifest.

Install version 1.0.6 before relying on private-repository compatibility for saved coach plans. Keep Vercel's GitHub integration authorized for the private repository. Repository visibility has not been changed. This does not replace physical-phone testing.
