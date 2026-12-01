-- =============================================================================
-- 0003  Row Level Security (exact live policy names and definitions)
--
-- vehicles        public: published rows only | admins: everything
-- vehicle_images  public: images of published vehicles only | admins: everything
-- admins          RLS enabled, NO policies (unreachable through the API)
--
-- All policies are PERMISSIVE (the default). Each is dropped by its exact
-- name before being created, so re-running never leaves duplicates.
-- =============================================================================

alter table public.vehicles enable row level security;
alter table public.vehicle_images enable row level security;
alter table public.admins enable row level security;

-- vehicles --------------------------------------------------------------------
drop policy if exists "Public can view published vehicles" on public.vehicles;
create policy "Public can view published vehicles"
  on public.vehicles
  for select
  to anon, authenticated
  using (is_published = true);

drop policy if exists "Admins can manage vehicles" on public.vehicles;
create policy "Admins can manage vehicles"
  on public.vehicles
  for all
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- vehicle_images --------------------------------------------------------------
drop policy if exists "Public can view images of published vehicles" on public.vehicle_images;
create policy "Public can view images of published vehicles"
  on public.vehicle_images
  for select
  to anon, authenticated
  using (
    exists (
      select 1
      from public.vehicles
      where vehicles.id = vehicle_images.vehicle_id
        and vehicles.is_published = true
    )
  );

drop policy if exists "Admins can manage vehicle images" on public.vehicle_images;
create policy "Admins can manage vehicle images"
  on public.vehicle_images
  for all
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));
