-- =============================================================================
-- 0005  API grants and least-privilege housekeeping
--
-- The existing project lacks the table grants the website and administrator
-- need, and gives the API roles privileges they never use. This migration:
--   * grants SELECT to anon/authenticated (RLS still limits rows to
--     is_published = true and their images),
--   * grants INSERT/UPDATE/DELETE to authenticated (RLS limits them to admins),
--   * revokes TRUNCATE, REFERENCES and TRIGGER (TRUNCATE is not subject to RLS),
--   * keeps public.admins unreachable through the API,
--   * keeps is_admin() executable by signed-in users only.
--
-- Every privilege is named explicitly (no "ALL"), so the rollback in
-- supabase/README.md restores the previous state exactly.
-- Safe to re-run. Changes NO tables, columns, data, indexes, policies or
-- storage settings. Public image downloads are unaffected.
-- MFA is deliberately NOT included (future migration after enrolment).
-- =============================================================================

-- Public website reads (RLS filters rows)
grant select on public.vehicles, public.vehicle_images to anon, authenticated;

-- Administrator writes (RLS allows only public.is_admin())
grant insert, update, delete on public.vehicles, public.vehicle_images to authenticated;
revoke insert, update, delete on public.vehicles, public.vehicle_images from anon;

-- Privileges no API role needs
revoke truncate, references, trigger
  on public.vehicles, public.vehicle_images, public.admins
  from anon, authenticated;

-- Admin allow-list: no API access
revoke select, insert, update, delete on public.admins from anon, authenticated;

-- is_admin(): signed-in users only (already true live; makes fresh projects match)
revoke all on function public.is_admin() from public;
revoke all on function public.is_admin() from anon;
grant execute on function public.is_admin() to authenticated;
