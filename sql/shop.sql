-- Run this once in Supabase > SQL Editor (selling photos: prices, private clean files, orders)

-- 1) sale info on each photo (public: the site needs it to show "Buy")
alter table photos add column if not exists price numeric(10,2) check (price is null or price >= 0);
alter table photos add column if not exists currency text not null default 'LKR' check (currency in ('LKR','USD'));
alter table photos add column if not exists for_sale boolean not null default false;

-- 2) the clean (watermark-free) files live in a PRIVATE bucket, visible to the admin only
create table if not exists photo_files(
  photo_id uuid primary key references photos on delete cascade,
  path text not null, name text, size bigint, created_at timestamptz default now());
alter table photo_files enable row level security;
create policy "admin files" on photo_files for all to authenticated using(true) with check(true);
grant all on photo_files to authenticated;
insert into storage.buckets(id,name,public) values('originals','originals',false) on conflict (id) do nothing;
create policy "admin originals" on storage.objects for all to authenticated
  using(bucket_id='originals') with check(bucket_id='originals');

-- 3) purchase requests
create table if not exists orders(
  id uuid primary key default gen_random_uuid(),
  photo_id uuid references photos on delete set null,
  photo_title text, price numeric(10,2), currency text,
  buyer_name text not null check(char_length(buyer_name) between 1 and 100),
  buyer_email text not null check(char_length(buyer_email) between 3 and 200),
  buyer_phone text check(char_length(buyer_phone) <= 40),
  note text check(char_length(note) <= 1000),
  status text not null default 'pending' check(status in ('pending','paid','delivered','cancelled')),
  created_at timestamptz default now());
alter table orders enable row level security;
create policy "anyone can request" on orders for insert to anon,authenticated with check(true);
create policy "admin reads orders" on orders for select to authenticated using(true);
create policy "admin updates orders" on orders for update to authenticated using(true) with check(true);
create policy "admin deletes orders" on orders for delete to authenticated using(true);
grant insert on orders to anon, authenticated;
grant select, update, delete on orders to authenticated;

-- 4) the price always comes from the database, so a buyer can never set their own price
create or replace function orders_fill() returns trigger
language plpgsql security definer set search_path = public as $$
declare p record;
begin
  select price, currency, for_sale, title into p from photos where id = new.photo_id;
  if not found or p.for_sale is not true or p.price is null then
    raise exception 'This photo is not for sale';
  end if;
  new.price := p.price; new.currency := p.currency; new.photo_title := p.title; new.status := 'pending';
  return new;
end $$;
drop trigger if exists orders_fill on orders;
create trigger orders_fill before insert on orders for each row execute function orders_fill();
