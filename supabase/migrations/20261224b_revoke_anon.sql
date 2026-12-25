-- Security hardening (final release audit): signed-out users (anon) never read or write these tables.
-- RLS already blocks every row for anon (no anon policies); this removes the unused grants as a second lock.
-- recipe_library keeps its anon SELECT (it has an anon policy on purpose).
revoke all on table public.ai_usage, public.coach_emails, public.coach_notes, public.premium_status, public.profiles,
  public.recipes, public.reports, public.shared_docs, public.user_data, public._nt_unpublished_20261221 from anon;
