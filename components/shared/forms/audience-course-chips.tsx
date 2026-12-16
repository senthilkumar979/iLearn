'use client'

import { useGetCourses } from '@/services/courses/use-get-courses'
import { cn } from '@/utils/cn'

interface AudienceCourseChipsProps {
  courseIds: string[]
  onCourseIdsChange: (ids: string[]) => void
}

export function AudienceCourseChips({ courseIds, onCourseIdsChange }: AudienceCourseChipsProps) {
  const { data: courses = [] } = useGetCourses()
  if (!courses.length) return null

  function toggle(id: string) {
    onCourseIdsChange(
      courseIds.includes(id) ? courseIds.filter((item) => item !== id) : [...courseIds, id]
    )
  }

  return (
    <div className="flex flex-wrap gap-2">
      {courses.map((course) => {
        const selected = courseIds.includes(course.id)
        return (
          <button
            key={course.id}
            type="button"
            onClick={() => toggle(course.id)}
            className={cn(
              'rounded-md border px-3 py-1.5 text-sm font-medium transition-colors',
              selected
                ? 'border-primary bg-primary/10 text-primary'
                : 'border-border bg-background hover:bg-muted'
            )}
          >
            {course.name}
          </button>
        )
      })}
    </div>
  )
}
