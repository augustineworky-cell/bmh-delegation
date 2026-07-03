-- Bansal Metal House — Delegation App
-- Run this once in Supabase: Dashboard > SQL Editor > New query > paste > Run

-- 1. Profiles (extends Supabase Auth users with name + role)
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  role text not null check (role in ('Owner', 'EA')),
  created_at timestamptz default now()
);

-- 2. Tasks
create table tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text default '',
  assigned_by uuid references profiles(id) not null,
  assigned_to uuid references profiles(id) not null,
  status text not null default 'Pending' check (status in ('Pending', 'In Progress', 'Done', 'Rejected')),
  priority text not null default 'Medium' check (priority in ('Low', 'Medium', 'High')),
  due_date date,
  attachment_path text,
  comments jsonb not null default '[]',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 3. Approvals (basic structure now, UI wired in a later pass)
create table approvals (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text default '',
  requested_by uuid references profiles(id) not null,
  approver_id uuid references profiles(id) not null,
  status text not null default 'Pending' check (status in ('Pending', 'Approved', 'Rejected')),
  amount numeric,
  due_date date,
  attachment_path text,
  remarks text default '',
  created_at timestamptz default now(),
  decision_at timestamptz
);

-- 4. Keep updated_at fresh on tasks
create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger tasks_set_updated_at
before update on tasks
for each row execute function set_updated_at();

-- 5. Row Level Security
-- Only 2 trusted users for now, so policy is simple: any authenticated
-- (logged in) user can read/write. Tighten this later if the team grows.
alter table profiles enable row level security;
alter table tasks enable row level security;
alter table approvals enable row level security;

create policy "authenticated read profiles" on profiles
  for select to authenticated using (true);

create policy "authenticated all tasks" on tasks
  for all to authenticated using (true) with check (true);

create policy "authenticated all approvals" on approvals
  for all to authenticated using (true) with check (true);

-- 6. Storage bucket for active task/approval attachments
insert into storage.buckets (id, name, public)
values ('attachments', 'attachments', false)
on conflict (id) do nothing;

create policy "authenticated read attachments" on storage.objects
  for select to authenticated using (bucket_id = 'attachments');

create policy "authenticated upload attachments" on storage.objects
  for insert to authenticated with check (bucket_id = 'attachments');

create policy "authenticated delete attachments" on storage.objects
  for delete to authenticated using (bucket_id = 'attachments');

-- 7. AFTER running this file:
--    a) Dashboard > Authentication > Users > Add user — create one user for
--       Anshu Bansal (Owner) and one for the EA, with email + password.
--    b) Copy each user's UID (shown in the Users table).
--    c) Run, once per person:
--       insert into profiles (id, name, role) values
--       ('paste-uid-here', 'Anshu Bansal', 'Owner');
--       insert into profiles (id, name, role) values
--       ('paste-uid-here', 'EA Name', 'EA');
