-- 004 FR-9 (owner decision 2026-12-14): coaches see every member's sign-up answers, whatever the share setting.
-- Cycle data stays out, as before.
create or replace function public.coach_signup_answers(p_user uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select case when public.is_coach() then jsonb_build_object(
           'shared', true,
           'answers', (select public.as_json(d.value) - array['cycleOn','cycleLen','periodStart','cycle','symptoms']
                         from public.user_data d where d.user_id = p_user and d.key = 'signup-answers'))
         end
$$;
revoke all on function public.coach_signup_answers(uuid) from public, anon;
grant execute on function public.coach_signup_answers(uuid) to authenticated;
