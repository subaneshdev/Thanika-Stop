-- Thanika Stop · Storage buckets and policies (§9.5)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('grievance-media', 'grievance-media', false, 5242880,
   array['image/jpeg','image/png','image/webp','audio/webm','audio/ogg','audio/mp4']),
  ('public-assets', 'public-assets', true, 5242880,
   array['image/jpeg','image/png','image/webp','image/avif'])
on conflict (id) do nothing;

-- Citizens upload into their own folder: {uid}/{grievance_id}/{uuid}.{ext}
create policy gm_citizen_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'grievance-media' and (storage.foldername(name))[1] = auth.uid()::text);

create policy gm_citizen_read on storage.objects for select to authenticated
  using (bucket_id = 'grievance-media' and (storage.foldername(name))[1] = auth.uid()::text);

-- Staff read everything in the bucket and upload resolution photos under staff/{grievance_id}/...
create policy gm_staff_read on storage.objects for select to authenticated
  using (bucket_id = 'grievance-media' and public.is_staff());

create policy gm_staff_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'grievance-media' and public.is_staff() and (storage.foldername(name))[1] = 'staff');

-- public-assets: anyone reads, staff write
create policy pa_read on storage.objects for select using (bucket_id = 'public-assets');
create policy pa_staff_write on storage.objects for insert to authenticated
  with check (bucket_id = 'public-assets' and public.staff_role_of() in ('super_admin','coordinator'));
create policy pa_staff_update on storage.objects for update to authenticated
  using (bucket_id = 'public-assets' and public.staff_role_of() in ('super_admin','coordinator'));
create policy pa_staff_delete on storage.objects for delete to authenticated
  using (bucket_id = 'public-assets' and public.staff_role_of() in ('super_admin','coordinator'));
