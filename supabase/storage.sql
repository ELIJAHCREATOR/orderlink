-- Run in Supabase Dashboard > SQL Editor for OrderLink.
-- Public image viewing; uploads and changes are restricted to the business owner.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 5242880, array['image/jpeg','image/png','image/webp','image/gif'])
on conflict (id) do update
set public = true, file_size_limit = 5242880,
    allowed_mime_types = array['image/jpeg','image/png','image/webp','image/gif'];

-- Check business ownership through a SECURITY DEFINER function so Storage RLS
-- does not depend on the caller's direct SELECT permissions on public.businesses.
create or replace function public.orderlink_owns_business(business_uuid uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.businesses b
    where b.id = business_uuid
      and b.owner_id = (select auth.uid())
  );
$$;

revoke all on function public.orderlink_owns_business(uuid) from public;
grant execute on function public.orderlink_owns_business(uuid) to authenticated;

drop policy if exists "Public can view product images" on storage.objects;
create policy "Public can view product images"
on storage.objects for select
to anon, authenticated
using (bucket_id = 'product-images');

drop policy if exists "Business owners can upload product images" on storage.objects;
create policy "Business owners can upload product images"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'product-images'
  and public.orderlink_owns_business(((storage.foldername(name))[1])::uuid)
);

drop policy if exists "Business owners can update product images" on storage.objects;
create policy "Business owners can update product images"
on storage.objects for update
to authenticated
using (
  bucket_id = 'product-images'
  and public.orderlink_owns_business(((storage.foldername(name))[1])::uuid)
)
with check (
  bucket_id = 'product-images'
  and public.orderlink_owns_business(((storage.foldername(name))[1])::uuid)
);

drop policy if exists "Business owners can delete product images" on storage.objects;
create policy "Business owners can delete product images"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'product-images'
  and public.orderlink_owns_business(((storage.foldername(name))[1])::uuid)
);
