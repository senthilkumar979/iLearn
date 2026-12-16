'use client'

import { useMemo, useState } from 'react'
import { BookOpen, Pencil, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { DataTable, type Column } from '@/components/shared/data-display/data-table'
import { FormDialog } from '@/components/shared/forms/form-dialog'
import { LoadingSkeleton } from '@/components/shared/feedback/loading-skeleton'
import { EmptyState } from '@/components/shared/feedback/empty-state'
import { EnrollmentStatusLabel } from '@/components/shared/data-display/enrollment-status-label'
import { CourseForm } from './course-form'
import { useGetCourses, useGetCourseEnrollments } from '@/services/courses/use-get-courses'
import { useGetAllStudents } from '@/services/students/use-get-students'
import { useAuthStore } from '@/store/auth-store'
import { isFullAdmin } from '@/lib/permissions'
import type { ICourseEntity } from '@/services/courses/courses.types'
import type { IStudentEntity } from '@/services/students'

export function CoursesPanel() {
  const { user } = useAuthStore()
  const canWrite = isFullAdmin(user)
  const { data: courses = [], isLoading } = useGetCourses()
  const { data: enrollments = [] } = useGetCourseEnrollments()
  const { data: students = [] } = useGetAllStudents()
  const [courseId, setCourseId] = useState('')
  const [editing, setEditing] = useState<ICourseEntity | null>(null)
  const [creating, setCreating] = useState(false)

  const enrolled = useMemo(() => {
    if (!courseId) return []
    const ids = new Set(
      enrollments.filter((row) => row.course_id === courseId).map((row) => row.student_id)
    )
    return students
      .filter((student) => ids.has(student.id))
      .sort((a, b) => a.full_name.localeCompare(b.full_name))
  }, [courseId, enrollments, students])

  const courseColumns: Column<ICourseEntity>[] = [
    {
      key: 'name',
      header: 'Program',
      cell: (row) => <span className="text-sm font-medium">{row.name}</span>,
    },
    {
      key: 'handled',
      header: 'Handled by',
      cell: (row) => <span className="text-sm">{row.handled_by}</span>,
    },
    {
      key: 'count',
      header: 'Joined',
      cell: (row) => (
        <span className="text-sm">
          {enrollments.filter((item) => item.course_id === row.id).length}
        </span>
      ),
    },
    ...(canWrite
      ? [
          {
            key: 'actions',
            header: '',
            cell: (row: ICourseEntity) => (
              <Button type="button" variant="ghost" size="sm" onClick={() => setEditing(row)}>
                <Pencil className="h-4 w-4" />
                Edit
              </Button>
            ),
          } satisfies Column<ICourseEntity>,
        ]
      : []),
  ]

  const studentColumns: Column<IStudentEntity>[] = [
    {
      key: 'name',
      header: 'Student',
      cell: (row) => <span className="text-sm font-medium">{row.full_name}</span>,
    },
    {
      key: 'dept',
      header: 'Department',
      cell: (row) => <span className="text-sm">{row.department || '—'}</span>,
    },
    {
      key: 'domain',
      header: 'Domain',
      cell: (row) => <span className="text-sm">{row.domain_interest || '—'}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      cell: (row) => (
        <EnrollmentStatusLabel
          is_active={row.is_active}
          inactiveAt={row.inactive_at}
          company_name={row.company_name}
          companyRole={row.company_role}
          companyLocation={row.company_location}
          companyJoinedAt={row.company_joined_at}
        />
      ),
    },
  ]

  if (isLoading) return <LoadingSkeleton />

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Select
          value={courseId || 'all'}
          onValueChange={(value) => setCourseId(value === 'all' ? '' : (value ?? ''))}
        >
          <SelectTrigger className="w-56">
            <SelectValue>
              {(value: string | null) =>
                !value || value === 'all'
                  ? 'Select a program'
                  : (courses.find((course) => course.id === value)?.name ?? 'Select a program')
              }
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Select a program</SelectItem>
            {courses.map((course) => (
              <SelectItem key={course.id} value={course.id}>
                {course.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {canWrite ? (
          <Button type="button" onClick={() => setCreating(true)}>
            <Plus />
            Add program
          </Button>
        ) : null}
      </div>

      {!courses.length ? (
        <EmptyState
          icon={BookOpen}
          title="No programs yet"
          description="Add a program such as Data Analytics"
        />
      ) : (
        <DataTable columns={courseColumns} data={courses} keyExtractor={(row) => row.id} />
      )}

      {courseId ? (
        <div className="space-y-3">
          <h2 className="text-base font-semibold">Students in this program</h2>
          {!enrolled.length ? (
            <EmptyState
              icon={BookOpen}
              title="No students joined"
              description="Enroll students from Edit student"
            />
          ) : (
            <DataTable columns={studentColumns} data={enrolled} keyExtractor={(row) => row.id} />
          )}
        </div>
      ) : null}

      <FormDialog open={creating} onOpenChange={setCreating} title="Add program">
        <CourseForm
          key={creating ? 'create-open' : 'create-closed'}
          onSuccess={() => setCreating(false)}
        />
      </FormDialog>
      <FormDialog
        open={!!editing}
        onOpenChange={(open) => !open && setEditing(null)}
        title="Edit program"
      >
        <CourseForm
          key={editing?.id ?? 'edit'}
          course={editing}
          onSuccess={() => setEditing(null)}
        />
      </FormDialog>
    </div>
  )
}
