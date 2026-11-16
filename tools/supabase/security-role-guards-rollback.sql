-- Restores the exact definitions observed during the read-only audit.
BEGIN;
CREATE OR REPLACE FUNCTION public.is_coach()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'coach');
$function$;

CREATE OR REPLACE FUNCTION public.is_main_admin()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'auth'
AS $function$
  select lower(coalesce(auth.jwt() ->> 'email', '')) = 'omiadip308@gmail.com'
$function$;

COMMIT;

