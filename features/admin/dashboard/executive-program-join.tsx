'use client'

import { ProgramJoinPanel } from '@/features/student/programs/program-join-panel'
import { isExecutive } from '@/lib/permissions'
import { useAuthStore } from '@/store/auth-store'

export function ExecutiveProgramJoin() {
  const { user } = useAuthStore()
  if (!isExecutive(user)) return null
  return <ProgramJoinPanel />
}
