-- Client logins and the landing page contact form. Both tables are server-only: browser roles get
-- no access, and every read and write goes through server code with the service role.

-- A one-time sign-in link an operator gives a client business. Only a SHA-256 hash of the token is
-- stored, so a database read never reveals a working link.
create table if not exists public.client_invites(
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.business_profiles(id) on delete cascade,
  email text not null check (char_length(email) between 3 and 320 and email = lower(email)),
  token_hash text not null unique check (token_hash ~ '^[0-9a-f]{64}$'),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  used_at timestamptz,
  used_by uuid references auth.users(id) on delete set null,
  revoked_at timestamptz
);
create index if not exists client_invites_business_idx on public.client_invites(business_id, created_at desc);

-- "Talk to us" requests from the public landing page.
create table if not exists public.contact_requests(
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 100),
  contact text not null check (char_length(contact) between 3 and 200),
  business text check (char_length(business) <= 150),
  message text check (char_length(message) <= 1000),
  locale text check (locale in ('en','es')),
  ip_hash text check (ip_hash ~ '^[0-9a-f]{64}$'),
  created_at timestamptz not null default now(),
  handled_at timestamptz
);
create index if not exists contact_requests_recent_idx on public.contact_requests(created_at desc);
create index if not exists contact_requests_ip_idx on public.contact_requests(ip_hash, created_at desc);

alter table public.client_invites enable row level security;
alter table public.contact_requests enable row level security;
revoke all on table public.client_invites, public.contact_requests from anon, authenticated;

-- Redeems a link once, atomically: the person becomes a read-only viewer of that one business.
-- Refuses a person who already has their own DeepVisor workspace, so one login never mixes a
-- view-only client with an owner (the app's write guard relies on that).
create or replace function public.redeem_client_invite(p_token_hash text, p_user uuid)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  invite public.client_invites;
  org uuid;
begin
  select * into invite from public.client_invites where token_hash = p_token_hash for update;
  if invite.id is null then raise exception 'INVITE_NOT_FOUND' using errcode = 'P0002'; end if;
  if invite.revoked_at is not null then raise exception 'INVITE_REVOKED' using errcode = 'P0001'; end if;
  if invite.used_at is not null then raise exception 'INVITE_USED' using errcode = 'P0001'; end if;
  if invite.expires_at <= now() then raise exception 'INVITE_EXPIRED' using errcode = 'P0001'; end if;
  if exists (select 1 from public.organization_memberships where user_id = p_user and role <> 'viewer') then
    raise exception 'INVITE_HAS_WORKSPACE' using errcode = 'P0001';
  end if;
  select organization_id into org from public.business_profiles where id = invite.business_id;
  if org is null then raise exception 'INVITE_NOT_FOUND' using errcode = 'P0002'; end if;
  insert into public.organization_memberships(organization_id, user_id, role, kind)
    values (org, p_user, 'viewer', 'direct')
    on conflict do nothing;
  update public.client_invites set used_at = now(), used_by = p_user where id = invite.id;
  return invite.business_id;
end $$;
revoke all on function public.redeem_client_invite(text, uuid) from public, anon, authenticated;
