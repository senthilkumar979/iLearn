'use client'

import { BookOpen } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/shared/feedback/empty-state'
import { LoadingSkeleton } from '@/components/shared/feedback/loading-skeleton'
import { useGetCourses, useStudentCourseIds } from '@/services/courses/use-get-courses'
import { useJoinProgram } from '@/services/courses/use-program-membership'
import { useAuthStore } from '@/store/auth-store'

export function ProgramJoinPanel() {
  const { user } = useAuthStore()
  const { data: programs = [], isLoading } = useGetCourses()
  const { courseIds } = useStudentCourseIds(user?.id)
  const joinProgram = useJoinProgram()
  const joined = new Set(courseIds)

  if (!user) return null

  async function handleJoin(courseId: string) {
    if (!user) return
    try {
      await joinProgram.mutateAsync({ studentId: user.id, courseId })
      toast.success('Joined the program')
    } catch {
      toast.error('Could not join the program')
    }
  }

  return (
    <section className="space-y-3">
      <h2 className="text-muted-foreground text-sm font-semibold tracking-wide uppercase">
        Programs
      </h2>
      {isLoading ? (
        <LoadingSkeleton />
      ) : programs.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No programs yet"
          description="New programs will appear here"
        />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {programs.map((program) => {
            const isJoined = joined.has(program.id)
            return (
              <div
                key={program.id}
                className="bg-card flex items-center justify-between gap-3 rounded-xl border px-4 py-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-sm font-semibold">{program.name}</p>
                    {isJoined ? (
                      <span className="text-muted-foreground text-xs font-medium">Joined</span>
                    ) : null}
                  </div>
                  <p className="text-muted-foreground truncate text-xs">
                    Handled by {program.handled_by}
                  </p>
                </div>
                {isJoined ? null : (
                  <Button
                    type="button"
                    size="sm"
                    disabled={joinProgram.isPending}
                    onClick={() => handleJoin(program.id)}
                  >
                    Join
                  </Button>
                )}
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}
