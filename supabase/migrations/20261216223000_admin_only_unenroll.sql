-- Students and executives can join a program. Only a full admin can unenroll them.

drop policy if exists "course_enrollments_delete" on public.student_course_enrollments;
create policy "course_enrollments_delete" on public.student_course_enrollments for delete
  using (public.is_full_admin());
