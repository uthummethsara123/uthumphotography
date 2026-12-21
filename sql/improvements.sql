-- Run this ONCE in Supabase > SQL Editor, BEFORE uploading the new site files.

-- 1) fast thumbnails: the small version of each photo used in the gallery
alter table photos add column if not exists thumb text;

-- 2) anti-spam: a private log of recent requests (RLS on + no policies = the website cannot read it)
create table if not exists rate_log(
  id bigserial primary key,
  ip text not null,
  kind text not null,
  at timestamptz not null default now());
alter table rate_log enable row level security;
create index if not exists rate_log_lookup on rate_log(kind, ip, at);

create or replace function rate_limit(k text, lim int, win interval) returns void
language plpgsql security definer set search_path = public as $$
declare hdr text := nullif(current_setting('request.headers', true), ''); v_ip text; n int;
begin
  if hdr is null then return; end if;            -- not a web request (e.g. SQL editor): no limit
  v_ip := btrim(split_part(coalesce((hdr::json)->>'x-forwarded-for', ''), ',', 1));
  if v_ip = '' then return; end if;              -- unknown address: do not risk blocking everyone
  if random() < 0.02 then delete from rate_log where at < now() - interval '1 day'; end if;
  select count(*) into n from rate_log where kind = k and ip = v_ip and at > now() - win;
  if n >= lim then raise exception 'Too many requests. Please try again later.'; end if;
  insert into rate_log(ip, kind) values (v_ip, k);
end $$;

-- comments: max 5 per 10 minutes per visitor address, and no links
create or replace function guard_comment() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.body ~* '(https?://|www\.)' or new.name ~* '(https?://|www\.)' then
    raise exception 'Links are not allowed in comments.';
  end if;
  perform rate_limit('comment', 5, interval '10 minutes');
  return new;
end $$;
drop trigger if exists comments_guard on comments;
create trigger comments_guard before insert on comments for each row execute function guard_comment();

-- bookings: max 3 per hour
create or replace function guard_booking() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  perform rate_limit('booking', 3, interval '1 hour');
  return new;
end $$;
drop trigger if exists bookings_guard on bookings;
create trigger bookings_guard before insert on bookings for each row execute function guard_booking();

-- purchase requests: max 5 per hour
create or replace function guard_order() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  perform rate_limit('order', 5, interval '1 hour');
  return new;
end $$;
drop trigger if exists orders_guard on orders;
create trigger orders_guard before insert on orders for each row execute function guard_order();

-- likes: the visitor id must look like a real id, and max 60 likes per hour per address
create or replace function guard_like() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.visitor !~* '^[0-9a-f-]{36}$' then raise exception 'Invalid request.'; end if;
  perform rate_limit('like', 60, interval '1 hour');
  return new;
end $$;
drop trigger if exists likes_guard on likes;
create trigger likes_guard before insert on likes for each row execute function guard_like();
