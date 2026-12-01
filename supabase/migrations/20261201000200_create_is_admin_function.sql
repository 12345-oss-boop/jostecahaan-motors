-- =============================================================================
-- 0002  public.is_admin()
--
-- Exact definition from the existing database. SECURITY DEFINER so it can read
-- public.admins; search_path is empty and objects are schema-qualified.
-- Executable by signed-in users only (anon and PUBLIC revoked), as live.
-- =============================================================================

create function public.is_admin()
 returns boolean
 language sql
 stable
 security definer
 set search_path to ''
as $function$
  select exists (
    select 1
    from public.admins
    where user_id = (select auth.uid())
  );
$function$;

revoke all on function public.is_admin() from public;
revoke all on function public.is_admin() from anon;
grant execute on function public.is_admin() to authenticated;
