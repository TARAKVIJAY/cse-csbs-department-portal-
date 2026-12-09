-- ============================================================================
-- CSE & CSBS Combined Department Portal — Supabase Schema & Storage Setup
-- Copy and run this entire script inside your Supabase Dashboard -> SQL Editor.
-- ============================================================================

-- 1. Department Settings (CSE & CSBS Intro + HOD Spotlight + Year Sections + Bottom Links)
create table if not exists public.department_settings (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz default now()
);

-- 2. Notices / Circulars
create table if not exists public.notices (
  id text primary key,
  title text not null,
  category text not null,
  description text not null,
  date text not null,
  attachment_url text,
  is_pinned boolean default false,
  created_at timestamptz default now()
);

-- 3. Academic Calendar & Holidays
create table if not exists public.academic_calendar (
  id text primary key,
  academic_year text not null,
  semester_type text not null,
  semester_start_date text not null,
  last_working_day text not null,
  working_saturdays jsonb not null default '[1, 3]'::jsonb,
  holidays jsonb not null default '[]'::jsonb,
  updated_at timestamptz default now()
);

-- 4. Faculty Directory
create table if not exists public.faculty (
  id text primary key,
  name text not null,
  designation text not null,
  photo_url text not null,
  qualification text not null,
  specialization text not null,
  experience_years integer not null default 0,
  email text not null,
  cabin_no text not null,
  bio text not null,
  education jsonb not null default '[]'::jsonb,
  publications jsonb not null default '[]'::jsonb,
  dealing jsonb not null default '[]'::jsonb,
  created_at timestamptz default now()
);

-- 5. Subjects (Shared & Constant across sections of the same Year/Sem & Program)
create table if not exists public.subjects (
  id text primary key,
  code text not null,
  name text not null,
  short_name text not null,
  year integer not null,
  semester integer not null,
  subject_type text not null,
  credits integer not null default 3,
  program text not null default 'Common',
  description text not null default '',
  created_at timestamptz default now()
);

-- 6. Subject Study Resources (Notes, Old Papers, Digital Links)
create table if not exists public.subject_resources (
  id text primary key,
  subject_id text not null references public.subjects(id) on delete cascade,
  category text not null, -- 'note' | 'old_paper' | 'digital_resource'
  title text not null,
  unit_or_year text not null,
  platform_or_type text not null,
  url text not null,
  uploaded_at text not null,
  created_at timestamptz default now()
);

-- 7. Timetable Slots (1hr = 1 class, 2hr lab = 2 classes, 3hr lab = 3 classes)
create table if not exists public.timetables (
  id text primary key,
  year integer not null,
  semester integer not null,
  section text not null,
  day text not null,
  period_label text not null,
  start_time text not null,
  end_time text not null,
  period_hours integer not null default 1,
  slot_type text not null default 'Theory',
  subject_id text not null references public.subjects(id) on delete cascade,
  faculty_id text not null,
  room_no text not null,
  created_at timestamptz default now()
);

-- 8. Labs & Equipment
create table if not exists public.labs (
  id text primary key,
  name text not null,
  room_no text not null,
  subject_code text not null,
  subject_name text not null,
  incharge_faculty_id text not null,
  description text not null,
  software_tools jsonb not null default '[]'::jsonb,
  equipment jsonb not null default '[]'::jsonb,
  created_at timestamptz default now()
);

-- ============================================================================
-- Grant Schema & Table Permissions to Supabase API Roles (anon & authenticated)
-- ============================================================================
grant usage on schema public to anon, authenticated;
grant select on all tables in schema public to anon;
grant all on all tables in schema public to authenticated;

-- ============================================================================
-- Enable Row Level Security (RLS)
-- Public can READ everything; Authenticated Admins can INSERT/UPDATE/DELETE
-- ============================================================================
alter table public.department_settings enable row level security;
alter table public.notices enable row level security;
alter table public.academic_calendar enable row level security;
alter table public.faculty enable row level security;
alter table public.subjects enable row level security;
alter table public.subject_resources enable row level security;
alter table public.timetables enable row level security;
alter table public.labs enable row level security;

-- Public Read Policies
create policy "Public read department_settings" on public.department_settings for select using (true);
create policy "Public read notices" on public.notices for select using (true);
create policy "Public read academic_calendar" on public.academic_calendar for select using (true);
create policy "Public read faculty" on public.faculty for select using (true);
create policy "Public read subjects" on public.subjects for select using (true);
create policy "Public read subject_resources" on public.subject_resources for select using (true);
create policy "Public read timetables" on public.timetables for select using (true);
create policy "Public read labs" on public.labs for select using (true);

-- Authenticated Admin Write Policies
create policy "Admin write department_settings" on public.department_settings for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "Admin write notices" on public.notices for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "Admin write academic_calendar" on public.academic_calendar for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "Admin write faculty" on public.faculty for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "Admin write subjects" on public.subjects for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "Admin write subject_resources" on public.subject_resources for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "Admin write timetables" on public.timetables for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "Admin write labs" on public.labs for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

-- ============================================================================
-- Storage Bucket for PDFs (Notes, Old Papers) & Faculty Photos
-- ============================================================================
insert into storage.buckets (id, name, public)
values ('cse-csbs-media', 'cse-csbs-media', true)
on conflict (id) do nothing;

create policy "Public read cse-csbs-media"
on storage.objects for select
using (bucket_id = 'cse-csbs-media');

create policy "Admin upload cse-csbs-media"
on storage.objects for insert
with check (bucket_id = 'cse-csbs-media' and auth.role() = 'authenticated');

create policy "Admin update cse-csbs-media"
on storage.objects for update
using (bucket_id = 'cse-csbs-media' and auth.role() = 'authenticated');

create policy "Admin delete cse-csbs-media"
on storage.objects for delete
using (bucket_id = 'cse-csbs-media' and auth.role() = 'authenticated');
