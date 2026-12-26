-- Run in Supabase SQL Editor to enable business-owner web push notifications.
create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  business_id uuid not null references public.businesses(id) on delete cascade,
  endpoint text generated always as (subscription ->> 'endpoint') stored,
  subscription jsonb not null,
  created_at timestamptz not null default now(),
  unique(endpoint)
);
alter table public.push_subscriptions enable row level security;
drop policy if exists "Owners manage their push subscriptions" on public.push_subscriptions;
create policy "Owners manage their push subscriptions"
on public.push_subscriptions for all to authenticated
using (owner_id = auth.uid() and exists (select 1 from public.businesses b where b.id = business_id and b.owner_id = auth.uid()))
with check (owner_id = auth.uid() and exists (select 1 from public.businesses b where b.id = business_id and b.owner_id = auth.uid()));
grant select, insert, update, delete on public.push_subscriptions to authenticated;