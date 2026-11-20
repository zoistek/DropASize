-- Premium allowances go up to 50 a day; the old cap of 20 made every Premium AI request fail ("Invalid allowance" -> 503).
create or replace function public.ai_feature_take(p_user uuid, p_kind text, p_limit integer) returns integer language plpgsql set search_path = '' as $$
declare d date := (now() at time zone 'Europe/London')::date; n integer;
begin
 if p_limit < 1 or p_limit > 50 then raise exception 'Invalid allowance'; end if;
 insert into public.ai_feature_usage(user_id,day,kind,count) values(p_user,d,p_kind,0)
 on conflict (user_id,day,kind) do nothing;
 update public.ai_feature_usage set count=count+1
 where user_id=p_user and day=d and kind=p_kind and count<p_limit returning count into n;
 return coalesce(n,-1);
end $$;
