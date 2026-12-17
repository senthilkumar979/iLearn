import { getEnrollmentStatus, type EnrollmentStatus } from '@/lib/enrollment'
import type { IStudentEntity } from '@/services/students'

export type EnrollmentGroups = Record<EnrollmentStatus, IStudentEntity[]>

/** Groups students and executives alike by enrollment status. */
export function groupStudents(students: IStudentEntity[]): EnrollmentGroups {
  const groups: EnrollmentGroups = { active: [], inactive: [], company: [] }
  for (const student of students) {
    groups[getEnrollmentStatus(student)].push(student)
  }
  for (const status of Object.keys(groups) as EnrollmentStatus[]) {
    groups[status].sort((a, b) => a.full_name.localeCompare(b.full_name))
  }
  return groups
}

export function earliestEnrollmentDate(students: IStudentEntity[]) {
  const dates = students
    .map((s) => s.created_at.slice(0, 10))
    .filter(Boolean)
    .sort()
  return dates[0] ?? ''
}
