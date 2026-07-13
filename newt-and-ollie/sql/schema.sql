-- Run this once in Supabase: Project -> SQL Editor -> New query -> paste -> Run.

create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  google_refresh_token text,
  updated_at timestamptz default now()
);

create table if not exists habit_log (
  date date not null,
  task_id text not null,
  done boolean not null default false,
  updated_at timestamptz default now(),
  primary key (date, task_id)
);

create table if not exists expenses (
  id uuid primary key default gen_random_uuid(),
  date date not null,
  amount numeric not null,
  category text not null,
  paid_by text not null,
  note text,
  created_at timestamptz default now()
);

-- Row Level Security: this is a private two-person household app, so any
-- signed-in user (i.e. you or Bryan, since Google login is locked to just
-- your two accounts) can read/write everything.

alter table profiles enable row level security;
alter table habit_log enable row level security;
alter table expenses enable row level security;

create policy "authenticated read own profile" on profiles
  for select using (auth.uid() = id);
create policy "authenticated update own profile" on profiles
  for update using (auth.uid() = id);
create policy "authenticated insert own profile" on profiles
  for insert with check (auth.uid() = id);

create policy "authenticated read habit_log" on habit_log
  for select using (auth.role() = 'authenticated');
create policy "authenticated write habit_log" on habit_log
  for insert with check (auth.role() = 'authenticated');
create policy "authenticated update habit_log" on habit_log
  for update using (auth.role() = 'authenticated');

create policy "authenticated read expenses" on expenses
  for select using (auth.role() = 'authenticated');
create policy "authenticated write expenses" on expenses
  for insert with check (auth.role() = 'authenticated');
create policy "authenticated update expenses" on expenses
  for update using (auth.role() = 'authenticated');

-- Enables realtime updates so both phones see habit check-offs live.
alter publication supabase_realtime add table habit_log;
