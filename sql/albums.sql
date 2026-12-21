-- Run this ONCE in Supabase > SQL Editor (event albums + client downloads)
-- Needs shop.sql to have been run before (it creates the private "originals" bucket).

-- 1) albums (public info only)
create table if not exists albums(
  id uuid primary key default gen_random_uuid(),
  title text not null check(char_length(title) between 1 and 120),
  event_date date,
  description text check(char_length(description) <= 1000),
  listed boolean not null default true,              -- show in Portfolio > Events
  cover_url text, cover_thumb text, cover_w int, cover_h int,
  photo_count int not null default 0,
  created_at timestamptz not null default now());

-- 2) photos in an album: the web-size copies used for viewing (public)
create table if not exists album_photos(
  id uuid primary key default gen_random_uuid(),
  album_id uuid not null references albums on delete cascade,
  url text not null, thumb text not null, path text not null, thumb_path text not null,
  width int not null, height int not null,
  position int not null default 0,
  created_at timestamptz not null default now());
create index if not exists album_photos_album on album_photos(album_id, position);

-- 3) the original full-quality files (PRIVATE: never readable from the website)
create table if not exists album_files(
  photo_id uuid primary key references album_photos on delete cascade,
  album_id uuid not null references albums on delete cascade,
  orig_path text not null unique, orig_name text not null, orig_size bigint not null default 0);
create index if not exists album_files_album on album_files(album_id);

-- 4) the client download link (PRIVATE)
create table if not exists album_secrets(
  album_id uuid primary key references albums on delete cascade,
  token text not null unique default replace(gen_random_uuid()::text, '-', ''),
  download_enabled boolean not null default true,
  external_url text check(external_url is null or char_length(external_url) <= 500));

-- 5) who can do what
alter table albums enable row level security;
alter table album_photos enable row level security;
alter table album_files enable row level security;
alter table album_secrets enable row level security;
create policy "public read albums" on albums for select using(true);
create policy "public read album photos" on album_photos for select using(true);
create policy "admin albums" on albums for all to authenticated using(true) with check(true);
create policy "admin album photos" on album_photos for all to authenticated using(true) with check(true);
create policy "admin album files" on album_files for all to authenticated using(true) with check(true);
create policy "admin album secrets" on album_secrets for all to authenticated using(true) with check(true);
grant select on albums, album_photos to anon, authenticated;
grant all on albums, album_photos, album_files, album_secrets to authenticated;

-- 6) keep the photo count and the cover up to date automatically
create or replace function album_photo_ins() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update albums set photo_count = photo_count + 1,
    cover_url = coalesce(cover_url, new.url), cover_thumb = coalesce(cover_thumb, new.thumb),
    cover_w = coalesce(cover_w, new.width), cover_h = coalesce(cover_h, new.height)
  where id = new.album_id;
  return new;
end $$;
drop trigger if exists album_photo_ins on album_photos;
create trigger album_photo_ins after insert on album_photos for each row execute function album_photo_ins();

create or replace function album_photo_del() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update albums set photo_count = greatest(photo_count - 1, 0) where id = old.album_id;
  update albums a set (cover_url, cover_thumb, cover_w, cover_h) =
    (select p.url, p.thumb, p.width, p.height from album_photos p where p.album_id = old.album_id order by p.position, p.created_at limit 1)
  where a.id = old.album_id and a.cover_url = old.url;
  return old;
end $$;
drop trigger if exists album_photo_del on album_photos;
create trigger album_photo_del after delete on album_photos for each row execute function album_photo_del();

-- 7) client download: anyone holding the secret link can list and download the originals,
--    but only while "download" is switched on for that album
create or replace function album_download(p_token text) returns json
language plpgsql security definer stable set search_path = public as $$
declare s record; a record; files json;
begin
  select * into s from album_secrets where token = p_token and download_enabled;
  if not found then return null; end if;
  select * into a from albums where id = s.album_id;
  select coalesce(json_agg(json_build_object('id', f.photo_id, 'name', f.orig_name, 'size', f.orig_size,
           'path', f.orig_path, 'thumb', p.thumb, 'w', p.width, 'h', p.height) order by p.position, p.created_at), '[]'::json)
    into files from album_files f join album_photos p on p.id = f.photo_id where f.album_id = s.album_id;
  return json_build_object('title', a.title, 'event_date', a.event_date, 'external_url', s.external_url, 'files', files);
end $$;
grant execute on function album_download(text) to anon, authenticated;

create or replace function can_download(p_name text) returns boolean
language sql security definer stable set search_path = public as $$
  select exists(select 1 from album_files f join album_secrets s on s.album_id = f.album_id
                where f.orig_path = p_name and s.download_enabled) $$;
grant execute on function can_download(text) to anon, authenticated;

-- the private "originals" bucket stays closed, except for files of albums with download switched on
create policy "client downloads" on storage.objects for select to anon
  using (bucket_id = 'originals' and public.can_download(name));
