-- Run this ONCE in the Supabase SQL editor (project: MINT Cleaning Pros) BEFORE merging the
-- central dashboard. It gives the Labor % Tracker a home in the database, so the dashboard can show
-- labor % on any device. Only your own login can read or change it. It is safe to run twice.

create table if not exists public.labor_weeks (
  week_start date primary key,              -- the Thursday the pay week starts
  revenue    numeric not null check (revenue >= 0),
  payroll    numeric not null check (payroll >= 0),
  notes      text,
  updated_at timestamptz not null default now()
);

alter table public.labor_weeks enable row level security;
revoke all on public.labor_weeks from anon;
grant select, insert, update, delete on public.labor_weeks to authenticated;

drop policy if exists "owner only" on public.labor_weeks;
create policy "owner only" on public.labor_weeks for all to authenticated
  using      ((auth.jwt() ->> 'email') = 'clean@mintcleanpros.com')
  with check ((auth.jwt() ->> 'email') = 'clean@mintcleanpros.com');

-- Check: this should list the five columns.
select column_name, data_type from information_schema.columns
where table_schema = 'public' and table_name = 'labor_weeks';
