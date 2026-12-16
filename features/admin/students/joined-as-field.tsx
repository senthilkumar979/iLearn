'use client'

import { useGetCourses } from '@/services/courses/use-get-courses'
import { cn } from '@/utils/cn'

interface JoinedAsFieldProps {
  value: string[]
  onChange: (ids: string[]) => void
}

export function JoinedAsField({ value, onChange }: JoinedAsFieldProps) {
  const { data: courses = [] } = useGetCourses()

  function toggle(id: string) {
    onChange(value.includes(id) ? value.filter((item) => item !== id) : [...value, id])
  }

  return (
    <div className="space-y-2">
      <div>
        <p className="text-sm font-medium">Joined as</p>
        <p className="text-muted-foreground text-xs">Optional. Domain stays the same.</p>
      </div>
      {!courses.length ? (
        <p className="text-muted-foreground text-sm">No programs yet</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {courses.map((course) => {
            const selected = value.includes(course.id)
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
      )}
    </div>
  )
}
