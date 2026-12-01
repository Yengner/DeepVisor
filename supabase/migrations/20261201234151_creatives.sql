-- Creative people (filmers, photographers, editors, ad specialists) an operator works with: their
-- profile and contact details, which businesses they work on, and a dated log of the work done.
-- Server-only like the other operator tables: browser roles get no access. A business owner sees
-- only a creative's name, role and photo, and log entries marked `shared`, through server code.

create table if not exists public.creatives(
  id uuid primary key default gen_random_uuid(),
  operator_organization_id uuid not null references public.operator_workspaces(organization_id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 120),
  role text not null default 'other' check (role in ('filmer','photographer','editor','designer','ads','social','other')),
  phone text check (char_length(phone) <= 40),
  email text check (char_length(email) <= 320),
  portfolio_url text check (char_length(portfolio_url) <= 500 and portfolio_url ~ '^https://'),
  photo_url text check (char_length(photo_url) <= 500 and photo_url ~ '^https://'),
  rate_note text check (char_length(rate_note) <= 200),
  notes text check (char_length(notes) <= 2000),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists creatives_operator_idx on public.creatives(operator_organization_id, active, name);

-- Who works on which business. Ending an assignment keeps the row (and its history).
create table if not exists public.creative_assignments(
  creative_id uuid not null references public.creatives(id) on delete cascade,
  business_id uuid not null references public.business_profiles(id) on delete cascade,
  assigned_at timestamptz not null default now(),
  ended_at timestamptz,
  primary key (creative_id, business_id)
);
create index if not exists creative_assignments_business_idx on public.creative_assignments(business_id) where ended_at is null;

-- What was done, when and by whom. `work` entries are written by the operator; `assigned` and
-- `unassigned` are recorded automatically. Only `shared` entries are shown to the business owner.
create table if not exists public.creative_work_logs(
  id uuid primary key default gen_random_uuid(),
  operator_organization_id uuid not null references public.operator_workspaces(organization_id) on delete cascade,
  business_id uuid not null references public.business_profiles(id) on delete cascade,
  creative_id uuid references public.creatives(id) on delete set null,
  kind text not null default 'work' check (kind in ('work','assigned','unassigned')),
  happened_on date not null default current_date,
  summary text not null check (char_length(btrim(summary)) between 1 and 300),
  details text check (char_length(details) <= 2000),
  link_url text check (char_length(link_url) <= 500 and link_url ~ '^https://'),
  shared boolean not null default true,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists creative_work_logs_business_idx on public.creative_work_logs(business_id, happened_on desc, created_at desc);
create index if not exists creative_work_logs_creative_idx on public.creative_work_logs(creative_id, happened_on desc);

alter table public.creatives enable row level security;
alter table public.creative_assignments enable row level security;
alter table public.creative_work_logs enable row level security;
revoke all on table public.creatives, public.creative_assignments, public.creative_work_logs from anon, authenticated;
