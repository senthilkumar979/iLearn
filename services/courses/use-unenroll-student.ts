import { useMutation, useQueryClient } from '@tanstack/react-query'
import { QUERY_KEYS } from '@/lib/constants'

export function useUnenrollStudent() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ courseId, studentId }: { courseId: string; studentId: string }) => {
      const response = await fetch(
        `/api/admin/courses/${courseId}/enrollments?studentId=${encodeURIComponent(studentId)}`,
        { method: 'DELETE' }
      )
      if (!response.ok) {
        const error = await response.json().catch(() => ({}))
        throw new Error(error.message ?? 'Failed to unenroll student')
      }
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.courseEnrollments] }),
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.meetings] }),
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.tasks] }),
      ])
    },
  })
}
