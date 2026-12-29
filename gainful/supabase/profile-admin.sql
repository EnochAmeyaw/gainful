-- Public avatars: anyone with URL can view. Only owner can write.
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types) values ('profile-photos','profile-photos',true,2097152,array['image/jpeg','image/png','image/webp']) on conflict (id) do nothing;
drop policy if exists gainful_avatar_owner on storage.objects;
create policy gainful_avatar_owner on storage.objects for all to authenticated using (bucket_id='profile-photos' and (storage.foldername(name))[1]=auth.uid()::text) with check (bucket_id='profile-photos' and (storage.foldername(name))[1]=auth.uid()::text);
drop policy if exists gainful_avatar_guard on storage.objects;
create policy gainful_avatar_guard on storage.objects as restrictive for all to anon,authenticated using (bucket_id<>'profile-photos' or (storage.foldername(name))[1]=auth.uid()::text) with check (bucket_id<>'profile-photos' or (storage.foldername(name))[1]=auth.uid()::text);
create table if not exists public.gainful_admins(user_id uuid primary key references auth.users(id) on delete cascade);
alter table public.gainful_admins enable row level security;
revoke all on public.gainful_admins from anon,authenticated;
create or replace function public.gainful_is_admin() returns boolean language sql stable security definer set search_path='' as $$ select exists(select 1 from public.gainful_admins where user_id=auth.uid()) $$;
revoke all on function public.gainful_is_admin() from public;
grant execute on function public.gainful_is_admin() to authenticated;
-- Run separately with your actual Authentication user UUID:
-- insert into public.gainful_admins(user_id) values ('YOUR-UUID');
