import { DOMAIN_INTERESTS } from '@/lib/constants'

export type MeetingDomain = (typeof DOMAIN_INTERESTS)[number]

export interface MeetingAudience {
  targetDomains?: string[] | null
  targetStudentIds?: string[] | null
  targetCourseIds?: string[] | null
}

export interface MeetingAudienceStudent {
  id: string
  domainInterest?: string | null
  courseIds?: string[] | null
}

/** General domain means the meeting/task is for every student. */
export function includesGeneralAudience(domains: string[] | null | undefined): boolean {
  return (domains ?? []).includes('General')
}

/** Empty audience OR General = all students; else domain, course, or explicit invite */
export function isMeetingForStudent(
  audience: MeetingAudience,
  student: MeetingAudienceStudent
): boolean {
  const domains = audience.targetDomains ?? []
  const ids = audience.targetStudentIds ?? []
  const courses = audience.targetCourseIds ?? []
  if (domains.length === 0 && ids.length === 0 && courses.length === 0) return true
  if (includesGeneralAudience(domains)) return true
  if (ids.includes(student.id)) return true
  if (domains.length > 0 && student.domainInterest && domains.includes(student.domainInterest)) {
    return true
  }
  const enrolled = student.courseIds ?? []
  return courses.some((courseId) => enrolled.includes(courseId))
}

export function formatMeetingAudience(
  targetDomains: string[] | null | undefined,
  targetStudentIds?: string[] | null,
  targetCourseIds?: string[] | null,
  courseNames?: Record<string, string>
): string {
  const domains = targetDomains ?? []
  const people = targetStudentIds?.length ?? 0
  const courses = targetCourseIds ?? []
  const unrestricted =
    (domains.length === 0 || includesGeneralAudience(domains)) &&
    people === 0 &&
    courses.length === 0
  if (unrestricted) {
    return includesGeneralAudience(domains) ? 'General (all students)' : 'All students'
  }
  const parts: string[] = []
  if (domains.length) {
    parts.push(includesGeneralAudience(domains) ? 'General (all students)' : domains.join(', '))
  }
  if (courses.length) {
    const names = courses.map((id) => courseNames?.[id]).filter(Boolean)
    parts.push(
      names.length === courses.length
        ? names.join(', ')
        : courses.length === 1
          ? '1 program'
          : `${courses.length} programs`
    )
  }
  if (people) parts.push(people === 1 ? '1 person' : `${people} people`)
  return parts.join(' + ')
}

export function toDbTargetDomains(domains: string[] | undefined): string[] | null {
  if (!domains || domains.length === 0) return null
  return domains
}

export function toDbTargetStudentIds(ids: string[] | undefined): string[] | null {
  if (!ids || ids.length === 0) return null
  return ids
}

export function toDbTargetCourseIds(ids: string[] | undefined): string[] | null {
  if (!ids || ids.length === 0) return null
  return ids
}

/** Selected program shows only meetings or tasks targeted at that program. */
export function matchesProgramFilter(
  targetCourseIds: string[] | null | undefined,
  programId: string
) {
  if (!programId || programId === 'All') return true
  return (targetCourseIds ?? []).includes(programId)
}

/** Aliases for shared meeting + task audience */
export const isAudienceForStudent = isMeetingForStudent
export const formatAudience = formatMeetingAudience
