-- OrderLink platform administrator role and access policies.
-- Safe to run in Supabase SQL Editor more than once.

alter table public.profiles
  add column if not exists role text not null default 'business_owner';

alter table public.profiles
  drop constraint if exists profiles_role_check;
alter table public.profiles
  add constraint profiles_role_check
  check (role in ('business_owner', 'admin'));

-- Users may edit their profile details, but cannot change their own role.
revoke update on public.profiles from authenticated;
grant select on public.profiles to authenticated;
grant update (full_name, phone) on public.profiles to authenticated;

-- Admins can inspect all profiles and manage platform records.
drop policy if exists "Admins can view all profiles" on public.profiles;
create policy "Admins can view all profiles"
  on public.profiles for select to authenticated
  using (exists (
    select 1 from public.profiles me
    where me.id = auth.uid() and me.role = 'admin'
  ));

drop policy if exists "Admins can view all businesses" on public.businesses;
create policy "Admins can view all businesses"
  on public.businesses for select to authenticated
  using (exists (
    select 1 from public.profiles me
    where me.id = auth.uid() and me.role = 'admin'
  ));

drop policy if exists "Admins can update businesses" on public.businesses;
create policy "Admins can update businesses"
  on public.businesses for update to authenticated
  using (exists (
    select 1 from public.profiles me
    where me.id = auth.uid() and me.role = 'admin'
  ))
  with check (exists (
    select 1 from public.profiles me
    where me.id = auth.uid() and me.role = 'admin'
  ));

drop policy if exists "Admins can delete businesses" on public.businesses;
create policy "Admins can delete businesses"
  on public.businesses for delete to authenticated
  using (exists (
    select 1 from public.profiles me
    where me.id = auth.uid() and me.role = 'admin'
  ));

drop policy if exists "Admins can view all products" on public.products;
create policy "Admins can view all products"
  on public.products for select to authenticated
  using (exists (
    select 1 from public.profiles me
    where me.id = auth.uid() and me.role = 'admin'
  ));

drop policy if exists "Admins can update products" on public.products;
create policy "Admins can update products"
  on public.products for update to authenticated
  using (exists (
    select 1 from public.profiles me
    where me.id = auth.uid() and me.role = 'admin'
  ))
  with check (exists (
    select 1 from public.profiles me
    where me.id = auth.uid() and me.role = 'admin'
  ));

drop policy if exists "Admins can delete products" on public.products;
create policy "Admins can delete products"
  on public.products for delete to authenticated
  using (exists (
    select 1 from public.profiles me
    where me.id = auth.uid() and me.role = 'admin'
  ));

drop policy if exists "Admins can view all orders" on public.orders;
create policy "Admins can view all orders"
  on public.orders for select to authenticated
  using (exists (
    select 1 from public.profiles me
    where me.id = auth.uid() and me.role = 'admin'
  ));

drop policy if exists "Admins can update all orders" on public.orders;
create policy "Admins can update all orders"
  on public.orders for update to authenticated
  using (exists (
    select 1 from public.profiles me
    where me.id = auth.uid() and me.role = 'admin'
  ))
  with check (exists (
    select 1 from public.profiles me
    where me.id = auth.uid() and me.role = 'admin'
  ));

grant select, update, delete on public.businesses to authenticated;
grant select, update, delete on public.products to authenticated;
grant select, update on public.orders to authenticated;
