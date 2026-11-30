-- Row-level security tests. Paste into the Supabase SQL editor (or run with execute_sql).
-- Each block impersonates a real role, tries to read/write data it must not reach, then RAISES on purpose
-- so everything is rolled back: nothing is ever saved. Read the result in the error message.
-- Expected: every "others_*" count 0, every attack "blocked" or "rows=0".
-- Last run 2026-11-23: all passed (member: 13 attacks blocked, 0 foreign rows readable; anon: 0 rows, insert blocked).

-- 1) A signed-in member (the oldest non-coach account) — reads
do $$
declare me uuid := (select id from public.profiles where role is distinct from 'coach' order by created_at limit 1); r text := ''; n bigint;
begin
  if me is null then raise exception 'INCONCLUSIVE: no member profile to test with'; end if;
  perform set_config('request.jwt.claims', json_build_object('sub', me::text, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  select count(*) into n from public.user_data where user_id <> me; r := r || 'others_user_data=' || n || '; ';
  select count(*) into n from public.profiles where id <> me; r := r || 'others_profiles=' || n || '; ';
  select count(*) into n from public.premium_status where user_id <> me; r := r || 'others_premium=' || n || '; ';
  select count(*) into n from public.coach_notes where user_id <> me; r := r || 'others_coach_notes=' || n || '; ';
  select count(*) into n from public.reports where user_id <> me; r := r || 'others_reports=' || n || '; ';
  select count(*) into n from public.ai_usage where user_id <> me; r := r || 'others_ai_usage=' || n || '; ';
  select count(*) into n from public.shared_docs where collection = 'clients' and doc_id <> me::text; r := r || 'others_client_docs=' || n || '; ';
  select count(*) into n from storage.objects where bucket_id = 'avatars' and (storage.foldername(name))[1] <> me::text; r := r || 'others_avatars=' || n || '; ';
  raise exception 'MEMBER_READS (rolled back): %', r;
end $$;

-- 2) The same member — write attacks
do $$
declare
  me uuid := (select id from public.profiles where role is distinct from 'coach' order by created_at limit 1);
  other uuid := (select id from public.profiles where role is distinct from 'coach' order by created_at offset 1 limit 1);
  r text := ''; n int;
begin
  -- Needs two different members, or the "0 rows" results would prove nothing.
  if me is null or other is null or me = other then raise exception 'INCONCLUSIVE: need two member profiles to test with'; end if;
  perform set_config('request.jwt.claims', json_build_object('sub', me::text, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  begin insert into public.user_data(user_id, key, value) values (other, 'rls-test', '"x"'); r := r || 'insert_other_user_data=ALLOWED; '; exception when others then r := r || 'insert_other_user_data=blocked; '; end;
  begin update public.user_data set value = '"x"' where user_id = other; get diagnostics n = row_count; r := r || 'update_other_user_data_rows=' || n || '; '; exception when others then r := r || 'update_other_user_data=blocked; '; end;
  begin delete from public.user_data where user_id = other; get diagnostics n = row_count; r := r || 'delete_other_user_data_rows=' || n || '; '; exception when others then r := r || 'delete_other_user_data=blocked; '; end;
  begin insert into public.premium_status(user_id, premium) values (me, true); r := r || 'grant_self_premium=ALLOWED; '; exception when others then r := r || 'grant_self_premium=blocked; '; end;
  begin update public.premium_status set premium = true where user_id = me; get diagnostics n = row_count; r := r || 'update_self_premium_rows=' || n || '; '; exception when others then r := r || 'update_self_premium=blocked; '; end;
  begin update public.profiles set role = 'coach' where id = me; get diagnostics n = row_count; r := r || 'self_promote_coach_rows=' || n || '; '; exception when others then r := r || 'self_promote_coach=blocked; '; end;
  begin update public.profiles set display_name = 'x' where id = other; get diagnostics n = row_count; r := r || 'update_other_profile_rows=' || n || '; '; exception when others then r := r || 'update_other_profile=blocked; '; end;
  begin insert into public.coach_notes(user_id, body, created_by) values (me, 'x', me); r := r || 'member_writes_coach_note=ALLOWED; '; exception when others then r := r || 'member_writes_coach_note=blocked; '; end;
  begin insert into public.shared_docs(collection, doc_id, data) values ('config', 'rls-test', '{}'); r := r || 'write_shared_config=ALLOWED; '; exception when others then r := r || 'write_shared_config=blocked; '; end;
  begin insert into public.shared_docs(collection, doc_id, data) values ('squad', other::text, '{}'); r := r || 'write_shared_as_other=ALLOWED; '; exception when others then r := r || 'write_shared_as_other=blocked; '; end;
  begin perform public.ai_feature_take(me, 'chat', 50); r := r || 'call_ai_feature_take=ALLOWED; '; exception when others then r := r || 'call_ai_feature_take=blocked; '; end;
  begin perform public.is_premium(other); r := r || 'call_is_premium_other=ALLOWED; '; exception when others then r := r || 'call_is_premium_other=blocked; '; end;
  begin insert into public.recipes(id, title, published) values ('rls-test', 'x', true); r := r || 'member_publishes_recipe=ALLOWED; '; exception when others then r := r || 'member_publishes_recipe=blocked; '; end;
  raise exception 'MEMBER_WRITES (rolled back): %', r;
end $$;

-- 3) Signed out (anon)
do $$
declare r text := ''; n bigint; t text;
begin
  perform set_config('request.jwt.claims', json_build_object('role', 'anon')::text, true);
  execute 'set local role anon';
  foreach t in array array['user_data','profiles','premium_status','coach_notes','reports','ai_usage','shared_docs','recipes'] loop
    begin execute format('select count(*) from public.%I', t) into n; r := r || t || '=' || n || '; '; exception when others then r := r || t || '=denied; '; end;
  end loop;
  begin insert into public.user_data(user_id, key, value) values (gen_random_uuid(), 'x', '"x"'); r := r || 'anon_insert=ALLOWED; '; exception when others then r := r || 'anon_insert=blocked; '; end;
  raise exception 'ANON (rolled back): %', r;
end $$;
