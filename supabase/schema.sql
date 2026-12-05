-- GALLERY House of Saree: persistent content store.
-- Run once in Supabase SQL Editor.

create table if not exists public.gallery_content (
  id integer primary key check (id = 1),
  draft jsonb not null,
  published jsonb not null,
  draft_saved_at timestamptz,
  published_at timestamptz
);

alter table public.gallery_content enable row level security;
-- Intentionally no anon/authenticated policies. Netlify server-side service role only.

insert into public.gallery_content (id, draft, published)
values (
  1,
  '{"version":1,"images":{},"edits":{},"products":[],"settings":{"instagramUrl":"","whatsappNumber":"919994084089","whatsappMessage":"Hi, I''m interested in your saree collection."}}'::jsonb,
  '{"version":1,"images":{},"edits":{},"products":[],"settings":{"instagramUrl":"","whatsappNumber":"919994084089","whatsappMessage":"Hi, I''m interested in your saree collection."}}'::jsonb
)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('gallery-media', 'gallery-media', true, 83886080,
  array['image/jpeg','image/png','image/webp','image/avif','video/mp4','video/webm'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;
