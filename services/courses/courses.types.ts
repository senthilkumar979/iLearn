import type { Database } from '@/types/supabase.types'

export type ICourseEntity = Database['public']['Tables']['extra_courses']['Row']
export type ICourseEnrollment = Database['public']['Tables']['student_course_enrollments']['Row']

export interface ICourseMutation {
  name: string
  handledBy: string
}
