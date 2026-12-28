-- Run in a new Supabase project. Private per-user data; no public writes.
create table public.gainful_state (
 user_id uuid primary key references auth.users(id) on delete cascade,
 payload jsonb not null check (jsonb_typeof(payload) = 'object'),
 updated_at timestamptz not null default now()
);
alter table public.gainful_state enable row level security;
create policy own_state_select on public.gainful_state for select to authenticated using (auth.uid() = user_id);
create policy own_state_insert on public.gainful_state for insert to authenticated with check (auth.uid() = user_id);
create policy own_state_update on public.gainful_state for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy own_state_delete on public.gainful_state for delete to authenticated using (auth.uid() = user_id);
-- Initial snapshot schema, not a normalized production analytics schema.

-- Atomic optimistic concurrency: never silently overwrite another device.
create or replace function public.gainful_save_snapshot(p_payload jsonb,p_expected timestamptz)
returns timestamptz language plpgsql security invoker set search_path = '' as $$
declare v_stamp timestamptz;
begin
 if auth.uid() is null then raise exception 'Authentication required'; end if;
 if p_expected is null then
  insert into public.gainful_state(user_id,payload,updated_at) values(auth.uid(),p_payload,clock_timestamp()) on conflict(user_id) do nothing returning updated_at into v_stamp;
 else
  update public.gainful_state set payload=p_payload,updated_at=clock_timestamp() where user_id=auth.uid() and updated_at=p_expected returning updated_at into v_stamp;
 end if;
 if v_stamp is null then raise exception 'Backup changed; restore before saving'; end if;
 return v_stamp;
end; $$;
revoke all on function public.gainful_save_snapshot(jsonb,timestamptz) from public;
grant execute on function public.gainful_save_snapshot(jsonb,timestamptz) to authenticated;
