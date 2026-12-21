-- Run this ONCE in Supabase > SQL Editor (adds the public "View full album" link)

alter table albums add column if not exists full_album_url text
  check(full_album_url is null or char_length(full_album_url) <= 500);

-- copy the link you already saved in the admin, so the button works straight away
update albums a set full_album_url = s.external_url
from album_secrets s
where s.album_id = a.id and a.full_album_url is null and s.external_url is not null;
