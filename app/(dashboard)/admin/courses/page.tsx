import type { Metadata } from 'next'
import { PageHeader } from '@/components/shared/layout/page-header'
import { CoursesPanel } from '@/features/admin/courses/courses-panel'

export const metadata: Metadata = { title: 'Programs' }

export default function CoursesPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Programs"
        description="Programs sit beside domain tracks. Students keep their domain and can join these programs."
      />
      <CoursesPanel />
    </div>
  )
}
