'use client'

import { useMemo, useState } from 'react'
import { BookOpen } from 'lucide-react'
import { FilterPills } from '@/components/shared/forms/filter-pills'
import { ProgramFilter } from '@/components/shared/forms/program-filter'
import { FormDialog } from '@/components/shared/forms/form-dialog'
import { LoadingSkeleton } from '@/components/shared/feedback/loading-skeleton'
import { EmptyState } from '@/components/shared/feedback/empty-state'
import { SubmissionForm } from './submission-form'
import { StudentTaskCard, type StudentTaskSubmission } from './student-task-card'
import { useGetStudentTasks } from '@/services/tasks/use-get-tasks'
import { useStudentCourseIds } from '@/services/courses/use-get-courses'
import { useAuthStore } from '@/store/auth-store'
import { isTaskOverdue } from '@/utils/meeting-time'
import { matchesProgramFilter } from '@/utils/meeting-audience'

type TaskTimeFilter = 'active' | 'overdue'

export function StudentTasksList() {
  const { user } = useAuthStore()
  const { courseIds } = useStudentCourseIds(user?.id)
  const { data: tasks = [], isLoading } = useGetStudentTasks(
    user?.id ?? '',
    user?.domainInterest ?? null,
    courseIds
  )
  const [time, setTime] = useState<TaskTimeFilter>('active')
  const [programId, setProgramId] = useState('')
  const [submitTaskId, setSubmitTaskId] = useState<string | null>(null)
  const scoped = useMemo(
    () => tasks.filter((task) => matchesProgramFilter(task.target_course_ids, programId)),
    [tasks, programId]
  )
  const active = useMemo(() => scoped.filter((t) => !isTaskOverdue(t.due_date)), [scoped])
  const overdueTasks = useMemo(() => scoped.filter((t) => isTaskOverdue(t.due_date)), [scoped])
  const visible = time === 'active' ? active : overdueTasks

  if (!user) return null

  const taskForSubmit = tasks.find((t) => t.id === submitTaskId)
  const existingSubmission = taskForSubmit?.task_submissions?.find(
    (s: StudentTaskSubmission) => s.student_id === user.id
  ) as StudentTaskSubmission | undefined

  return (
    <>
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <FilterPills
            aria-label="Task time"
            value={time}
            onChange={setTime}
            options={[
              { value: 'active', label: `Active (${active.length})` },
              { value: 'overdue', label: `Overdue (${overdueTasks.length})` },
            ]}
          />
          <ProgramFilter value={programId} onChange={setProgramId} />
        </div>

        {isLoading ? (
          <LoadingSkeleton />
        ) : !tasks.length ? (
          <EmptyState
            icon={BookOpen}
            title="No tasks assigned yet"
            description="Tasks will appear here once the admin assigns them"
          />
        ) : !visible.length ? (
          <EmptyState
            icon={BookOpen}
            title={time === 'active' ? 'No active tasks' : 'No overdue tasks'}
            description={
              time === 'active'
                ? 'All assigned tasks are past due — switch to Overdue to view them'
                : 'No overdue tasks yet'
            }
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((task) => {
              const submission = task.task_submissions?.find(
                (s: StudentTaskSubmission) => s.student_id === user.id
              ) as StudentTaskSubmission | undefined

              return (
                <StudentTaskCard
                  key={task.id}
                  title={task.title}
                  description={task.description}
                  dueDate={task.due_date}
                  assignedBy={task.assigned_by}
                  submission={submission}
                  onSubmit={() => setSubmitTaskId(task.id)}
                />
              )
            })}
          </div>
        )}
      </div>

      <FormDialog
        open={!!submitTaskId}
        onOpenChange={(o) => {
          if (!o) setSubmitTaskId(null)
        }}
        title={existingSubmission ? 'Edit Submission' : 'Submit Task'}
        description={taskForSubmit?.title}
        maxWidth="lg"
      >
        {submitTaskId && taskForSubmit && !isTaskOverdue(taskForSubmit.due_date) ? (
          <SubmissionForm
            key={submitTaskId}
            taskId={submitTaskId}
            existing={existingSubmission}
            allowDelete={!!existingSubmission && existingSubmission.status === 'Pending'}
            onSuccess={() => setSubmitTaskId(null)}
          />
        ) : null}
      </FormDialog>
    </>
  )
}
