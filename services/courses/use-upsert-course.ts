import { useMutation, useQueryClient } from '@tanstack/react-query'
import { QUERY_KEYS } from '@/lib/constants'
import type { ICourseMutation } from './courses.types'

async function upsertCourse({ id, data }: { id?: string; data: ICourseMutation }) {
  const url = id ? `/api/admin/courses/${id}` : '/api/admin/courses'
  const response = await fetch(url, {
    method: id ? 'PATCH' : 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!response.ok) {
    const error = await response.json().catch(() => ({}))
    throw new Error(error.message ?? 'Failed to save program')
  }
  return response.json()
}

export function useUpsertCourse() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: upsertCourse,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.courses] })
    },
  })
}
