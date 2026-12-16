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

export async function POST(request: Request) {
  const auth = await requireFullAdmin()
  if ('error' in auth && auth.error) return auth.error

  const body = await request.json()
  const name = typeof body.name === 'string' ? body.name.trim() : ''
  const handledBy = typeof body.handledBy === 'string' ? body.handledBy.trim() : ''
  if (name.length < 2 || handledBy.length < 2) {
    return NextResponse.json(
      { message: 'Program name and handled by are required' },
      { status: 400 }
    )
  }

  const { data, error } = await auth.supabase
    .from('extra_courses')
    .insert({ name, handled_by: handledBy })
    .select('id')
    .single()

  if (error) return NextResponse.json({ message: error.message }, { status: 400 })
  return NextResponse.json(data, { status: 201 })
}
