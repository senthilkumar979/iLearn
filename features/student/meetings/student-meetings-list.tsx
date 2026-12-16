'use client'

import { useMemo, useState } from 'react'
import { CalendarDays } from 'lucide-react'
import { FilterPills } from '@/components/shared/forms/filter-pills'
import { ProgramFilter } from '@/components/shared/forms/program-filter'
import { MeetingCard } from '@/components/shared/data-display/meeting-card'
import { LoadingSkeleton } from '@/components/shared/feedback/loading-skeleton'
import { EmptyState } from '@/components/shared/feedback/empty-state'
import { useGetMeetings } from '@/services/meetings/use-get-meetings'
import { useAuthStore } from '@/store/auth-store'
import { isMeetingForStudent, matchesProgramFilter } from '@/utils/meeting-audience'
import { useStudentCourseIds } from '@/services/courses/use-get-courses'

type TimeFilter = 'today' | 'past'

export function StudentMeetingsList() {
  const { user } = useAuthStore()
  const [time, setTime] = useState<TimeFilter>('today')
  const [programId, setProgramId] = useState('')
  const { data: todayRaw = [], isLoading: lt } = useGetMeetings('today')
  const { data: pastRaw = [], isLoading: lp } = useGetMeetings('past')
  const { courseIds } = useStudentCourseIds(user?.id)

  const today = useMemo(
    () =>
      todayRaw.filter((m) =>
        isMeetingForStudent(
          {
            targetDomains: m.target_domains,
            targetStudentIds: m.target_student_ids,
            targetCourseIds: m.target_course_ids,
          },
          { id: user?.id ?? '', domainInterest: user?.domainInterest, courseIds }
        )
      ),
    [todayRaw, user?.id, user?.domainInterest, courseIds]
  )
  const past = useMemo(
    () =>
      pastRaw.filter((m) =>
        isMeetingForStudent(
          {
            targetDomains: m.target_domains,
            targetStudentIds: m.target_student_ids,
            targetCourseIds: m.target_course_ids,
          },
          { id: user?.id ?? '', domainInterest: user?.domainInterest, courseIds }
        )
      ),
    [pastRaw, user?.id, user?.domainInterest, courseIds]
  )

  const meetings = (time === 'today' ? today : past).filter((meeting) =>
    matchesProgramFilter(meeting.target_course_ids, programId)
  )
  const isLoading = time === 'today' ? lt : lp

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <FilterPills
          aria-label="Meeting time"
          value={time}
          onChange={setTime}
          options={[
            { value: 'today', label: `Today (${today.length})` },
            { value: 'past', label: `Past (${past.length})` },
          ]}
        />
        <ProgramFilter value={programId} onChange={setProgramId} />
      </div>

      {isLoading ? (
        <LoadingSkeleton />
      ) : meetings.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title={time === 'today' ? 'No meetings today' : 'No past meetings'}
          description={time === 'today' ? 'Check back soon for new sessions' : undefined}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {meetings.map((m) => (
            <MeetingCard key={m.id} meeting={m} showJoin />
          ))}
        </div>
      )}
    </div>
  )
}
