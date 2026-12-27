create table if not exists public.fcm_subscriptions (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  business_id uuid not null references public.businesses(id) on delete cascade,
  fcm_token text not null unique,
  platform text not null default 'android',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists fcm_subscriptions_business_id_idx on public.fcm_subscriptions(business_id);
create index if not exists fcm_subscriptions_owner_id_idx on public.fcm_subscriptions(owner_id);
alter table public.fcm_subscriptions enable row level security;
drop policy if exists "Owners can view their FCM devices" on public.fcm_subscriptions;
create policy "Owners can view their FCM devices" on public.fcm_subscriptions
  for select to authenticated using (owner_id = auth.uid());
drop policy if exists "Owners can delete their FCM devices" on public.fcm_subscriptions;
create policy "Owners can delete their FCM devices" on public.fcm_subscriptions
  for delete to authenticated using (owner_id = auth.uid());
grant select, delete on public.fcm_subscriptions to authenticated;
