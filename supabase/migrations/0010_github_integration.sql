-- GitHub OAuth connections
create table github_connections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade not null unique,
  github_user_id bigint not null,
  github_username text not null,
  access_token text not null,
  avatar_url text,
  connected_at timestamptz default now(),
  last_synced_at timestamptz,
  created_at timestamptz default now()
);

alter table github_connections enable row level security;

create policy "Users can read own connection"
  on github_connections for select using (auth.uid() = user_id);
create policy "Users can insert own connection"
  on github_connections for insert with check (auth.uid() = user_id);
create policy "Users can update own connection"
  on github_connections for update using (auth.uid() = user_id);
create policy "Users can delete own connection"
  on github_connections for delete using (auth.uid() = user_id);

-- Synced GitHub repos
create table github_repos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade not null,
  github_repo_id bigint not null,
  name text not null,
  full_name text not null,
  description text,
  html_url text not null,
  homepage text,
  language text,
  languages jsonb default '{}',
  topics text[] default '{}',
  is_fork boolean default false,
  stargazers_count int default 0,
  pushed_at timestamptz,
  readme_excerpt text,
  ai_summary text,
  ai_technologies text[] default '{}',
  ai_analyzed_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique(user_id, github_repo_id)
);

alter table github_repos enable row level security;

create policy "Users can read own repos"
  on github_repos for select using (auth.uid() = user_id);
create policy "Service role can manage repos"
  on github_repos for all using (true) with check (true);

-- AI-generated matches between repos and curriculum requirements
create table github_requirement_matches (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade not null,
  github_repo_id uuid references github_repos(id) on delete cascade not null,
  requirement_id text references requirements(id) on delete cascade not null,
  confidence float not null check (confidence >= 0 and confidence <= 1),
  reasoning text,
  status text default 'suggested' check (status in ('suggested', 'accepted', 'dismissed')),
  created_at timestamptz default now(),
  unique(github_repo_id, requirement_id)
);

alter table github_requirement_matches enable row level security;

create policy "Users can read own matches"
  on github_requirement_matches for select using (auth.uid() = user_id);
create policy "Users can update own matches"
  on github_requirement_matches for update using (auth.uid() = user_id);
create policy "Service role can manage matches"
  on github_requirement_matches for all using (true) with check (true);

-- Admin can read all GitHub data for team overview
create policy "Admin can read all connections"
  on github_connections for select using (
    exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );
create policy "Admin can read all repos"
  on github_repos for select using (
    exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );
create policy "Admin can read all matches"
  on github_requirement_matches for select using (
    exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );
