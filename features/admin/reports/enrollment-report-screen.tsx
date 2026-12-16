'use client'

import { useEffect, useRef } from 'react'
import { useSearchParams } from 'next/navigation'
import { FileDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { LoadingSkeleton } from '@/components/shared/feedback/loading-skeleton'
import { useGetAllStudents } from '@/services/students/use-get-students'
import { useGetCourseEnrollments } from '@/services/courses/use-get-courses'
import { localToday } from '@/utils/meeting-time'
import { earliestEnrollmentDate } from '../dashboard/enrollment-groups'
import { EnrollmentReportDocument } from './enrollment-report-document'
import { parseReportQuery, reportGroups, reportScopeLabel } from './enrollment-report-query'

export function EnrollmentReportScreen() {
  const params = useSearchParams()
  const { data: students = [], isLoading } = useGetAllStudents()
  const { data: enrollments = [], isLoading: loadingEnrollments } = useGetCourseEnrollments()
  const generatedOn = localToday()
  const fallbackFrom = earliestEnrollmentDate(students) || generatedOn
  const query = parseReportQuery(params, fallbackFrom, generatedOn)
  const enrolledIds = new Set(
    enrollments.filter((row) => row.course_id === query.programId).map((row) => row.student_id)
  )
  const groups = reportGroups(students, query, enrolledIds)
  const printed = useRef(false)

  useEffect(() => {
    if (isLoading || loadingEnrollments || printed.current) return
    printed.current = true
    const timer = window.setTimeout(() => window.print(), 600)
    return () => window.clearTimeout(timer)
  }, [isLoading, loadingEnrollments])

  if (isLoading || loadingEnrollments) return <LoadingSkeleton />

  return (
    <div>
      <div className="no-print bg-muted/40 flex items-center justify-between gap-3 border-b px-6 py-3">
        <p className="text-sm">
          Choose <span className="font-medium">Save as PDF</span> in the print dialog.{' '}
          {reportScopeLabel(query)} from the selected dates.
        </p>
        <Button type="button" onClick={() => window.print()}>
          <FileDown />
          Save as PDF
        </Button>
      </div>
      <EnrollmentReportDocument
        groups={groups}
        fromDate={query.from}
        toDate={query.to}
        generatedOn={generatedOn}
        scopeLabel={reportScopeLabel(query)}
      />
    </div>
  )
}
