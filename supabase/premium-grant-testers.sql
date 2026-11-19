-- Gives testers (and the account you give Google's reviewers) Premium without paying.
-- manual = true means the RevenueCat webhook never changes these rows. Edit the emails, then run in the Supabase SQL editor.
insert into public.premium_status (user_id, premium, manual, expires_at)
select id, true, true, null from auth.users
where lower(email) in (lower('tester1@example.com'), lower('tester2@example.com'))
on conflict (user_id) do update set premium = true, manual = true, expires_at = null, updated_at = now();

-- To take it away again:
-- update public.premium_status set premium = false, manual = false where user_id = (select id from auth.users where lower(email) = lower('tester1@example.com'));
