import { NextResponse } from 'next/server'
import { getSupabaseServerClient } from '@/lib/supabase/server'
import { isFullAdmin } from '@/lib/permissions'
import type { UserRole } from '@/types/supabase.types'

async function requireFullAdmin() {
  const supabase = await getSupabaseServerClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: NextResponse.json({ message: 'Unauthorized' }, { status: 401 }) }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()
  if (!isFullAdmin({ role: (profile as { role?: UserRole } | null)?.role as UserRole })) {
    return { error: NextResponse.json({ message: 'Forbidden' }, { status: 403 }) }
  }
  return { supabase }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireFullAdmin()
  if ('error' in auth && auth.error) return auth.error

  const { id } = await params
  const studentId = new URL(request.url).searchParams.get('studentId') ?? ''
  if (!studentId) {
    return NextResponse.json({ message: 'Student is required' }, { status: 400 })
  }

  const { error } = await auth.supabase
    .from('student_course_enrollments')
    .delete()
    .eq('course_id', id)
    .eq('student_id', studentId)

  if (error) return NextResponse.json({ message: error.message }, { status: 400 })
  return NextResponse.json({ success: true })
}
