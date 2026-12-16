import { NextResponse } from 'next/server'
import { getSupabaseServerClient, getSupabaseAdminClient } from '@/lib/supabase/server'
import { ADMIN_SECTIONS, isFullAdmin } from '@/lib/permissions'
import type { UserRole } from '@/types/supabase.types'

async function requireAdmin() {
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

  return { supabase, user }
}

const VALID_ROLES: UserRole[] = ['Admin', 'SuperAdmin', 'Executive', 'Staff', 'Student']

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAdmin()
  if ('error' in auth && auth.error) return auth.error

  const { id } = await params
  const body = await request.json()
  const {
    fullName,
    phone,
    department,
    domainInterest,
    studentCategory,
    role,
    sectionPermissions,
    isActive,
    inactiveAt,
    companyName,
    companyRole,
    companyLocation,
    companyJoinedAt,
    courseIds,
  } = body

  if (role && !VALID_ROLES.includes(role)) {
    return NextResponse.json({ message: 'Invalid role' }, { status: 400 })
  }

  if (role && role !== 'Admin' && role !== 'SuperAdmin' && id === auth.user.id) {
    return NextResponse.json(
      { message: 'You cannot demote your own admin account' },
      { status: 400 }
    )
  }

  if (role && fullName == null) {
    if (role === 'Executive') {
      const perms = Array.isArray(sectionPermissions) ? sectionPermissions : []
      const valid = perms.every((p: string) => (ADMIN_SECTIONS as readonly string[]).includes(p))
      if (!valid || perms.length === 0) {
        return NextResponse.json(
          { message: 'Executive requires at least one valid section permission' },
          { status: 400 }
        )
      }
    }

    const { data, error } = await auth.supabase
      .from('profiles')
      .update({
        role: role as UserRole,
        section_permissions: role === 'Executive' ? sectionPermissions : null,
      })
      .eq('id', id)
      .select('id')
      .maybeSingle()

    if (error) return NextResponse.json({ message: error.message }, { status: 400 })
    if (!data) return NextResponse.json({ message: 'User not found' }, { status: 404 })
    return NextResponse.json({ success: true })
  }

  if (role === 'Executive') {
    const perms = Array.isArray(sectionPermissions) ? sectionPermissions : []
    const valid = perms.every((p: string) => (ADMIN_SECTIONS as readonly string[]).includes(p))
    if (!valid || perms.length === 0) {
      return NextResponse.json(
        { message: 'Executive requires at least one valid section permission' },
        { status: 400 }
      )
    }
  }

  if (typeof fullName !== 'string' || fullName.trim().length < 2) {
    return NextResponse.json({ message: 'Full name is required' }, { status: 400 })
  }

  const updates: Record<string, unknown> = {
    full_name: fullName.trim(),
    phone: phone || null,
    department: department || null,
    domain_interest: domainInterest || null,
    student_category: studentCategory || null,
  }

  if (typeof isActive === 'boolean') {
    const placed = typeof companyName === 'string' && companyName.trim().length > 0
    if (!isActive && !inactiveAt) {
      return NextResponse.json({ message: 'Inactive date is required' }, { status: 400 })
    }
    const roleText = typeof companyRole === 'string' ? companyRole.trim() : ''
    if (isActive && placed && (!companyLocation || !companyJoinedAt || !roleText)) {
      return NextResponse.json(
        { message: 'Company name, role, location, and date of joining are required' },
        { status: 400 }
      )
    }
    updates.is_active = isActive
    updates.inactive_at = isActive ? null : inactiveAt || null
    updates.company_name = isActive && placed ? companyName.trim() : null
    updates.company_role = isActive && placed ? roleText : null
    updates.company_location = isActive && placed ? String(companyLocation).trim() : null
    updates.company_joined_at = isActive && placed ? companyJoinedAt : null
  }

  if (role && VALID_ROLES.includes(role)) {
    updates.role = role as UserRole
    updates.section_permissions = role === 'Executive' ? sectionPermissions : null
  }

  const { data, error } = await auth.supabase
    .from('profiles')
    .update(updates)
    .eq('id', id)
    .select('id')
    .maybeSingle()

  if (error) return NextResponse.json({ message: error.message }, { status: 400 })
  if (!data) {
    return NextResponse.json(
      { message: 'Update failed. Check that your account role is Admin and the user exists.' },
      { status: 400 }
    )
  }

  if (Array.isArray(courseIds)) {
    const ids = courseIds.filter((id: unknown): id is string => typeof id === 'string')
    const { error: clearError } = await auth.supabase
      .from('student_course_enrollments')
      .delete()
      .eq('student_id', id)
    if (clearError) return NextResponse.json({ message: clearError.message }, { status: 400 })
    if (ids.length) {
      const { error: joinError } = await auth.supabase
        .from('student_course_enrollments')
        .insert(ids.map((courseId) => ({ student_id: id, course_id: courseId })))
      if (joinError) return NextResponse.json({ message: joinError.message }, { status: 400 })
    }
  }

  return NextResponse.json({ success: true })
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAdmin()
  if ('error' in auth && auth.error) return auth.error

  const { id } = await params

  if (id === auth.user.id) {
    return NextResponse.json({ message: 'You cannot delete your own account' }, { status: 400 })
  }

  const adminClient = await getSupabaseAdminClient()
  const { error } = await adminClient.auth.admin.deleteUser(id)

  if (error) {
    return NextResponse.json({ message: error.message }, { status: 400 })
  }

  return NextResponse.json({ success: true })
}
