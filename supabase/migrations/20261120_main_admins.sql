-- Main admins (can add/remove admins and reset coach passwords): the original owner plus two more.
-- They can't be removed from the panel.
create or replace function public.is_main_admin() returns boolean language sql stable security definer set search_path = public, auth as $$
  select private.member_status() = 'active'
     and lower(coalesce(auth.jwt() ->> 'email', '')) = any (array['omiadip308@gmail.com','dipakj49@gmail.com','info@zoistek.com'])
$$;

create or replace function public.admin_list() returns table(email text, is_main boolean, has_password boolean)
language sql stable security definer set search_path = public, auth as $$
  select u.email::text, lower(u.email) = any (array['omiadip308@gmail.com','dipakj49@gmail.com','info@zoistek.com']),
         coalesce(u.encrypted_password, '') <> ''
  from auth.users u join public.profiles p on p.id = u.id
  where p.role = 'coach' and (public.is_main_admin() or public.is_coach())
  order by 2 desc, 1
$$;

create or replace function public.admin_set(p_email text, p_admin boolean) returns text
language plpgsql security definer set search_path = public, auth as $$
declare uid uuid;
begin
  if not public.is_main_admin() then
    raise exception 'Only a main admin can add or remove admins.';
  end if;
  if lower(trim(p_email)) = any (array['omiadip308@gmail.com','dipakj49@gmail.com','info@zoistek.com']) then
    raise exception 'A main admin can''t be removed.';
  end if;
  select id into uid from auth.users where lower(email) = lower(trim(p_email));
  if uid is null then
    raise exception 'No account with that email. Ask them to sign up in the app first.';
  end if;
  update public.profiles set role = case when p_admin then 'coach' else 'member' end where id = uid;
  if not found then
    raise exception 'That account has no profile yet. Ask them to open the app once.';
  end if;
  return 'ok';
end $$;

update public.profiles set role = 'coach'
 where id in (select id from auth.users where lower(email) in ('dipakj49@gmail.com','info@zoistek.com'));
