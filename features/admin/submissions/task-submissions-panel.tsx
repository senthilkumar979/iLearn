'use client'

import { useMemo, useState } from 'react'
import { ClipboardList } from 'lucide-react'
import { FilterPills } from '@/components/shared/forms/filter-pills'
import { LoadingSkeleton } from '@/components/shared/feedback/loading-skeleton'
import { EmptyState } from '@/components/shared/feedback/empty-state'
import { PaginationControls } from '@/components/shared/data-display/pagination-controls'
import { FeedbackDialog } from './feedback-dialog'
import { SubmissionsFilters } from './submissions-filters'
import { SubmissionsDataTable, type SubmissionRow } from './submissions-table'
import { UnsubmittedStudentsList } from './unsubmitted-students-list'
import { useGetSubmissions } from '@/services/submissions/use-get-submissions'
import { useGetAllStudents } from '@/services/students/use-get-students'
import { courseIdsByStudent, useGetCourseEnrollments } from '@/services/courses/use-get-courses'
import { usePagination } from '@/hooks/use-pagination'
import { filterRosterSubmissions, listUnsubmittedStudents } from './submission-roster'
import type { SubmissionStatus } from '@/types/supabase.types'
import { useAuthStore } from '@/store/auth-store'
import { canMutate } from '@/lib/permissions'

interface TaskSubmissionsPanelProps {
  taskId: string
  targetDomains?: string[] | null
  targetStudentIds?: string[] | null
  targetCourseIds?: string[] | null
}

type SubmissionsTab = 'submitted' | 'missing'

export function TaskSubmissionsPanel({
  taskId,
  targetDomains,
  targetStudentIds,
  targetCourseIds,
}: TaskSubmissionsPanelProps) {
  const { user } = useAuthStore()
  const canWrite = canMutate(user)
  const [tab, setTab] = useState<SubmissionsTab>('submitted')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [departmentFilter, setDepartmentFilter] = useState('')
  const [domainFilter, setDomainFilter] = useState('')
  const [programId, setProgramId] = useState('')
  const [selected, setSelected] = useState<SubmissionRow | null>(null)
  const pagination = usePagination()

  const { data: allSubmissions = [], isLoading: loadingAll } = useGetSubmissions({ taskId })
  const { data: submissions = [], isLoading } = useGetSubmissions({
    taskId,
    status: (statusFilter as SubmissionStatus) || undefined,
    department: departmentFilter || undefined,
    domainInterest: domainFilter || undefined,
  })
  const { data: students = [], isLoading: loadingStudents } = useGetAllStudents()
  const { data: enrollments = [] } = useGetCourseEnrollments()
  const coursesByStudent = courseIdsByStudent(enrollments)

  const unsubmitted = useMemo(
    () =>
      listUnsubmittedStudents(
        students,
        new Set(allSubmissions.map((s) => s.student_id)),
        { targetDomains, targetStudentIds, targetCourseIds },
        {
          department: departmentFilter,
          domain: domainFilter,
          programId,
          search,
        },
        coursesByStudent
      ),
    [
      allSubmissions,
      students,
      coursesByStudent,
      targetDomains,
      targetStudentIds,
      targetCourseIds,
      departmentFilter,
      domainFilter,
      programId,
      search,
    ]
  )

  const visibleSubmissions = useMemo(
    () => filterRosterSubmissions(submissions, search, programId, coursesByStudent),
    [submissions, search, programId, coursesByStudent]
  )

  const filtersOn = !!(search || statusFilter || departmentFilter || domainFilter || programId)
  const total = visibleSubmissions.length
  const { page, totalPages, canPrev, canNext } = pagination.getState(total)
  const pageRows = pagination.paginate(visibleSubmissions as SubmissionRow[])

  return (
    <div className="flex w-full flex-col gap-5">
      <FilterPills
        aria-label="Submission status"
        value={tab}
        onChange={setTab}
        options={[
          { value: 'submitted', label: `Submitted (${total})` },
          { value: 'missing', label: `Not submitted (${unsubmitted.length})` },
        ]}
      />

      <SubmissionsFilters
        search={search}
        statusFilter={statusFilter}
        departmentFilter={departmentFilter}
        domainFilter={domainFilter}
        programId={programId}
        total={tab === 'missing' ? unsubmitted.length : total}
        resultLabel={tab === 'missing' ? 'not submitted' : 'submissions'}
        onSearchChange={(v) => {
          setSearch(v)
          pagination.reset()
        }}
        onStatusChange={(v) => {
          setStatusFilter(v)
          pagination.reset()
        }}
        onDepartmentChange={(v) => {
          setDepartmentFilter(v)
          pagination.reset()
        }}
        onDomainChange={(v) => {
          setDomainFilter(v)
          pagination.reset()
        }}
        onProgramChange={(v) => {
          setProgramId(v)
          pagination.reset()
        }}
      />

      {tab === 'submitted' ? (
        <div className="w-full space-y-4">
          {isLoading ? (
            <LoadingSkeleton />
          ) : !visibleSubmissions.length ? (
            <EmptyState
              icon={ClipboardList}
              title={filtersOn ? 'No matching submissions' : 'No submissions for this task'}
              description={
                filtersOn
                  ? 'Try adjusting your filters'
                  : 'Submissions will appear here once students submit their work'
              }
            />
          ) : (
            <>
              <SubmissionsDataTable
                rows={pageRows}
                canWrite={canWrite}
                onOpenReview={setSelected}
              />
              <PaginationControls
                page={page}
                totalPages={totalPages}
                canPrev={canPrev}
                canNext={canNext}
                onPrev={() => pagination.goTo(page - 1, total)}
                onNext={() => pagination.goTo(page + 1, total)}
                totalItems={total}
                pageSize={pagination.pageSize}
                onPageSizeChange={pagination.setPageSize}
              />
            </>
          )}
        </div>
      ) : (
        <UnsubmittedStudentsList
          students={unsubmitted}
          isLoading={loadingAll || loadingStudents}
          filtered={filtersOn}
        />
      )}

      <FeedbackDialog
        submission={
          selected
            ? {
                id: selected.id,
                status: selected.status,
                feedback: selected.feedback,
                reviewed_by_name: selected.reviewed_by_name,
                reviewed_at: selected.reviewed_at,
                studentName: selected.profiles?.full_name,
              }
            : null
        }
        open={!!selected}
        canWrite={canWrite}
        onOpenChange={(o) => {
          if (!o) setSelected(null)
        }}
      />
    </div>
  )
}
