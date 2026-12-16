import { useMutation, useQueryClient } from '@tanstack/react-query'
import { getSupabaseBrowserClient } from '@/lib/supabase/client'
import { QUERY_KEYS } from '@/lib/constants'

async function invalidateMembership(queryClient: ReturnType<typeof useQueryClient>) {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.courseEnrollments] }),
    queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.courses] }),
    queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.meetings] }),
    queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.tasks] }),
  ])
}

export function useJoinProgram() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ studentId, courseId }: { studentId: string; courseId: string }) => {
      const supabase = getSupabaseBrowserClient()
      const { error } = await supabase
        .from('student_course_enrollments')
        .insert({ student_id: studentId, course_id: courseId })
      if (error) throw error
    },
    onSuccess: () => invalidateMembership(queryClient),
  })
}
