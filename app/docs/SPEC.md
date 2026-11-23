# DropASize native — Phase 0 spec (v1, iOS first)

Status: **draft for approval** · 2026-11-23 · audited against GitHub `main` @ e994f97 and Supabase `jzctsfvowmuowfxaiayy`.

## 1. Architecture

- `app/` folder in `zoistek/DropASize`, work on branch `ios-native`. The Android workflow only builds on `main` and only for root paths (`App.js`, `web/**`, `native/**`…), so `app/**` can never trigger or change an Android build.
- Expo SDK 58 (same as Android: RN 0.88, React 19.3), TypeScript strict, Expo Router (`app/src/app/`), own `package.json` and its own EAS project. iOS bundle id `com.zoistek.dropasize`. At Phase 8 the app takes over Android package `com.zoistek.nourishthrive` and its signing key.
- Libraries are Expo modules first: `expo-secure-store` (session), `expo-image` (cached images), `expo-image-manipulator` (compression), `expo-haptics`, `expo-notifications`, `expo-speech-recognition`, `@supabase/supabase-js`, `@tanstack/react-query` + MMKV persistence (offline cache), `zod` (validation), `i18next`, `@sentry/react-native`, `react-native-purchases`, `react-native-health` (HealthKit), widget via `expo-apple-targets`.
- **Capability gate:** `can('healthkit' | 'push' | 'widget' | 'appleSignIn' | 'googleSignIn' | 'purchases')`. It returns false in Expo Go (`Constants.executionEnvironment === 'storeClient'`) or when the native module is missing. Features behind a false gate are hidden, never stubbed.
- Server is the source of truth for limits, premium and flags. The client never decides access.

## 2. Data model (reuse the existing schema — additive changes only)

All member data is in `public.user_data(user_id, key, value jsonb, updated_at)`. Each value is a **JSON string**, written by the Android app as `JSON.stringify(obj)`. The native app reads and writes in exactly that format, so both apps share data without a migration.

| Feature | key | shape (inside the JSON string) |
|---|---|---|
| Account | `account` | `{email,name,joined}` |
| Onboarding / profile | `profile` | `{name,sex,age,height,weight,activity,goal,diet,cookPref,cuisines,country,health,sleep,stress,why,consent,shareWithCoach,…}` |
| Goal plan | `daily-target` | `{calories,protein,carbs,fat,diet,style,cookPref,stores}` |
| Food log | `food-log-YYYY-MM-DD` | `[{name,kcal,p,c,f,fiber,sugar,salt,slot}]` |
| Coach chat | `coach-chat` | `[{role,content}]` |
| Check-ins | `checkins` | `[{date,iso,week,weight,energy,sleep,cravings,win,struggle,reflection,nextFocus}]` |
| Habits | `habits-history` | `{ "YYYY-MM-DD": … }` |
| Photos + measurements | `progress-photos` | `[{id,date,weight,m:{waist,hips,chest,arm,thigh (cm)},poses:{front,side,back: dataURL}}]` |
| Steps / streak | `steps-log`, `active-days` | `{ "YYYY-MM-DD": n }` |
| Reminders | `nudges`, `reminders-added` | small objects |

**Write safety (no lost data between two phones):** every write is compare-and-swap. The update runs only `where updated_at = <value we read>`. On a conflict the app re-reads, merges array items by id or date, then retries. This needs no server change.

**New server objects (additive, invisible to Android):**
- `app_config(key text pk, value jsonb)`, readable by signed-in users and writable only by the service role. Keys: `paywall_enabled_ios` (false), `ai_kill_switch` (false), `ai_daily_budget_usd` (for example 10).
- `ai_spend_daily(day date pk, usd numeric)`, service role only, with `ai_spend_add(usd)`.
- `ai-feature-test` (shared with Android) changes:
  - (a) If the kill switch is on or today's spend is above the budget, it returns the existing `503 "try again"` error, which Android already handles.
  - (b) After each OpenAI reply, it adds the cost to `ai_spend_daily` (from `usage` tokens).
  - (c) A burst limit of 10 requests per minute per user.
  - (d) The dormant-paywall rule (see the open question on paywall scope).
  
  All other responses stay byte-identical. Old `ai` and `ai-test` functions get the same kill-switch and spend check so they can't be used to get around it.
- Index on `reports(user_id)` (advisor finding).

## 3. Screens (HIG: tab bar + large titles + sheets)

- **Auth:** Welcome → Email → 6-digit code (`signInWithOtp` / `verifyOtp type=email`, same as Android). Apple and Google buttons only when `can()` is true.
- **Onboarding:** goal → about you (sex, age) → body (height and weight, cm/kg or ft/lb) → activity → diet → health disclaimer + consent → **plan summary** (calories and macros).
- **Tabs:**
  1. **Today**: calorie ring, macros, steps, streak, check-in card, habits.
  2. **Food**: day list with a date picker. The add sheet has Type / Photo / Say it. Swipe to edit or delete.
  3. **Coach**: chat with remaining-today count.
  4. **Progress**:
     - weight chart
     - check-ins list (view, edit, delete)
     - measurements
     - photos (with date, before/after compare)
     - habits history (delete, clear)
  5. **Me**:
     - profile and plan
     - reminders
     - Apple Health
     - units
     - privacy, terms, disclaimer
     - delete account
     - (Premium row hidden while dormant)
- **Paywall sheet** (dormant): $9.99/month, Restore Purchases, terms. It is never reachable while `paywall_enabled_ios=false`.
- **Widget** (small/medium): calories left, steps, streak.

## 4. Limits (server-enforced, already in `ai-feature-test`)

Free: chat 10, food_log 10, all else 0. Premium: chat 50, food_log 50, recipe 20, makeover 20, others 50. Limits reset at midnight UK time and are counted per account across both apps. While dormant, the iOS app gets Premium limits.

## 5. Analytics events (PostHog EU, no health values, no free text, no email)

`app_open`, `sign_in_started{method}`, `sign_in_completed{method}`, `onboarding_completed`, `food_logged{method:text|photo|voice}`, `ai_limit_hit{kind}`, `ai_error{kind,status}`, `coach_message_sent`, `checkin_saved|edited|deleted`, `habit_deleted`, `habits_cleared`, `measurement_saved{unit}`, `photo_added`, `reminder_toggled{type,on}`, `health_connected`, `widget_added`, `paywall_viewed`, `purchase_started|completed|restored`, `account_deleted`.

## 6. Design system

- **Type:** SF Pro via the system font with HIG text styles (largeTitle … caption2), all Dynamic Type-scaled.
- **Colour:** iOS semantic colours for surfaces and text (`systemBackground`, `secondarySystemGroupedBackground`, `label`, `secondaryLabel`, `separator`) so dark mode is automatic. Brand accents only:
  - `brand` `#5DBC01` (tint, rings, primary button)
  - `brandDeep` `#0E351D` (headings in light mode)
  - `brandSoft` `#EEF8E3` (light fills)
  
  Each has a dark-mode pair checked for 4.5:1 contrast.
- **Spacing:** 4-pt grid (4/8/12/16/20/24/32). Radius 10 for cards and 14 for sheets. Hit targets ≥ 44pt.
- **Components:**
  - `Screen` (large title + scroll)
  - `List`/`Row`/`Section` (inset grouped)
  - `Button` (filled/tinted/plain)
  - `Field`, `Ring`, `Stat`, `Chart`
  - `Sheet`, `EmptyState`, `Banner`, `Toast`
  
  Every component has an accessibility label and role, and haptics on success and error.

## 7. Backend and security audit

| # | Finding | Risk | Fix (Android-safe?) |
|---|---|---|---|
| 1 | RLS is on for all 14 tables. Member data is owner-only and coach access is limited to managed keys. | — | Keep. Add automated per-table RLS tests (Phase 5). |
| 2 | Progress photos are stored as base64 in `user_data` (up to 88 KB per row), not in a bucket. | Speed, not exposure (owner-only RLS). | See the open question on photo storage. |
| 3 | No global AI spend cap or kill switch. Legacy `ai` and `ai-test` are still deployed. | Bill risk. | §2 changes (safe: reuses the existing 503). |
| 4 | No per-minute burst limit on AI. | Abuse. | Burst limit (safe). |
| 5 | 9 SECURITY DEFINER functions are callable by signed-in users. Each checks `is_coach`/`is_main_admin` inside. `get_openai_key`, `is_premium` and `ai_*` are correctly not callable. | Low. | Keep. Add tests that a member gets nothing from them. |
| 6 | Leaked-password protection is off. Members use codes; coaches use passwords. | Low. | Turn on in the dashboard (safe). |
| 7 | `reports.user_id` foreign key has no index. Duplicate permissive policies on `profiles`/`user_data`. | Perf at scale. | Add the index (safe). Leave the policies (merging them touches the coach panel). |
| 8 | `import-recipe-images` has `verify_jwt=false` but checks a Vault token. | OK. | None. |
| 9 | Apple sign-in provider is not configured (email and Google only). | Blocks Apple login. | Phase 6 (needs the Apple account). |
| 10 | Scale today: 18 users, about 220 rows. All queries are primary-key lookups (`user_id,key`), so no N+1. | — | Load test in Phase 5. |

## 8. Risks

1. Two apps writing the same JSON blob → handled by compare-and-swap (§2).
2. Base64 photos slow the Progress tab → load the `progress-photos` key only on that screen, and cache it.
3. Android's paywall is live today. A global "free Premium" flag would change Android behaviour (see the open question on paywall scope).
4. The dates for limits (UK midnight) and the food log (local date) differ. Keep Android's rule and show the reset time in the UI.
5. Expo Go can't run 6 features, so they need real-device testing in Phase 6 before submission.
6. AI provider is OpenAI (existing). Health and AI disclaimer (guideline 1.4.1) and the crisis reply are already server-side.

## 9. Decisions (approved by the owner 2026-11-23: all recommendations)

- Q1 iOS-only paywall flag (`x-dropasize-client: ios`). Q2 keep inline photo format in v1, bucket in Phase 8.
- Q3 Android test builds via EAS cloud. Q4 load test on the live project, off-peak, low volume.
- Q5 PostHog EU + Sentry. Q6 iOS bundle id `com.zoistek.dropasize`.
- Email auth = Android's exact flow: email + password, 6-digit code to confirm a new account and to reset a password.

Original questions, kept for the record:

- **Q1 Paywall flag scope:**
  - (a) iOS-only flag: the app sends `x-dropasize-client: ios`. Recommended. A technical user could fake the header to get Premium limits, but the spend cap bounds the cost.
  - (b) One global flag: Android users also get Premium limits free, while Android still shows its paywall.
- **Q2 Photo storage:**
  - (a) Keep the inline format in v1 (zero Android risk, still owner-only) and move to a private bucket in Phase 8. Recommended.
  - (b) Private bucket now, with signed URLs, plus a small inline thumbnail so Android still shows iOS photos.
- **Q3** Android test builds via the free EAS cloud (recommended) or Android Studio locally?
- **Q4** Load test (Phase 5): Supabase branch (paid) or live project off-peak at low volume?
- **Q5** PostHog EU + Sentry OK?
- **Q6** iOS bundle id `com.zoistek.dropasize` OK?
