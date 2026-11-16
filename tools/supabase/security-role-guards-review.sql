-- REVIEW ONLY. Do not apply without explicit shared-database approval.
-- Preserve existing roles; additionally reject banned/deleted actors in privileged RPCs.
BEGIN;
CREATE OR REPLACE FUNCTION public.is_coach()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select private.member_status() = 'active' and exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'coach');
$function$;

CREATE OR REPLACE FUNCTION public.is_main_admin()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'auth'
AS $function$
  select private.member_status() = 'active' and lower(coalesce(auth.jwt() ->> 'email', '')) = 'omiadip308@gmail.com'
$function$;

COMMIT;

