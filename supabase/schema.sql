-- Run this file in Supabase Dashboard > SQL Editor.
-- OrderLink's first database foundation: business accounts, products and orders.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  created_at timestamptz not null default now()
);

create table if not exists public.businesses (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  slug text not null unique,
  phone text,
  whatsapp_number text,
  description text,
  address text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  name text not null,
  description text,
  price numeric(12,2) not null default 0 check (price >= 0),
  image_url text,
  category text,
  is_available boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  customer_name text not null,
  customer_phone text not null,
  delivery_address text,
  items jsonb not null default '[]'::jsonb,
  total numeric(12,2) not null default 0 check (total >= 0),
  status text not null default 'pending' check (status in ('pending','confirmed','preparing','completed','cancelled')),
  created_at timestamptz not null default now()
);

create index if not exists businesses_owner_id_idx on public.businesses(owner_id);
create index if not exists products_business_id_idx on public.products(business_id);
create index if not exists orders_business_id_idx on public.orders(business_id);

alter table public.profiles enable row level security;
alter table public.businesses enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;

drop policy if exists "Owners can read own profile" on public.profiles;
create policy "Owners can read own profile" on public.profiles for select to authenticated using (id = auth.uid());
drop policy if exists "Owners can update own profile" on public.profiles;
create policy "Owners can update own profile" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists "Public can view businesses" on public.businesses;
create policy "Public can view businesses" on public.businesses for select to anon, authenticated using (true);
drop policy if exists "Owners can insert own business" on public.businesses;
create policy "Owners can insert own business" on public.businesses for insert to authenticated with check (owner_id = auth.uid());
drop policy if exists "Owners can update own business" on public.businesses;
create policy "Owners can update own business" on public.businesses for update to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid());
drop policy if exists "Owners can delete own business" on public.businesses;
create policy "Owners can delete own business" on public.businesses for delete to authenticated using (owner_id = auth.uid());

drop policy if exists "Public can view available products" on public.products;
create policy "Public can view available products" on public.products for select to anon, authenticated using (is_available = true or exists (select 1 from public.businesses b where b.id = business_id and b.owner_id = auth.uid()));
drop policy if exists "Owners can add products" on public.products;
create policy "Owners can add products" on public.products for insert to authenticated with check (exists (select 1 from public.businesses b where b.id = business_id and b.owner_id = auth.uid()));
drop policy if exists "Owners can update products" on public.products;
create policy "Owners can update products" on public.products for update to authenticated using (exists (select 1 from public.businesses b where b.id = business_id and b.owner_id = auth.uid())) with check (exists (select 1 from public.businesses b where b.id = business_id and b.owner_id = auth.uid()));
drop policy if exists "Owners can delete products" on public.products;
create policy "Owners can delete products" on public.products for delete to authenticated using (exists (select 1 from public.businesses b where b.id = business_id and b.owner_id = auth.uid()));

drop policy if exists "Owners can view business orders" on public.orders;
create policy "Owners can view business orders" on public.orders for select to authenticated using (exists (select 1 from public.businesses b where b.id = business_id and b.owner_id = auth.uid()));
drop policy if exists "Anyone can place an order" on public.orders;
create policy "Anyone can place an order" on public.orders for insert to anon, authenticated with check (exists (select 1 from public.businesses b where b.id = business_id));
drop policy if exists "Owners can update business orders" on public.orders;
create policy "Owners can update business orders" on public.orders for update to authenticated using (exists (select 1 from public.businesses b where b.id = business_id and b.owner_id = auth.uid())) with check (exists (select 1 from public.businesses b where b.id = business_id and b.owner_id = auth.uid()));

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  business_name text;
  business_slug text;
begin
  insert into public.profiles (id, full_name, phone)
  values (
    new.id,
    new.raw_user_meta_data ->> 'full_name',
    new.raw_user_meta_data ->> 'phone'
  );

  business_name := nullif(trim(new.raw_user_meta_data ->> 'business_name'), '');
  if business_name is not null then
    business_slug := trim(both '-' from regexp_replace(lower(business_name), '[^a-z0-9]+', '-', 'g'));
    if business_slug = '' then business_slug := 'shop'; end if;
    business_slug := business_slug || '-' || substr(new.id::text, 1, 6);

    insert into public.businesses (owner_id, name, slug, phone, whatsapp_number)
    values (
      new.id,
      business_name,
      business_slug,
      new.raw_user_meta_data ->> 'phone',
      new.raw_user_meta_data ->> 'phone'
    );
  end if;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Table privileges are separate from RLS policies. These grants let the
-- authenticated business owner manage products through the Supabase client.
grant select on public.businesses to authenticated;
grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;
