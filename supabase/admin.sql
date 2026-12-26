-- OrderLink platform administrator role and access policies.
-- Safe to run in Supabase SQL Editor more than once.

alter table public.profiles
  add column if not exists role text not null default 'business_owner';

alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles add constraint profiles_role_check
  check (role in ('business_owner', 'admin'));

-- This SECURITY DEFINER helper avoids recursive profile RLS checks.
create or replace function public.orderlink_is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

revoke all on function public.orderlink_is_admin() from public;
grant execute on function public.orderlink_is_admin() to authenticated;

-- Users may edit profile details, but cannot change their own role.
revoke update on public.profiles from authenticated;
grant select on public.profiles to authenticated;
grant update (full_name, phone) on public.profiles to authenticated;

drop policy if exists "Admins can view all profiles" on public.profiles;
create policy "Admins can view all profiles" on public.profiles
  for select to authenticated using (public.orderlink_is_admin());

drop policy if exists "Admins can view all businesses" on public.businesses;
create policy "Admins can view all businesses" on public.businesses
  for select to authenticated using (public.orderlink_is_admin());

drop policy if exists "Admins can update businesses" on public.businesses;
create policy "Admins can update businesses" on public.businesses
  for update to authenticated using (public.orderlink_is_admin())
  with check (public.orderlink_is_admin());

drop policy if exists "Admins can delete businesses" on public.businesses;
create policy "Admins can delete businesses" on public.businesses
  for delete to authenticated using (public.orderlink_is_admin());

drop policy if exists "Admins can view all products" on public.products;
create policy "Admins can view all products" on public.products
  for select to authenticated using (public.orderlink_is_admin());

drop policy if exists "Admins can update products" on public.products;
create policy "Admins can update products" on public.products
  for update to authenticated using (public.orderlink_is_admin())
  with check (public.orderlink_is_admin());

drop policy if exists "Admins can delete products" on public.products;
create policy "Admins can delete products" on public.products
  for delete to authenticated using (public.orderlink_is_admin());

drop policy if exists "Admins can view all orders" on public.orders;
create policy "Admins can view all orders" on public.orders
  for select to authenticated using (public.orderlink_is_admin());

drop policy if exists "Admins can update all orders" on public.orders;
create policy "Admins can update all orders" on public.orders
  for update to authenticated using (public.orderlink_is_admin())
  with check (public.orderlink_is_admin());

grant select, update, delete on public.businesses to authenticated;
grant select, update, delete on public.products to authenticated;
grant select, update on public.orders to authenticated;
