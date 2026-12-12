-- TEQFIN Careers: initial schema.
-- Every table has row-level security on. Seekers can only read and write their own rows.
-- Recruiters (profiles.role = 'recruiter', set by an admin in SQL, never by the user) can read
-- applications and change their status. Jobs and companies are public to read.

create extension if not exists pgcrypto;

-- ---------- reference data ----------
create table public.companies (
  id text primary key,
  name text not null,
  industry text not null,
  city text not null,
  country text not null default 'UAE',
  size text,
  founded int,
  color text,
  description text not null default '',
  website text,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);

create type public.work_mode as enum ('On-site', 'Hybrid', 'Remote');
create type public.employment_type as enum ('Full-time', 'Contract', 'Part-time', 'Internship');
create type public.experience_level as enum ('Entry', 'Mid', 'Senior', 'Lead');

create table public.jobs (
  id text primary key,
  company_id text not null references public.companies(id) on delete cascade,
  title text not null,
  category text not null check (category in ('cyber', 'fintech', 'ai-data', 'cloud-devops', 'software', 'grc')),
  city text not null,
  country text not null default 'UAE',
  work_mode public.work_mode not null,
  employment_type public.employment_type not null,
  experience_level public.experience_level not null,
  salary_min int not null check (salary_min >= 0),
  salary_max int not null check (salary_max >= salary_min),
  visa_sponsorship boolean not null default false,
  visa_notes text not null default '',
  skills text[] not null default '{}',
  certifications text[] not null default '{}',
  summary text not null default '',
  responsibilities text[] not null default '{}',
  qualifications text[] not null default '{}',
  posted_at date not null default current_date,
  is_active boolean not null default true,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);
create index jobs_company_idx on public.jobs (company_id);
create index jobs_category_idx on public.jobs (category);

-- ---------- people ----------
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '' check (char_length(full_name) <= 120),
  phone text check (char_length(phone) <= 40),
  headline text check (char_length(headline) <= 200),
  location text check (char_length(location) <= 120),
  linkedin text check (char_length(linkedin) <= 200),
  visa_status text check (char_length(visa_status) <= 120),
  skills text[] not null default '{}' check (cardinality(skills) <= 60),
  education text check (char_length(education) <= 4000),
  experience_years int check (experience_years between 0 and 60),
  target_role text check (char_length(target_role) <= 120),
  resume_text text check (char_length(resume_text) <= 20000),
  resume_path text,
  resume_name text,
  resume_size int,
  resume_uploaded_at timestamptz,
  role text not null default 'seeker' check (role in ('seeker', 'recruiter')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- a resume path must sit in the user's own storage folder
  constraint profiles_resume_own_folder check (resume_path is null or resume_path like id::text || '/%')
);

-- Create a profile automatically for every new auth user.
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, left(coalesce(new.raw_user_meta_data->>'full_name', ''), 120));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create function public.touch_updated_at() returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end $$;
create trigger profiles_touch before update on public.profiles for each row execute function public.touch_updated_at();

-- Security-definer helper so policies can check the caller's role without recursion.
create function public.is_recruiter() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'recruiter');
$$;

-- ---------- activity ----------
create table public.saved_jobs (
  user_id uuid not null references auth.users(id) on delete cascade,
  job_id text not null references public.jobs(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, job_id)
);

create type public.application_status as enum ('pending', 'under_review', 'shortlisted', 'interview', 'rejected');

create table public.applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  job_id text not null references public.jobs(id) on delete cascade,
  full_name text not null check (char_length(full_name) between 2 and 120),
  email text not null check (char_length(email) <= 200 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  phone text not null check (char_length(phone) between 6 and 40),
  cover_letter text not null default '' check (char_length(cover_letter) <= 4000),
  visa_status text not null default '' check (char_length(visa_status) <= 120),
  notice_period text not null default '' check (char_length(notice_period) <= 60),
  resume_path text not null,
  resume_name text,
  status public.application_status not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, job_id),  -- one application per job per user
  constraint applications_resume_own_folder check (resume_path like user_id::text || '/%')
);
create index applications_user_idx on public.applications (user_id);
create trigger applications_touch before update on public.applications for each row execute function public.touch_updated_at();

create table public.ai_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  tool text not null check (tool in ('match', 'gap', 'certs', 'resume')),
  job_id text references public.jobs(id) on delete set null,
  score int check (score between 0 and 100),
  source text not null check (source in ('ai', 'keyword')),
  payload jsonb not null default '{}'::jsonb check (pg_column_size(payload) < 65536),
  created_at timestamptz not null default now()
);
create index ai_results_user_idx on public.ai_results (user_id, created_at desc);

-- Usage log for the AI function's daily limit. Written by the function with the user's own token.
-- There is no delete policy, so a user cannot reset their own count.
create table public.ai_usage (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  tool text not null,
  created_at timestamptz not null default now()
);
create index ai_usage_user_idx on public.ai_usage (user_id, created_at desc);

-- Global ceiling across all users, readable by the function without exposing other users' rows.
create function public.ai_usage_last_24h() returns bigint
language sql stable security definer set search_path = '' as $$
  select count(*) from public.ai_usage where created_at > now() - interval '24 hours';
$$;
revoke all on function public.ai_usage_last_24h() from public, anon;
grant execute on function public.ai_usage_last_24h() to authenticated;

-- ---------- row-level security ----------
alter table public.companies enable row level security;
alter table public.jobs enable row level security;
alter table public.profiles enable row level security;
alter table public.saved_jobs enable row level security;
alter table public.applications enable row level security;
alter table public.ai_results enable row level security;
alter table public.ai_usage enable row level security;

create policy "companies are public" on public.companies for select using (true);
create policy "active jobs are public" on public.jobs for select using (is_active or public.is_recruiter());

create policy "read own profile" on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy "recruiters read applicant profiles" on public.profiles for select to authenticated
  using (public.is_recruiter() and exists (select 1 from public.applications a where a.user_id = profiles.id));
create policy "update own profile" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "own saved jobs" on public.saved_jobs for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy "read own applications" on public.applications for select to authenticated
  using (user_id = (select auth.uid()) or public.is_recruiter());
create policy "create own application" on public.applications for insert to authenticated
  with check (user_id = (select auth.uid()) and status = 'pending');
create policy "recruiters update status" on public.applications for update to authenticated
  using (public.is_recruiter()) with check (public.is_recruiter());

create policy "own ai results" on public.ai_results for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy "read own ai usage" on public.ai_usage for select to authenticated using (user_id = (select auth.uid()));
create policy "log own ai usage" on public.ai_usage for insert to authenticated with check (user_id = (select auth.uid()));

-- Column-level privileges: users can never change their own role, and recruiters can only change status.
revoke update on public.profiles from authenticated, anon;
grant update (full_name, phone, headline, location, linkedin, visa_status, skills, education, experience_years,
  target_role, resume_text, resume_path, resume_name, resume_size, resume_uploaded_at) on public.profiles to authenticated;
revoke update on public.applications from authenticated, anon;
grant update (status) on public.applications to authenticated;
revoke insert, update, delete on public.companies, public.jobs from authenticated, anon;

-- ---------- storage: private resume bucket ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('resumes', 'resumes', false, 2097152,
  array['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'])
on conflict (id) do nothing;

create policy "upload to own resume folder" on storage.objects for insert to authenticated
  with check (bucket_id = 'resumes' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "read own resumes" on storage.objects for select to authenticated
  using (bucket_id = 'resumes' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "delete own resumes" on storage.objects for delete to authenticated
  using (bucket_id = 'resumes' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "recruiters read resumes attached to applications" on storage.objects for select to authenticated
  using (bucket_id = 'resumes' and public.is_recruiter()
         and exists (select 1 from public.applications a where a.resume_path = storage.objects.name));
