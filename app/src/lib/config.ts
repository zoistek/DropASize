// Publishable key: safe to ship in the app. Row-level security decides what each member can read or write.
export const SUPABASE_URL = 'https://jzctsfvowmuowfxaiayy.supabase.co';
export const SUPABASE_KEY = 'sb_publishable_xFpvirgEov2F2nwaoTpeUw_SV_fbYgC';
export const PRIVACY_URL = 'https://zoistek.com/dropasize-privacy/';
// Apple's standard licence agreement until DropASize publishes its own terms.
export const TERMS_URL = 'https://www.apple.com/legal/internet-services/itunes/dev/stdeula/';

// The AI server function. Switch to 'ai-feature-next' to test the new server build before it replaces ai-feature-test.
export const AI_FUNCTION = 'ai-feature-test';

// RevenueCat public iOS SDK key (safe to ship). Empty until the Apple account and App Store product exist;
// while empty, purchases are unavailable and the paywall can never open.
export const REVENUECAT_IOS_KEY = '';

// Crash reporting and analytics. Empty = switched off. Both are public client keys (safe to ship).
export const SENTRY_DSN = '';
export const POSTHOG_KEY = '';
