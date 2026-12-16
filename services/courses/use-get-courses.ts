import { useQuery } from '@tanstack/react-query'
import { getSupabaseBrowserClient } from '@/lib/supabase/client'
import { QUERY_KEYS, STALE_TIME } from '@/lib/constants'
import type { ICourseEnrollment, ICourseEntity } from './courses.types'

export function useGetCourses() {
  return useQuery({
    queryKey: [QUERY_KEYS.courses],
    queryFn: async (): Promise<ICourseEntity[]> => {
      const supabase = getSupabaseBrowserClient()
      const { data, error } = await supabase.from('extra_courses').select('*').order('name')
      if (error) throw error
      return data ?? []
    },
    staleTime: STALE_TIME.long,
  })
}

export function useGetCourseEnrollments() {
  return useQuery({
    queryKey: [QUERY_KEYS.courseEnrollments],
    queryFn: async (): Promise<ICourseEnrollment[]> => {
      const supabase = getSupabaseBrowserClient()
      const { data, error } = await supabase.from('student_course_enrollments').select('*')
      if (error) throw error
      return data ?? []
    },
    staleTime: STALE_TIME.medium,
  })
}

export function useStudentCourseIds(studentId: string | undefined) {
  const query = useGetCourseEnrollments()
  const courseIds = (query.data ?? [])
    .filter((row) => row.student_id === studentId)
    .map((row) => row.course_id)
  return { courseIds, isLoading: query.isLoading }
}

export function courseNameMap(courses: { id: string; name: string }[]) {
  return Object.fromEntries(courses.map((course) => [course.id, course.name]))
}

export function courseIdsByStudent(rows: ICourseEnrollment[]) {
  const map = new Map<string, string[]>()
  for (const row of rows) {
    const current = map.get(row.student_id) ?? []
    current.push(row.course_id)
    map.set(row.student_id, current)
  }
  return map
}
