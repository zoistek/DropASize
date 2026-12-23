-- 004 FR-9: every sign-up quiz answer is kept as one record, user_data key 'signup-answers'
-- (written by the app, own-row RLS as for every other key; old app versions simply don't write it).
-- Coaches read it with coach_signup_answers(), under the same consent rule as the profile:
-- full answers only when the member shares with their coach (cycle data never).

create or replace function public.coach_signup_answers(p_user uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  with s as (select public.member_shares_with_coach(p_user::text) shared)
  select case when public.is_coach() then jsonb_build_object(
           'shared', s.shared,
           'answers', case when s.shared then
             (select public.as_json(d.value) - array['cycleOn','cycleLen','periodStart','cycle','symptoms']
                from public.user_data d where d.user_id = p_user and d.key = 'signup-answers') end)
         end
  from s
$$;
revoke all on function public.coach_signup_answers(uuid) from public, anon;
grant execute on function public.coach_signup_answers(uuid) to authenticated;

-- Members who signed up before this: build the record from their saved profile and training choices.
-- updated_at keeps the profile's time so the panel's "last active" doesn't jump.
insert into public.user_data (user_id, key, value, updated_at)
select pr.user_id, 'signup-answers',
       to_jsonb((
         (select coalesce(jsonb_object_agg(k, v), '{}'::jsonb) from jsonb_each(public.as_json(pr.value)) e(k, v)
           where k in ('name','age','sex','height','heightUnit','weight','weightUnit','goal','activity','style','diet','country','stores',
                       'cookPref','cuisines','health','sleep','stress','why','forWho','event','tier','inviteUsed','consent','joined')
             and v is not null and v <> '""'::jsonb and v <> 'null'::jsonb)
         || jsonb_build_object('v', 1, 'source', 'backfill', 'at', pr.updated_at)
         || jsonb_strip_nulls(jsonb_build_object('train', coalesce(public.as_json(pr.value) -> 'train', public.as_json(tp.value))))
       )::text),
       pr.updated_at
from public.user_data pr
left join public.user_data tp on tp.user_id = pr.user_id and tp.key = 'training-prefs'
where pr.key = 'profile' and jsonb_typeof(public.as_json(pr.value)) = 'object'
on conflict (user_id, key) do nothing;
