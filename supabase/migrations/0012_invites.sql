-- Invites table for onboarding new engineers
create table if not exists public.invites (
  id uuid default gen_random_uuid() primary key,
  email text not null,
  invited_by uuid references public.profiles(id) on delete set null,
  role text not null default 'engineer',
  token text unique not null,
  used boolean not null default false,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '7 days')
);

-- Prevent duplicate pending invites for the same email
create unique index invites_email_pending_idx on public.invites (email) where used = false;

-- Enable RLS
alter table public.invites enable row level security;

-- Admins can read all invites
create policy "Admins can read all invites"
  on public.invites for select
  using (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid()
        and (profiles.role = 'admin' or profiles.email like '%@getdavid.ai')
    )
  );

-- Admins can insert invites
create policy "Admins can insert invites"
  on public.invites for insert
  with check (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid()
        and (profiles.role = 'admin' or profiles.email like '%@getdavid.ai')
    )
  );

-- Admins can update invites (for marking as used)
create policy "Admins can update invites"
  on public.invites for update
  using (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid()
        and (profiles.role = 'admin' or profiles.email like '%@getdavid.ai')
    )
  );

-- Admins can delete invites (for revoking)
create policy "Admins can delete invites"
  on public.invites for delete
  using (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid()
        and (profiles.role = 'admin' or profiles.email like '%@getdavid.ai')
    )
  );

-- Public can read their own invite by token (for validation during signup)
-- This uses the service role key, so no additional RLS needed for the signup flow
