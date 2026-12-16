'use client'

import { useState } from 'react'
import { Pencil, Trash2, MoreHorizontal } from 'lucide-react'
import { toast } from 'sonner'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { DataTable, type Column } from '@/components/shared/data-display/data-table'
import { UserAvatar } from '@/components/shared/data-display/user-avatar'
import { FormDialog } from '@/components/shared/forms/form-dialog'
import { ConfirmDialog } from '@/components/shared/forms/confirm-dialog'
import { EnrollmentStatusLabel } from '@/components/shared/data-display/enrollment-status-label'
import { StudentForm } from './student-form'
import { StudentNotesSheet } from './student-notes-sheet'
import { StudentNotesButton } from './student-notes-button'
import { useDeleteStudent } from '@/services/students/use-delete-student'
import type { IStudentEntity } from '@/services/students'
import { formatDate } from '@/utils/format'
import { useAuthStore } from '@/store/auth-store'
import { isSuperAdmin } from '@/lib/permissions'

interface StudentsTableProps {
  data: IStudentEntity[]
  readOnly?: boolean
}

export function StudentsTable({ data, readOnly = false }: StudentsTableProps) {
  const { user } = useAuthStore()
  const canNotes = isSuperAdmin(user)
  const [editStudent, setEditStudent] = useState<IStudentEntity | null>(null)
  const [notesStudent, setNotesStudent] = useState<IStudentEntity | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const { mutateAsync: deleteStudent, isPending } = useDeleteStudent()

  async function handleDelete() {
    if (!deleteId) return
    try {
      await deleteStudent(deleteId)
      toast.success('Student removed')
      setDeleteId(null)
    } catch {
      toast.error('Failed to remove student')
    }
  }

  const columns: Column<IStudentEntity>[] = [
    {
      key: 'name',
      header: 'Student',
      headerClassName: 'w-full min-w-56',
      className: 'w-full min-w-56 whitespace-normal',
      cell: (row) => (
        <div className="flex items-center gap-3">
          <UserAvatar name={row.full_name} avatarUrl={row.avatar_url} size="sm" />
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{row.full_name}</p>
            <p className="text-muted-foreground truncate text-xs">{row.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      cell: (row) => <span className="text-sm font-medium">{row.role}</span>,
    },
    {
      key: 'department',
      header: 'Department',
      cell: (row) => <span className="text-sm">{row.department ?? '—'}</span>,
    },
    {
      key: 'category',
      header: 'Type',
      cell: (row) => <span className="text-sm">{row.student_category ?? '—'}</span>,
    },
    {
      key: 'domainInterest',
      header: 'Domain Interest',
      cell: (row) => <span className="text-sm">{row.domain_interest ?? '—'}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      headerClassName: 'w-72 min-w-72',
      className: 'w-72 min-w-72 whitespace-normal',
      cell: (row) => (
        <EnrollmentStatusLabel
          is_active={row.is_active}
          inactiveAt={row.inactive_at}
          company_name={row.company_name}
          companyRole={row.company_role}
          companyLocation={row.company_location}
          companyJoinedAt={row.company_joined_at}
          className="max-w-none"
        />
      ),
    },
    {
      key: 'joined',
      header: 'Joined',
      cell: (row) => (
        <span className="text-muted-foreground text-sm">{formatDate(row.created_at)}</span>
      ),
    },
    ...(canNotes
      ? [
          {
            key: 'notes',
            header: '',
            headerClassName: 'w-10',
            cell: (row: IStudentEntity) => (
              <StudentNotesButton
                studentName={row.full_name}
                onClick={() => setNotesStudent(row)}
              />
            ),
          } satisfies Column<IStudentEntity>,
        ]
      : []),
    ...(!readOnly
      ? [
          {
            key: 'actions',
            header: '',
            headerClassName: 'w-10',
            cell: (row: IStudentEntity) => (
              <DropdownMenu>
                <DropdownMenuTrigger className="hover:bg-muted inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md outline-none">
                  <MoreHorizontal className="h-4 w-4" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => setEditStudent(row)}>
                    <Pencil className="mr-2 h-3.5 w-3.5" /> Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => setDeleteId(row.id)}
                    className="text-destructive focus:text-destructive"
                  >
                    <Trash2 className="mr-2 h-3.5 w-3.5" /> Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ),
          } satisfies Column<IStudentEntity>,
        ]
      : []),
  ]

  return (
    <>
      <DataTable data={data} columns={columns} keyExtractor={(r) => r.id} />

      <FormDialog
        open={!!editStudent}
        onOpenChange={(o) => !o && setEditStudent(null)}
        title="Edit Student"
        description="Update student information and access"
        maxWidth="3xl"
      >
        {editStudent && (
          <StudentForm
            key={editStudent.id}
            student={editStudent}
            onSuccess={() => setEditStudent(null)}
          />
        )}
      </FormDialog>

      <StudentNotesSheet
        student={notesStudent}
        open={!!notesStudent}
        onOpenChange={(o) => !o && setNotesStudent(null)}
      />

      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={(o) => !o && setDeleteId(null)}
        title="Remove Student"
        description="This will permanently delete the student and all their data. This action cannot be undone."
        confirmLabel="Remove"
        variant="destructive"
        loading={isPending}
        onConfirm={handleDelete}
      />
    </>
  )
}
