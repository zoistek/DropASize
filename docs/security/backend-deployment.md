# Supabase security deployment

Authorized by the user's request to deploy the prepared fixes while preserving normal app behaviour. Target: **jzctsfvowmuowfxaiayy**, DropASize. Completed 15 November 2026, America/Los_Angeles (16 November UTC).

## Deployed

| Component | Previous | Deployed |
|---|---:|---:|
| ai-feature-test | 7 | 8 |
| ai-test | 7 | 8 |
| ai | 11 | 12 |
| coach-account | 7 | 8 |
| delete-account | 7 | 8 |

JWT verification remains enabled on all five functions. Deployed sources were fetched back and matched to the reviewed source. Migration `security_active_coach_admin_guards` added active-status checks to the existing coach/admin helpers, preserving their existing signatures, roles and grants. Anonymous execution remains denied; authenticated execution remains enabled.

AI request/response shapes, prompts, quota numbers and category/counter behaviour were preserved. Pricing, billing, subscriptions, user interface and dependencies were not changed. Existing legitimate member/coach functionality is intended to remain compatible; inactive accounts and unauthorized privileged actions are now denied.

## Verification

- All 27 local test files passed before deployment, including the existing product/billing tests and mocked AI, password reset and deletion tests.
- Live database assertions checked active member/coach/admin claim contexts, banned/deleted coach denial, own-row reads, cross-member read/update denial, role escalation denial and avatar metadata ownership policies.
- All fixture changes used an explicit `BEGIN`/`ROLLBACK` transaction, plus a rollback subtransaction. **Zero fixture users remained.** The first fixture-test attempt was rejected by automatic review; the revised explicit-transaction test was accepted and passed. No real member record or file was used for destructive tests.
- Each function was deployed individually and its runtime/auth smoke tests checked OPTIONS 200, GET 405 and anonymous-token POST 401. No AI provider request or password/deletion action against a real account was made.
- Post-deployment security advisors show the same categories as before: three RLS/no-policy informational entries on server-only tables, intentional authenticated SECURITY DEFINER warnings, and leaked-password protection disabled. No automatic blanket grant/policy changes were made.
- A bounded log query for 04:53–04:57 UTC returned no error/fatal-level entries in the inspected function/edge log streams. This is not a guarantee of future behaviour or complete log coverage.
- The Vercel app and admin HTTP checks are recorded in the deployment smoke output. Their code was not changed during this backend deployment.

## Rollback

Original deployed function sources and metadata are in `rollback-functions/`. To restore a function, redeploy its corresponding original index.ts with JWT verification enabled. The exact previous SQL helper definitions are in `tools/supabase/security-role-guards-rollback.sql` and can be applied transactionally. No rollback was needed. Credential values and member data are not included in the backups.

## Remaining limits

Database tests used claim contexts, not real Auth sign-in sessions. Signed-in HTTP deletion/password changes, actual uploaded-file deletion and normal paid AI requests have not been exercised live; their handlers were tested with mocks and runtime/auth smoke checks. Existing real accounts were deliberately not used for destructive verification.

This deployment does not resolve the other findings: dependency updates, encrypted native token storage, durable blocking, cross-squad group access design, overlapping legacy AI allowance routes, durable consent, leaked-password configuration, independent key-backup verification, device testing or external scans. Do not report the entire client checklist as complete.
