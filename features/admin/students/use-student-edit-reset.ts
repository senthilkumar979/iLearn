'use client'

import { useEffect } from 'react'
import type { UseFormReset, UseFormSetValue } from 'react-hook-form'
import { useGetCourseEnrollments } from '@/services/courses/use-get-courses'
import { getEnrollmentStatus } from '@/lib/enrollment'
import type { AdminSection } from '@/lib/permissions'
import type { StudentInput, UpdateStudentInput } from '@/lib/validations/student'
import type { IStudentEntity } from '@/services/students'

type FormValues = StudentInput | UpdateStudentInput

export function useStudentEditReset(
  student: IStudentEntity | null | undefined,
  reset: UseFormReset<FormValues>,
  setValue: UseFormSetValue<FormValues>
) {
  const { data: enrollments = [], isSuccess } = useGetCourseEnrollments()

  useEffect(() => {
    if (!student) return
    reset({
      fullName: student.full_name ?? '',
      email: student.email ?? '',
      phone: student.phone ?? '',
      studentCategory: (student.student_category as StudentInput['studentCategory']) ?? '',
      department: student.department ?? '',
      domainInterest: student.domain_interest ?? '',
      role: student.role,
      sectionPermissions: (student.section_permissions as AdminSection[] | null) ?? [],
      enrollmentStatus: getEnrollmentStatus(student),
      inactiveAt: student.inactive_at ?? '',
      companyName: student.company_name ?? '',
      companyRole: student.company_role ?? '',
      companyLocation: student.company_location ?? '',
      companyJoinedAt: student.company_joined_at ?? '',
      courseIds: [],
    })
  }, [student, reset])

  useEffect(() => {
    if (!student || !isSuccess) return
    const ids = enrollments
      .filter((row) => row.student_id === student.id)
      .map((row) => row.course_id)
    setValue('courseIds', ids)
  }, [student, enrollments, isSuccess, setValue])

  return isSuccess
}
