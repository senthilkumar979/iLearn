import type { SupabaseClient } from '@supabase/supabase-js'
import { monthRangeBounds } from './report-date-range'
import { buildTaskDetailRows, type TaskDetailRow } from './task-completion-report.utils'

interface StudentRow {
  id: string
  full_name: string
  email: string
  department: string | null
  domain_interest: string | null
  is_active: boolean | null
  inactive_at: string | null
  company_name: string | null
  company_role: string | null
  company_location: string | null
  company_joined_at: string | null
}

interface FetchTaskDetailParams {
  supabase: SupabaseClient
  students: StudentRow[]
  fullReport: boolean
  fromMonth: string
  toMonth: string
  department: string
  domain: string
  courseId: string
  studentId: string
}

export async function fetchTaskDetailRows({
  supabase,
  students,
  fullReport,
  fromMonth,
  toMonth,
  department,
  domain,
  courseId,
  studentId,
}: FetchTaskDetailParams): Promise<TaskDetailRow[]> {
  let tasksQuery = supabase
    .from('tasks')
    .select('id, title, due_date, target_domains, target_student_ids, target_course_ids')
    .order('due_date', { ascending: false })

  if (!fullReport) {
    const { start, end } = monthRangeBounds(fromMonth, toMonth)
    tasksQuery = tasksQuery.gte('due_date', start).lte('due_date', end)
  }

  const { data: tasks, error: tasksError } = await tasksQuery
  if (tasksError) throw tasksError
  if (!tasks?.length) return []

  const { data: submissions, error: submissionsError } = await supabase
    .from('task_submissions')
    .select('id, task_id, student_id, status, submitted_at')
    .in(
      'task_id',
      tasks.map((t) => t.id)
    )
  if (submissionsError) throw submissionsError

  const { data: enrollments, error: enrollmentError } = await supabase
    .from('student_course_enrollments')
    .select('student_id, course_id')
  if (enrollmentError) throw enrollmentError

  const coursesByStudent = new Map<string, string[]>()
  for (const row of enrollments ?? []) {
    const current = coursesByStudent.get(row.student_id) ?? []
    current.push(row.course_id)
    coursesByStudent.set(row.student_id, current)
  }

  let scoped = students.map((student) => ({
    ...student,
    courseIds: coursesByStudent.get(student.id) ?? [],
  }))
  if (department) scoped = scoped.filter((s) => s.department === department)
  if (domain) scoped = scoped.filter((s) => s.domain_interest === domain)
  if (courseId) scoped = scoped.filter((s) => s.courseIds.includes(courseId))
  if (studentId) scoped = scoped.filter((s) => s.id === studentId)

  return buildTaskDetailRows(scoped, tasks, submissions ?? [])
}
