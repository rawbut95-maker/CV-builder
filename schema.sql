-- Run in Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.cvs (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  slug text not null unique,
  full_name text not null,
  data jsonb not null default '{}'::jsonb,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists cvs_slug_idx on public.cvs(slug);
create index if not exists cvs_owner_idx on public.cvs(owner_id);
alter table public.cvs enable row level security;

drop policy if exists "Public can read published CVs" on public.cvs;
create policy "Public can read published CVs" on public.cvs for select
using (published = true or auth.uid() = owner_id);

drop policy if exists "Users can create their own CV" on public.cvs;
create policy "Users can create their own CV" on public.cvs for insert to authenticated
with check (auth.uid() = owner_id);

drop policy if exists "Users can update their own CV" on public.cvs;
create policy "Users can update their own CV" on public.cvs for update to authenticated
using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

drop policy if exists "Users can delete their own CV" on public.cvs;
create policy "Users can delete their own CV" on public.cvs for delete to authenticated
using (auth.uid() = owner_id);

-- Create a PUBLIC bucket named cv-assets in Supabase Storage before running these policies.
insert into storage.buckets (id, name, public)
values ('cv-assets', 'cv-assets', true)
on conflict (id) do update set public = true;

drop policy if exists "Owners upload CV assets" on storage.objects;
create policy "Owners upload CV assets" on storage.objects for insert to authenticated
with check (bucket_id = 'cv-assets' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "Public read CV assets" on storage.objects;
create policy "Public read CV assets" on storage.objects for select to public
using (bucket_id = 'cv-assets');

drop policy if exists "Owners update CV assets" on storage.objects;
create policy "Owners update CV assets" on storage.objects for update to authenticated
using (bucket_id = 'cv-assets' and (storage.foldername(name))[1] = auth.uid()::text)
with check (bucket_id = 'cv-assets' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "Owners delete CV assets" on storage.objects;
create policy "Owners delete CV assets" on storage.objects for delete to authenticated
using (bucket_id = 'cv-assets' and (storage.foldername(name))[1] = auth.uid()::text);
