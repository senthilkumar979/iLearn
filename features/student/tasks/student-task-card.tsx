'use client'

import { Calendar, User } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { StatusBadge } from '@/components/shared/data-display/status-badge'
import {
  FeatureCard,
  FeatureCardDateBlock,
  FeatureCardMeta,
} from '@/components/shared/data-display/feature-card'
import { SubmissionReviewMeta } from '@/components/shared/data-display/submission-review-meta'
import { TaskSubmissionLinks } from './task-submission-links'
import { formatDate } from '@/utils/format'
import { isTaskOverdue } from '@/utils/meeting-time'
import type { SubmissionStatus } from '@/types/supabase.types'

export interface StudentTaskSubmission {
  id: string
  student_id: string
  status: SubmissionStatus
  github_url: string | null
  google_doc_url: string | null
  medium_blog_url: string | null
  other_url: string | null
  remarks: string | null
  feedback: string | null
  reviewed_by_name: string | null
  reviewed_at: string | null
}

interface StudentTaskCardProps {
  title: string
  description: string | null
  dueDate: string
  assignedBy: string | null
  submission?: StudentTaskSubmission
  onSubmit: () => void
}

export function StudentTaskCard({
  title,
  description,
  dueDate,
  assignedBy,
  submission,
  onSubmit,
}: StudentTaskCardProps) {
  const overdue = isTaskOverdue(dueDate)
  const canSubmitOrEdit = !overdue && (!submission || submission.status === 'Pending')

  return (
    <FeatureCard
      accent={
        overdue && !submission ? 'danger' : submission?.status === 'Approved' ? 'success' : 'brand'
      }
      highlighted={overdue && !submission}
      footer={
        canSubmitOrEdit ? (
          <Button size="sm" className="w-full" onClick={onSubmit}>
            {submission ? 'Edit Submission' : 'Submit Task'}
          </Button>
        ) : undefined
      }
    >
      <div className="flex items-start gap-3">
        <FeatureCardDateBlock
          day={formatDate(dueDate, 'dd')}
          month={formatDate(dueDate, 'MMM')}
          weekday={formatDate(dueDate, 'EEE')}
          tone={overdue && !submission ? 'danger' : 'brand'}
        />
        <div className="min-w-0 flex-1">
          <div className="mb-1.5 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              {submission ? <StatusBadge status={submission.status} /> : null}
              {overdue ? <StatusBadge status="overdue" /> : null}
            </div>
            {submission && (
              <SubmissionReviewMeta
                status={submission.status}
                reviewedByName={submission.reviewed_by_name}
                reviewedAt={submission.reviewed_at}
              />
            )}
          </div>
          <h3 className="text-base leading-snug font-semibold">{title}</h3>
          {description && (
            <p className="text-muted-foreground mt-1 line-clamp-2 text-sm">{description}</p>
          )}
        </div>
      </div>

      <div className="grid gap-2">
        <FeatureCardMeta
          icon={Calendar}
          label={`Due ${formatDate(dueDate)}${overdue ? ' (Overdue)' : ''}`}
          tone={overdue ? 'danger' : 'default'}
        />
        {assignedBy ? <FeatureCardMeta icon={User} label={`Assigned by ${assignedBy}`} /> : null}
        {overdue ? (
          <p className="text-destructive text-xs font-medium">
            {submission
              ? 'Due date has passed — editing is closed.'
              : 'Due date has passed — submissions are closed.'}
          </p>
        ) : null}
        {submission?.feedback && (
          <div className="border-border/70 bg-muted/40 text-muted-foreground rounded-lg border p-2.5 text-xs">
            <p className="text-foreground mb-1 font-medium">Feedback</p>
            <p>{submission.feedback}</p>
          </div>
        )}
        {submission && (
          <TaskSubmissionLinks
            githubUrl={submission.github_url}
            googleDocUrl={submission.google_doc_url}
            mediumBlogUrl={submission.medium_blog_url}
            otherUrl={submission.other_url}
          />
        )}
      </div>
    </FeatureCard>
  )
}
