-- Run this in Supabase > SQL Editor
create table photos(id uuid primary key default gen_random_uuid(),url text not null,path text not null,
 category text not null check(category in('events','nature','street','mono')),title text,
 width int not null,height int not null,created_at timestamptz default now());
create table likes(id bigserial primary key,photo_id uuid references photos on delete cascade,visitor text not null,
 created_at timestamptz default now(),unique(photo_id,visitor));
create table comments(id bigserial primary key,photo_id uuid references photos on delete cascade,
 name text not null check(char_length(name) between 1 and 60),body text not null check(char_length(body) between 1 and 500),
 created_at timestamptz default now());
create table bookings(id bigserial primary key,name text not null check(char_length(name)<=100),
 email text not null check(char_length(email)<=200),phone text check(char_length(phone)<=40),event_type text,event_date date,
 message text check(char_length(message)<=2000),created_at timestamptz default now());
alter table photos enable row level security; alter table likes enable row level security;
alter table comments enable row level security; alter table bookings enable row level security;
create policy "public read" on photos for select using(true);
create policy "public read" on likes for select using(true);
create policy "public read" on comments for select using(true);
create policy "public like" on likes for insert to anon,authenticated with check(true);
create policy "public comment" on comments for insert to anon,authenticated with check(true);
create policy "public book" on bookings for insert to anon,authenticated with check(true);
create policy "admin read" on bookings for select to authenticated using(true);
create policy "admin del" on bookings for delete to authenticated using(true);
create policy "admin del" on comments for delete to authenticated using(true);
create policy "admin all" on photos for all to authenticated using(true) with check(true);
insert into storage.buckets(id,name,public) values('photos','photos',true);
create policy "admin storage" on storage.objects for all to authenticated using(bucket_id='photos') with check(bucket_id='photos');
