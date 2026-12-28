-- Public read-only assets. Upload via trusted Supabase dashboard only.
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('exercise-images','exercise-images',true,2097152,array['image/webp','application/json'])
on conflict (id) do nothing;
-- Restrictive policy blocks client writes even if another permissive policy exists.
drop policy if exists gainful_no_client_image_writes on storage.objects;
create policy gainful_no_client_image_writes on storage.objects as restrictive for all to anon, authenticated
using (bucket_id <> 'exercise-images') with check (bucket_id <> 'exercise-images');
