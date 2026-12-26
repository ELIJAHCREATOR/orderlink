-- Run once in Supabase SQL Editor for OrderLink.
-- Allows public storefront checkout to save orders and owners to view/update them.

grant insert on public.orders to anon, authenticated;
grant select, update on public.orders to authenticated;

drop policy if exists "Anyone can place an order" on public.orders;
create policy "Anyone can place an order"
on public.orders for insert
to anon, authenticated
with check (
  exists (
    select 1 from public.businesses b
    where b.id = business_id
  )
);

drop policy if exists "Owners can view business orders" on public.orders;
create policy "Owners can view business orders"
on public.orders for select
to authenticated
using (
  exists (
    select 1 from public.businesses b
    where b.id = business_id and b.owner_id = (select auth.uid())
  )
);

drop policy if exists "Owners can update business orders" on public.orders;
create policy "Owners can update business orders"
on public.orders for update
to authenticated
using (
  exists (
    select 1 from public.businesses b
    where b.id = business_id and b.owner_id = (select auth.uid())
  )
)
with check (
  exists (
    select 1 from public.businesses b
    where b.id = business_id and b.owner_id = (select auth.uid())
  )
);
