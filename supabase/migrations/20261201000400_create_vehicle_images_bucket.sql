-- =============================================================================
-- 0004  Storage bucket "vehicle-images" (matches the existing project)
--
-- Public bucket: anyone can download a file through its public URL (needed by
-- the website). There is no public SELECT policy, so the bucket cannot be
-- listed. Only administrators (public.is_admin()) may list, upload, replace or
-- delete files, and only in this bucket. 5 MB per file; JPEG, PNG, WebP.
--
-- RLS on storage.objects is managed by Supabase; only policies are added.
-- Each policy is dropped by its exact name first, so re-running never
-- leaves duplicates.
-- =============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'vehicle-images',
  'vehicle-images',
  true,
  5242880, -- 5 MB
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
  set public             = excluded.public,
      file_size_limit    = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Admins can view vehicle image files" on storage.objects;
create policy "Admins can view vehicle image files"
  on storage.objects
  for select
  to authenticated
  using (bucket_id = 'vehicle-images' and (select public.is_admin()));

drop policy if exists "Admins can upload vehicle image files" on storage.objects;
create policy "Admins can upload vehicle image files"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'vehicle-images' and (select public.is_admin()));

drop policy if exists "Admins can update vehicle image files" on storage.objects;
create policy "Admins can update vehicle image files"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'vehicle-images' and (select public.is_admin()))
  with check (bucket_id = 'vehicle-images' and (select public.is_admin()));

drop policy if exists "Admins can delete vehicle image files" on storage.objects;
create policy "Admins can delete vehicle image files"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'vehicle-images' and (select public.is_admin()));
