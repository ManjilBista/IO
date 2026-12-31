-- Run once in Supabase: SQL Editor
create table public.admins (user_id uuid primary key references auth.users on delete cascade);
alter table public.admins enable row level security;

create function public.is_admin() returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;

create table public.photos (
  id uuid primary key default gen_random_uuid(),
  path text not null, title text not null, description text, event_name text,
  event_date date, category text not null, created_at timestamptz not null default now()
);
alter table public.photos enable row level security;
create policy "public read" on public.photos for select using (true);
create policy "admin write" on public.photos for all to authenticated using (public.is_admin()) with check (public.is_admin());
grant select on public.photos to anon, authenticated;
grant insert, update, delete on public.photos to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 10485760, array['image/jpeg','application/pdf']);
create policy "admin media" on storage.objects for all to authenticated
  using (bucket_id = 'media' and public.is_admin()) with check (bucket_id = 'media' and public.is_admin());
