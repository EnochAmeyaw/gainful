-- Requires profile-admin.sql. Preserve public reads; only allow admin writes to approved paths.
update storage.buckets set allowed_mime_types=array['image/webp','application/json','image/jpeg'] where id='exercise-images';
drop policy if exists gainful_no_client_image_writes on storage.objects;
drop policy if exists gainful_master_guard on storage.objects;
create policy gainful_master_guard on storage.objects as restrictive for all to authenticated using (bucket_id<>'exercise-images' or public.gainful_is_admin()) with check (bucket_id<>'exercise-images' or (public.gainful_is_admin() and (name='library.json' or name like 'approved/%')));
create policy gainful_no_client_image_writes on storage.objects as restrictive for all to anon using (bucket_id<>'exercise-images') with check (bucket_id<>'exercise-images');
drop policy if exists gainful_master_admin on storage.objects;
create policy gainful_master_admin on storage.objects for all to authenticated using (bucket_id='exercise-images' and public.gainful_is_admin()) with check (bucket_id='exercise-images' and public.gainful_is_admin() and (name='library.json' or name like 'approved/%'));
