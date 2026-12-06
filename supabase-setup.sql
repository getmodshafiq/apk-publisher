
-- APK PUBLISHER WEBSITE
-- Admin Email: professionaleditor301@gmail.com

-- 1. Create apps table

create table if not exists public.apps (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 70),
  icon_url text not null,
  app_url text not null,
  created_at timestamptz not null default now()
);

-- 2. Enable Row Level Security

alter table public.apps enable row level security;

-- 3. Public can view published apps

drop policy if exists "Anyone can view published apps"
on public.apps;

create policy "Anyone can view published apps"
on public.apps
for select
to anon, authenticated
using (true);

-- 4. Admin can publish apps

drop policy if exists "Admin can publish apps"
on public.apps;

create policy "Admin can publish apps"
on public.apps
for insert
to authenticated
with check (
  (auth.jwt() ->> 'email') = 'professionaleditor301@gmail.com'
);

-- 5. Admin can delete apps

drop policy if exists "Admin can delete apps"
on public.apps;

create policy "Admin can delete apps"
on public.apps
for delete
to authenticated
using (
  (auth.jwt() ->> 'email') = 'professionaleditor301@gmail.com'
);

-- 6. Create app-icons storage bucket

insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values (
  'app-icons',
  'app-icons',
  true,
  3145728,
  array['image/png','image/jpeg','image/webp']
)
on conflict (id) do update
set
  public = true,
  file_size_limit = 3145728,
  allowed_mime_types = array['image/png','image/jpeg','image/webp'];

-- 7. Public can view app icons

drop policy if exists "Public can view app icons"
on storage.objects;

create policy "Public can view app icons"
on storage.objects
for select
to anon, authenticated
using (
  bucket_id = 'app-icons'
);

-- 8. Admin can upload app icons

drop policy if exists "Admin can upload app icons"
on storage.objects;

create policy "Admin can upload app icons"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'app-icons'
  and (auth.jwt() ->> 'email') = 'professionaleditor301@gmail.com'
);

-- 9. Admin can delete app icons

drop policy if exists "Admin can delete app icons"
on storage.objects;

create policy "Admin can delete app icons"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'app-icons'
  and (auth.jwt() ->> 'email') = 'professionaleditor301@gmail.com'
);
