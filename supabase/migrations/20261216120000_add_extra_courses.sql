-- Extra courses sit beside domain interest. A student can join more than one.

create table if not exists public.extra_courses (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  handled_by text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.student_course_enrollments (
  student_id uuid not null references public.profiles(id) on delete cascade,
  course_id uuid not null references public.extra_courses(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (student_id, course_id)
);

alter table public.meetings
  add column if not exists target_course_ids uuid[];

alter table public.tasks
  add column if not exists target_course_ids uuid[];

comment on column public.meetings.target_course_ids is
  'Extra course ids. Combined with domains and student ids (OR). Empty with the others = all students.';

comment on column public.tasks.target_course_ids is
  'Extra course ids. Combined with domains and student ids (OR). Empty with the others = all students.';

alter table public.extra_courses enable row level security;
alter table public.student_course_enrollments enable row level security;

create or replace function public.can_read_extra_courses()
returns boolean
language sql
security definer
stable
set search_path = ''
as $$
  select public.get_my_role() in (
    'Admin'::public.user_role,
    'SuperAdmin'::public.user_role,
    'Staff'::public.user_role,
    'Executive'::public.user_role
  )
$$;

drop policy if exists "extra_courses_select" on public.extra_courses;
create policy "extra_courses_select" on public.extra_courses for select
  using (
    public.can_read_extra_courses()
    or exists (
      select 1
      from public.student_course_enrollments e
      where e.course_id = extra_courses.id
        and e.student_id = auth.uid()
    )
  );

drop policy if exists "extra_courses_write" on public.extra_courses;
create policy "extra_courses_write" on public.extra_courses for insert
  with check (public.is_full_admin());

drop policy if exists "extra_courses_update" on public.extra_courses;
create policy "extra_courses_update" on public.extra_courses for update
  using (public.is_full_admin())
  with check (public.is_full_admin());

drop policy if exists "extra_courses_delete" on public.extra_courses;
create policy "extra_courses_delete" on public.extra_courses for delete
  using (public.is_full_admin());

drop policy if exists "course_enrollments_select" on public.student_course_enrollments;
create policy "course_enrollments_select" on public.student_course_enrollments for select
  using (
    public.can_read_extra_courses()
    or student_id = auth.uid()
  );

drop policy if exists "course_enrollments_insert" on public.student_course_enrollments;
create policy "course_enrollments_insert" on public.student_course_enrollments for insert
  with check (public.is_full_admin());

drop policy if exists "course_enrollments_delete" on public.student_course_enrollments;
create policy "course_enrollments_delete" on public.student_course_enrollments for delete
  using (public.is_full_admin());

grant execute on function public.can_read_extra_courses() to authenticated;
