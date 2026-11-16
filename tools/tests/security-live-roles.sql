-- Run only against the authorized project. Every fixture change is explicitly rolled back.
BEGIN;
DO $audit$
DECLARE a uuid := gen_random_uuid(); b uuid := gen_random_uuid(); c uuid := gen_random_uuid(); n integer; denied boolean;
BEGIN
  BEGIN
    INSERT INTO auth.users(id,email,raw_app_meta_data,raw_user_meta_data)
    VALUES (a,'security-a-'||a||'@example.invalid','{"security_audit":"deploy-20261115"}','{}'),
           (b,'security-b-'||b||'@example.invalid','{"security_audit":"deploy-20261115"}','{}'),
           (c,'security-coach-'||c||'@example.invalid','{"security_audit":"deploy-20261115"}','{}');
    UPDATE public.profiles SET role='coach' WHERE id=c;
    INSERT INTO public.user_data(user_id,key,value) VALUES(a,'security-audit','"a"'),(b,'security-audit','"b"');
    INSERT INTO storage.objects(bucket_id,name,owner_id) VALUES('avatars',a||'/security-audit.png',a::text),('avatars',b||'/security-audit.png',b::text);
    PERFORM set_config('request.jwt.claim.sub',a::text,true);
    PERFORM set_config('request.jwt.claims',jsonb_build_object('sub',a,'role','authenticated','email','fixture@example.invalid')::text,true);
    PERFORM set_config('role','authenticated',true);
    IF public.account_status()<>'active' OR public.is_coach() OR public.is_main_admin() THEN RAISE EXCEPTION 'Active member role regression'; END IF;
    SELECT count(*) INTO n FROM public.user_data WHERE user_id=a AND key='security-audit';
    IF n<>1 THEN RAISE EXCEPTION 'Member own-row read regression'; END IF;
    SELECT count(*) INTO n FROM public.user_data WHERE user_id=b AND key='security-audit';
    IF n<>0 THEN RAISE EXCEPTION 'Member can read another fixture'; END IF;
    UPDATE public.user_data SET value='"changed"' WHERE user_id=b AND key='security-audit';
    GET DIAGNOSTICS n=ROW_COUNT; IF n<>0 THEN RAISE EXCEPTION 'Member can update another fixture'; END IF;
    denied:=false;
    BEGIN UPDATE public.profiles SET role='coach' WHERE id=a; EXCEPTION WHEN insufficient_privilege THEN denied:=true; END;
    IF NOT denied THEN RAISE EXCEPTION 'Member role escalation allowed'; END IF;
    SELECT count(*) INTO n FROM storage.objects WHERE bucket_id='avatars' AND name=a||'/security-audit.png';
    IF n<>1 THEN RAISE EXCEPTION 'Own-avatar read regression'; END IF;
    SELECT count(*) INTO n FROM storage.objects WHERE bucket_id='avatars' AND name=b||'/security-audit.png';
    IF n<>0 THEN RAISE EXCEPTION 'Cross-avatar read allowed'; END IF;
    denied:=false;
    BEGIN INSERT INTO storage.objects(bucket_id,name,owner_id) VALUES('avatars',b||'/forbidden.png',a::text); EXCEPTION WHEN insufficient_privilege THEN denied:=true; END;
    IF NOT denied THEN RAISE EXCEPTION 'Cross-avatar write allowed'; END IF;
    PERFORM set_config('role','postgres',true);
    PERFORM set_config('request.jwt.claim.sub',c::text,true);
    PERFORM set_config('request.jwt.claims',jsonb_build_object('sub',c,'role','authenticated','email','omiadip308@gmail.com')::text,true);
    PERFORM set_config('role','authenticated',true);
    IF NOT public.is_coach() OR NOT public.is_main_admin() THEN RAISE EXCEPTION 'Active coach/admin role regression'; END IF;
    INSERT INTO public.coach_notes(user_id,body,created_by) VALUES(a,'Disposable audit note',c);
    PERFORM set_config('role','postgres',true);
    UPDATE auth.users SET banned_until=now()+interval '1 day' WHERE id=c;
    PERFORM set_config('role','authenticated',true);
    IF public.account_status()<>'banned' OR public.is_coach() OR public.is_main_admin() THEN RAISE EXCEPTION 'Banned coach/admin still authorised'; END IF;
    PERFORM set_config('role','postgres',true);
    DELETE FROM auth.users WHERE id=c;
    PERFORM set_config('role','authenticated',true);
    IF public.account_status()<>'deleted' OR public.is_coach() OR public.is_main_admin() THEN RAISE EXCEPTION 'Deleted coach/admin still authorised'; END IF;
    RAISE SQLSTATE 'PZ001' USING MESSAGE='Rollback disposable security fixtures';
  EXCEPTION WHEN SQLSTATE 'PZ001' THEN NULL;
  END;
END $audit$;
ROLLBACK;
SELECT 'Live role and RLS assertions passed; explicit transaction rolled back' AS result,
       (SELECT count(*) FROM auth.users WHERE raw_app_meta_data->>'security_audit'='deploy-20261115') AS remaining_test_users;
