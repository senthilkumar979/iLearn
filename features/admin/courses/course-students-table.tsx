'use client'

import { useState } from 'react'
import { UserMinus } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { DataTable, type Column } from '@/components/shared/data-display/data-table'
import { EnrollmentStatusLabel } from '@/components/shared/data-display/enrollment-status-label'
import { ConfirmDialog } from '@/components/shared/forms/confirm-dialog'
import { useUnenrollStudent } from '@/services/courses/use-unenroll-student'
import type { IStudentEntity } from '@/services/students'

interface CourseStudentsTableProps {
  courseId: string
  programName: string
  students: IStudentEntity[]
  canUnenroll: boolean
}

export function CourseStudentsTable({
  courseId,
  programName,
  students,
  canUnenroll,
}: CourseStudentsTableProps) {
  const unenroll = useUnenrollStudent()
  const [target, setTarget] = useState<IStudentEntity | null>(null)

  async function handleUnenroll() {
    if (!target) return
    try {
      await unenroll.mutateAsync({ courseId, studentId: target.id })
      toast.success(`${target.full_name} was unenrolled`)
      setTarget(null)
    } catch {
      toast.error('Could not unenroll this student')
    }
  }

  const columns: Column<IStudentEntity>[] = [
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
    ...(canUnenroll
      ? [
          {
            key: 'actions',
            header: '',
            className: 'pr-8 text-right',
            cell: (row: IStudentEntity) => (
              <div className="flex justify-end">
                <Tooltip>
                  <TooltipTrigger
                    render={
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Unenroll ${row.full_name}`}
                        onClick={() => setTarget(row)}
                      >
                        <UserMinus className="size-4" />
                      </Button>
                    }
                  />
                  <TooltipContent>Unenroll</TooltipContent>
                </Tooltip>
              </div>
            ),
          } satisfies Column<IStudentEntity>,
        ]
      : []),
  ]

  return (
    <>
      <DataTable columns={columns} data={students} keyExtractor={(row) => row.id} />
      <ConfirmDialog
        open={!!target}
        onOpenChange={(open) => !open && setTarget(null)}
        title="Unenroll student"
        description={
          target
            ? `${target.full_name} will be removed from ${programName}. Their domain stays the same.`
            : ''
        }
        confirmLabel="Unenroll"
        loading={unenroll.isPending}
        onConfirm={handleUnenroll}
      />
    </>
  )
}
