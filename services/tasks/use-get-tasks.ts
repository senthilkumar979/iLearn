import { useQuery } from '@tanstack/react-query'
import { getSupabaseBrowserClient } from '@/lib/supabase/client'
import { QUERY_KEYS, STALE_TIME } from '@/lib/constants'
import { isAudienceForStudent } from '@/utils/meeting-audience'

export function useGetTasks() {
  return useQuery({
    queryKey: [QUERY_KEYS.tasks],
    queryFn: async () => {
      const supabase = getSupabaseBrowserClient()
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .order('created_at', { ascending: false })
        .order('due_date', { ascending: false })
      if (error) throw error
      return data ?? []
    },
    staleTime: STALE_TIME.medium,
  })
}

export function useGetStudentTasks(
  studentId: string,
  domainInterest: string | null,
  courseIds: string[] = []
) {
  return useQuery({
    queryKey: [QUERY_KEYS.tasks, 'student', studentId, domainInterest, courseIds],
    queryFn: async () => {
      const supabase = getSupabaseBrowserClient()
      const { data, error } = await supabase
        .from('tasks')
        .select('*, task_submissions(*)')
        .order('created_at', { ascending: false })
        .order('due_date', { ascending: false })
      if (error) throw error
      return (data ?? []).filter((task) =>
        isAudienceForStudent(
          {
            targetDomains: task.target_domains,
            targetStudentIds: task.target_student_ids,
            targetCourseIds: task.target_course_ids,
          },
          { id: studentId, domainInterest, courseIds }
        )
      )
    },
    enabled: !!studentId,
    staleTime: STALE_TIME.medium,
  })
}
