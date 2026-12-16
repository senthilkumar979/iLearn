-- Students and executives can see every program and join or leave their own enrollment.

create or replace function public.can_join_program()
returns boolean
language sql
security definer
stable
set search_path = ''
as $$
  select public.get_my_role() in (
    'Student'::public.user_role,
    'Executive'::public.user_role
  )
$$;

grant execute on function public.can_join_program() to authenticated;

drop policy if exists "extra_courses_select" on public.extra_courses;
create policy "extra_courses_select" on public.extra_courses for select
  using (
    public.can_read_extra_courses()
    or public.can_join_program()
  );

drop policy if exists "course_enrollments_insert" on public.student_course_enrollments;
create policy "course_enrollments_insert" on public.student_course_enrollments for insert
  with check (
    public.is_full_admin()
    or (student_id = auth.uid() and public.can_join_program())
  );

drop policy if exists "course_enrollments_delete" on public.student_course_enrollments;
create policy "course_enrollments_delete" on public.student_course_enrollments for delete
  using (
    public.is_full_admin()
    or (student_id = auth.uid() and public.can_join_program())
  );
