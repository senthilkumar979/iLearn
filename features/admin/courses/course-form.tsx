'use client'

import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { FormFieldWrapper } from '@/components/shared/forms/form-field-wrapper'
import { useUpsertCourse } from '@/services/courses/use-upsert-course'
import type { ICourseEntity } from '@/services/courses/courses.types'
import { getErrorMessage } from '@/utils/form'

interface CourseFormProps {
  course?: ICourseEntity | null
  onSuccess: () => void
}

export function CourseForm({ course, onSuccess }: CourseFormProps) {
  const { mutateAsync: upsertCourse, isPending } = useUpsertCourse()
  const [name, setName] = useState(course?.name ?? '')
  const [handledBy, setHandledBy] = useState(course?.handled_by ?? '')

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault()
    try {
      await upsertCourse({ id: course?.id, data: { name, handledBy } })
      toast.success(course ? 'Program updated' : 'Program created')
      onSuccess()
    } catch (error: unknown) {
      toast.error(getErrorMessage(error))
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <FormFieldWrapper label="Program name" htmlFor="courseName" required>
        <Input
          id="courseName"
          value={name}
          placeholder="Data Analytics"
          onChange={(e) => setName(e.target.value)}
        />
      </FormFieldWrapper>
      <FormFieldWrapper label="Handled by" htmlFor="handledBy" required>
        <Input
          id="handledBy"
          value={handledBy}
          placeholder="Member name"
          onChange={(e) => setHandledBy(e.target.value)}
        />
      </FormFieldWrapper>
      <div className="flex justify-end">
        <Button type="submit" disabled={isPending}>
          {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          {course ? 'Save Changes' : 'Create Program'}
        </Button>
      </div>
    </form>
  )
}
