-- AI Engineer Progress Hub — Database Schema
-- All timestamps are timestamptz with default now()
-- All UUIDs use gen_random_uuid()

-- ============================================================
-- UTILITY: updated_at trigger function
-- ============================================================

create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- ============================================================
-- PROFILES
-- ============================================================

create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  display_name text,
  current_level int not null default 3 check (current_level between 1 and 4),
  start_date date,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table profiles enable row level security;

create policy "own rows select" on profiles
  for select using (auth.uid() = id);
create policy "own rows insert" on profiles
  for insert with check (auth.uid() = id);
create policy "own rows update" on profiles
  for update using (auth.uid() = id);

create trigger set_updated_at before update on profiles
  for each row execute function update_updated_at();

-- ============================================================
-- REQUIREMENTS (read-only curriculum data)
-- ============================================================

create table requirements (
  id text primary key,
  level int not null check (level between 1 and 4),
  track text not null,
  category text not null,
  title text not null,
  description text,
  source_url text,
  proof_type text not null,
  acceptance_criteria text not null,
  target_count int,
  parent_requirement_id text references requirements(id),
  display_order int not null default 0
);

alter table requirements enable row level security;

create policy "auth read requirements" on requirements
  for select using (auth.role() = 'authenticated');

-- ============================================================
-- SUBMISSIONS
-- ============================================================

create table submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  requirement_id text not null references requirements(id),
  status text not null default 'todo'
    check (status in ('todo', 'in_progress', 'submitted', 'approved', 'needs_revision')),
  proof_url text,
  proof_notes text,
  is_current boolean not null default true,
  submitted_at timestamptz,
  reviewed_at timestamptz,
  reviewer_notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique (user_id, requirement_id, is_current)
);

alter table submissions enable row level security;

create policy "own rows select" on submissions
  for select using (auth.uid() = user_id);
create policy "own rows insert" on submissions
  for insert with check (auth.uid() = user_id);
create policy "own rows update" on submissions
  for update using (auth.uid() = user_id);
create policy "own rows delete" on submissions
  for delete using (auth.uid() = user_id);

create trigger set_updated_at before update on submissions
  for each row execute function update_updated_at();

-- ============================================================
-- PROJECTS
-- ============================================================

create table projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  name text not null,
  description text,
  level_target int not null check (level_target between 1 and 3),
  vercel_url text,
  github_url text,
  readme_url text,
  has_auth boolean default false,
  table_count int default 0,
  has_rls boolean default false,
  has_api_integration boolean default false,
  has_ai_feature boolean default false,
  has_aws_infra boolean default false,
  is_client_facing boolean default false,
  notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table projects enable row level security;

create policy "own rows select" on projects
  for select using (auth.uid() = user_id);
create policy "own rows insert" on projects
  for insert with check (auth.uid() = user_id);
create policy "own rows update" on projects
  for update using (auth.uid() = user_id);
create policy "own rows delete" on projects
  for delete using (auth.uid() = user_id);

create trigger set_updated_at before update on projects
  for each row execute function update_updated_at();

-- ============================================================
-- PROMPTS
-- ============================================================

create table prompts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  category text not null
    check (category in ('summarization', 'data_extraction', 'code_generation', 'classification')),
  title text not null,
  original_text text not null,
  current_text text not null,
  improvement_notes text,
  iteration_count int default 1,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table prompts enable row level security;

create policy "own rows select" on prompts
  for select using (auth.uid() = user_id);
create policy "own rows insert" on prompts
  for insert with check (auth.uid() = user_id);
create policy "own rows update" on prompts
  for update using (auth.uid() = user_id);
create policy "own rows delete" on prompts
  for delete using (auth.uid() = user_id);

create trigger set_updated_at before update on prompts
  for each row execute function update_updated_at();

-- ============================================================
-- PROMPT ITERATIONS
-- ============================================================

create table prompt_iterations (
  id uuid primary key default gen_random_uuid(),
  prompt_id uuid not null references prompts(id) on delete cascade,
  version int not null,
  text text not null,
  change_notes text,
  created_at timestamptz default now()
);

alter table prompt_iterations enable row level security;

create policy "own prompt iterations" on prompt_iterations
  for all using (
    exists (select 1 from prompts where prompts.id = prompt_iterations.prompt_id and prompts.user_id = auth.uid())
  );

-- ============================================================
-- PROMPT CHAINS
-- ============================================================

create table prompt_chains (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  name text not null,
  business_problem text not null,
  architecture_md text,
  steps jsonb,
  total_cost_per_run numeric(10, 4),
  model_choices_rationale text,
  demo_url text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table prompt_chains enable row level security;

create policy "own rows select" on prompt_chains
  for select using (auth.uid() = user_id);
create policy "own rows insert" on prompt_chains
  for insert with check (auth.uid() = user_id);
create policy "own rows update" on prompt_chains
  for update using (auth.uid() = user_id);
create policy "own rows delete" on prompt_chains
  for delete using (auth.uid() = user_id);

create trigger set_updated_at before update on prompt_chains
  for each row execute function update_updated_at();

-- ============================================================
-- AUDITS
-- ============================================================

create table audits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  audit_type text not null check (audit_type in ('shadow', 'co_led', 'solo')),
  client_name text,
  is_self_sourced boolean default false,
  status text not null default 'scheduled'
    check (status in ('scheduled', 'in_progress', 'report_drafted', 'delivered')),
  scheduled_date date,
  delivered_date date,
  findings jsonb,
  report_url text,
  notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table audits enable row level security;

create policy "own rows select" on audits
  for select using (auth.uid() = user_id);
create policy "own rows insert" on audits
  for insert with check (auth.uid() = user_id);
create policy "own rows update" on audits
  for update using (auth.uid() = user_id);
create policy "own rows delete" on audits
  for delete using (auth.uid() = user_id);

create trigger set_updated_at before update on audits
  for each row execute function update_updated_at();

-- ============================================================
-- LEADS
-- ============================================================

create table leads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  name text not null,
  company text,
  source text,
  stage text not null default 'sourced'
    check (stage in ('sourced', 'contacted', 'discovery_scheduled', 'qualified', 'closed_won', 'closed_lost')),
  notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table leads enable row level security;

create policy "own rows select" on leads
  for select using (auth.uid() = user_id);
create policy "own rows insert" on leads
  for insert with check (auth.uid() = user_id);
create policy "own rows update" on leads
  for update using (auth.uid() = user_id);
create policy "own rows delete" on leads
  for delete using (auth.uid() = user_id);

create trigger set_updated_at before update on leads
  for each row execute function update_updated_at();

-- ============================================================
-- LEAD INTERACTIONS
-- ============================================================

create table lead_interactions (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references leads(id) on delete cascade,
  interaction_type text not null,
  occurred_at timestamptz not null,
  summary text not null,
  next_step text,
  created_at timestamptz default now()
);

alter table lead_interactions enable row level security;

create policy "own lead interactions" on lead_interactions
  for all using (
    exists (select 1 from leads where leads.id = lead_interactions.lead_id and leads.user_id = auth.uid())
  );

-- ============================================================
-- OPEN CLAW PRS
-- ============================================================

create table open_claw_prs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  pr_url text not null,
  repo text,
  title text,
  description text,
  merged_at timestamptz,
  created_at timestamptz default now()
);

alter table open_claw_prs enable row level security;

create policy "own rows select" on open_claw_prs
  for select using (auth.uid() = user_id);
create policy "own rows insert" on open_claw_prs
  for insert with check (auth.uid() = user_id);
create policy "own rows update" on open_claw_prs
  for update using (auth.uid() = user_id);
create policy "own rows delete" on open_claw_prs
  for delete using (auth.uid() = user_id);

-- ============================================================
-- INTERNAL DOCS
-- ============================================================

create table internal_docs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  title text not null,
  doc_type text,
  url text not null,
  level_target int check (level_target between 1 and 3),
  created_at timestamptz default now()
);

alter table internal_docs enable row level security;

create policy "own rows select" on internal_docs
  for select using (auth.uid() = user_id);
create policy "own rows insert" on internal_docs
  for insert with check (auth.uid() = user_id);
create policy "own rows update" on internal_docs
  for update using (auth.uid() = user_id);
create policy "own rows delete" on internal_docs
  for delete using (auth.uid() = user_id);

-- ============================================================
-- PRESENTATIONS
-- ============================================================

create table presentations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  level int not null check (level between 1 and 4),
  status text not null default 'not_started'
    check (status in ('not_started', 'drafting', 'rehearsing', 'delivered')),
  outline_md text,
  delivered_date date,
  feedback text,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique(user_id, level)
);

alter table presentations enable row level security;

create policy "own rows select" on presentations
  for select using (auth.uid() = user_id);
create policy "own rows insert" on presentations
  for insert with check (auth.uid() = user_id);
create policy "own rows update" on presentations
  for update using (auth.uid() = user_id);
create policy "own rows delete" on presentations
  for delete using (auth.uid() = user_id);

create trigger set_updated_at before update on presentations
  for each row execute function update_updated_at();

-- ============================================================
-- AUTO-CREATE PROFILE ON SIGNUP
-- ============================================================

create or replace function handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, current_level)
  values (new.id, new.email, 3);
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();
