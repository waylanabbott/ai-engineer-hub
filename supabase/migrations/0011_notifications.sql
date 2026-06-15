-- Notifications table
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  type text not null,
  title text not null,
  message text not null,
  link text,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

-- Index for fast unread count lookups
create index idx_notifications_user_read on public.notifications(user_id, read);

-- Index for ordering by created_at
create index idx_notifications_user_created on public.notifications(user_id, created_at desc);

-- Enable RLS
alter table public.notifications enable row level security;

-- Users can read their own notifications
create policy "Users can read own notifications"
  on public.notifications for select
  using (auth.uid() = user_id);

-- Users can update their own notifications (for marking as read)
create policy "Users can update own notifications"
  on public.notifications for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Service role / server actions can insert notifications for any user
-- (inserts go through the service role or server-side client, so we allow
-- authenticated users to receive inserts targeted at them)
create policy "Server can insert notifications"
  on public.notifications for insert
  with check (true);
