-- Admin-set AI limits go up to 1000 (ai_limit_defaults / ai_limit_overrides), so the quota counter must accept them too.
-- Before this, any limit above 50 made every request for that feature fail with "Invalid allowance".
create or replace function public.ai_feature_take(p_user uuid, p_kind text, p_limit integer)
returns integer language plpgsql set search_path to '' as $function$
declare d date := (now() at time zone 'Europe/London')::date; n integer;
begin
 if p_limit < 1 or p_limit > 1000 then raise exception 'Invalid allowance'; end if;
 insert into public.ai_feature_usage(user_id,day,kind,count) values(p_user,d,p_kind,0)
 on conflict (user_id,day,kind) do nothing;
 update public.ai_feature_usage set count=count+1
 where user_id=p_user and day=d and kind=p_kind and count<p_limit returning count into n;
 return coalesce(n,-1);
end $function$;
