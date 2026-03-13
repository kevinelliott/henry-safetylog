-- SafetyLog Database Schema
-- Run this in your Supabase SQL editor

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ============================================================
-- COMPANIES
-- ============================================================
create table if not exists public.companies (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  slug text not null unique,
  owner_id uuid references auth.users(id) on delete cascade,
  plan text default 'trial',
  industry text,
  employee_count integer,
  address text,
  city text,
  state text,
  zip text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.companies enable row level security;

create policy "Users can view their own company"
  on public.companies for select
  using (owner_id = auth.uid());

create policy "Users can update their own company"
  on public.companies for update
  using (owner_id = auth.uid());

create policy "Users can insert their own company"
  on public.companies for insert
  with check (owner_id = auth.uid());

-- Allow public read for worker portal (by slug)
create policy "Public can read companies by slug"
  on public.companies for select
  using (true);

-- ============================================================
-- JOBSITES
-- ============================================================
create table if not exists public.jobsites (
  id uuid primary key default uuid_generate_v4(),
  company_id uuid references public.companies(id) on delete cascade,
  name text not null,
  address text,
  city text,
  state text,
  zip text,
  status text default 'Active' check (status in ('Active', 'Inactive', 'Completed')),
  started_date date,
  completed_date date,
  notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.jobsites enable row level security;

create policy "Users can manage their company jobsites"
  on public.jobsites for all
  using (
    company_id in (
      select id from public.companies where owner_id = auth.uid()
    )
  );

-- Allow public read for worker portal
create policy "Public can read jobsites"
  on public.jobsites for select
  using (true);

-- ============================================================
-- WORKERS
-- ============================================================
create table if not exists public.workers (
  id uuid primary key default uuid_generate_v4(),
  company_id uuid references public.companies(id) on delete cascade,
  jobsite_id uuid references public.jobsites(id) on delete set null,
  name text not null,
  job_title text,
  email text,
  phone text,
  status text default 'Active' check (status in ('Active', 'Inactive')),
  hired_date date,
  notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.workers enable row level security;

create policy "Users can manage their company workers"
  on public.workers for all
  using (
    company_id in (
      select id from public.companies where owner_id = auth.uid()
    )
  );

-- Allow public read for worker portal (select only)
create policy "Public can read workers"
  on public.workers for select
  using (true);

-- ============================================================
-- INCIDENTS
-- ============================================================
create table if not exists public.incidents (
  id uuid primary key default uuid_generate_v4(),
  company_id uuid references public.companies(id) on delete cascade,
  jobsite_id uuid references public.jobsites(id) on delete set null,
  worker_id uuid references public.workers(id) on delete set null,

  -- Incident details
  incident_date date not null default current_date,
  incident_time time,
  type text not null default 'Injury' check (type in ('Injury', 'Near Miss', 'Property Damage', 'Environmental')),
  severity text not null default 'Minor' check (severity in ('Minor', 'Serious', 'Severe', 'Fatal')),
  status text not null default 'Open' check (status in ('Open', 'Investigating', 'Corrective Action', 'Closed')),
  description text not null,
  location_description text,
  body_part text,

  -- OSHA 300 recordability fields
  osha_days_away boolean default false,
  osha_restricted boolean default false,
  osha_medical boolean default false,
  osha_loss_consciousness boolean default false,
  osha_significant boolean default false,

  -- Follow-up
  corrective_actions text,
  corrective_due_date date,
  corrective_completed_date date,

  -- Worker portal fields
  source text default 'dashboard' check (source in ('dashboard', 'worker_portal')),
  reporter_anonymous boolean default false,
  reporter_name text,
  reporter_contact text,
  reference_number text unique,

  -- Photo
  photo_url text,

  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.incidents enable row level security;

create policy "Users can manage their company incidents"
  on public.incidents for all
  using (
    company_id in (
      select id from public.companies where owner_id = auth.uid()
    )
  );

-- Allow public insert for worker portal
create policy "Public can insert incidents via worker portal"
  on public.incidents for insert
  with check (source = 'worker_portal');

-- Allow public read for submitted reference number
create policy "Public can read incidents by reference number"
  on public.incidents for select
  using (source = 'worker_portal');

-- ============================================================
-- UPDATED_AT TRIGGER
-- ============================================================
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger handle_companies_updated_at
  before update on public.companies
  for each row execute procedure public.handle_updated_at();

create trigger handle_jobsites_updated_at
  before update on public.jobsites
  for each row execute procedure public.handle_updated_at();

create trigger handle_workers_updated_at
  before update on public.workers
  for each row execute procedure public.handle_updated_at();

create trigger handle_incidents_updated_at
  before update on public.incidents
  for each row execute procedure public.handle_updated_at();

-- ============================================================
-- INDEXES
-- ============================================================
create index if not exists idx_incidents_company_id on public.incidents(company_id);
create index if not exists idx_incidents_date on public.incidents(incident_date);
create index if not exists idx_incidents_status on public.incidents(status);
create index if not exists idx_incidents_severity on public.incidents(severity);
create index if not exists idx_workers_company_id on public.workers(company_id);
create index if not exists idx_jobsites_company_id on public.jobsites(company_id);
create index if not exists idx_companies_slug on public.companies(slug);
create index if not exists idx_companies_owner on public.companies(owner_id);

-- ============================================================
-- SAMPLE DATA (optional, comment out for production)
-- ============================================================
-- To use sample data, replace 'YOUR-USER-ID' with your Supabase auth user ID
-- and 'YOUR-COMPANY-ID' with the generated company ID

/*
insert into public.companies (name, slug, owner_id, plan)
values ('Demo Construction LLC', 'demo-construction-abc12', 'YOUR-USER-ID', 'professional');

insert into public.jobsites (company_id, name, address, city, state, status)
values
  ('YOUR-COMPANY-ID', 'Downtown Tower Project', '123 Main St', 'Denver', 'CO', 'Active'),
  ('YOUR-COMPANY-ID', 'Airport Expansion', '7500 Airport Blvd', 'Denver', 'CO', 'Active'),
  ('YOUR-COMPANY-ID', 'Bridge Renovation', '456 River Rd', 'Boulder', 'CO', 'Inactive');

insert into public.workers (company_id, name, job_title, status)
values
  ('YOUR-COMPANY-ID', 'Mike Johnson', 'Ironworker', 'Active'),
  ('YOUR-COMPANY-ID', 'Sarah Chen', 'Safety Officer', 'Active'),
  ('YOUR-COMPANY-ID', 'Dave Martinez', 'Electrician', 'Active'),
  ('YOUR-COMPANY-ID', 'Tom Williams', 'Foreman', 'Active');
*/
