-- The operator's books: money in from businesses and money out to creatives. Server-only like the
-- other operator tables. Amounts are whole cents; an entry is either still `due` or `paid`.

create table if not exists public.ledger_entries(
  id uuid primary key default gen_random_uuid(),
  operator_organization_id uuid not null references public.operator_workspaces(organization_id) on delete cascade,
  direction text not null check (direction in ('in','out')),
  category text not null default 'other' check (category in ('monthly_fee','content','ad_spend','creative_pay','tools','other')),
  business_id uuid references public.business_profiles(id) on delete set null,
  creative_id uuid references public.creatives(id) on delete set null,
  work_log_id uuid references public.creative_work_logs(id) on delete set null,
  amount_cents integer not null check (amount_cents between 1 and 100000000),
  currency text not null default 'USD' check (currency ~ '^[A-Z]{3}$'),
  status text not null default 'paid' check (status in ('due','paid')),
  -- The day it happened (paid) or is expected (due).
  entry_on date not null default current_date,
  paid_on date,
  method text check (method in ('cash','zelle','venmo','cashapp','card','bank','check','other')),
  note text check (char_length(note) <= 500),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Money out goes to a creative or is a business expense; money in comes from a business.
  check (direction = 'out' or creative_id is null),
  check ((status = 'paid') = (paid_on is not null))
);
create index if not exists ledger_entries_operator_day_idx on public.ledger_entries(operator_organization_id, entry_on desc);
create index if not exists ledger_entries_due_idx on public.ledger_entries(operator_organization_id) where status = 'due';
create index if not exists ledger_entries_business_idx on public.ledger_entries(business_id, entry_on desc);
create index if not exists ledger_entries_creative_idx on public.ledger_entries(creative_id, entry_on desc);

alter table public.ledger_entries enable row level security;
revoke all on table public.ledger_entries from anon, authenticated;
