import { getSupabaseAdminClient } from '@/lib/supabase/server'

interface NotifyStudentsParams {
  targetDomains: string[] | null
  targetStudentIds: string[] | null
  targetCourseIds?: string[] | null
  title: string
  body: string
  type: 'meeting' | 'task' | 'submission'
}

/**
 * Fan-out in-app notifications.
 * Empty audience OR General = all students; else domain, course, or student ids (union).
 * Fail soft — callers should not fail the primary action if this errors.
 */
export async function notifyStudentsByDomains({
  targetDomains,
  targetStudentIds,
  targetCourseIds,
  title,
  body,
  type,
}: NotifyStudentsParams): Promise<void> {
  try {
    const admin = await getSupabaseAdminClient()
    const domains = targetDomains ?? []
    const ids = targetStudentIds ?? []
    const courses = targetCourseIds ?? []
    const recipientIds = new Set<string>()
    const isEveryone =
      (domains.length === 0 && ids.length === 0 && courses.length === 0) ||
      domains.includes('General')

    if (isEveryone) {
      const { data } = await admin
        .from('profiles')
        .select('id')
        .in('role', ['Student', 'Executive'])
      data?.forEach((s) => recipientIds.add(s.id))
    } else {
      if (domains.length > 0) {
        const { data } = await admin
          .from('profiles')
          .select('id')
          .in('role', ['Student', 'Executive'])
          .in('domain_interest', domains)
        data?.forEach((s) => recipientIds.add(s.id))
      }
      ids.forEach((id) => recipientIds.add(id))
      if (courses.length) {
        const { data } = await admin
          .from('student_course_enrollments')
          .select('student_id')
          .in('course_id', courses)
        data?.forEach((row) => recipientIds.add(row.student_id))
      }
    }

    if (!recipientIds.size) return

    const rows = [...recipientIds].map((user_id) => ({
      user_id,
      title,
      body,
      type,
      is_read: false,
    }))

    await admin.from('notifications').insert(rows)
  } catch {
    // Soft-fail: meeting create should still succeed
  }
}
