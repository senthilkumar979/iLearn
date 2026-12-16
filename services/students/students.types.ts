import type { Database, UserRole } from '@/types/supabase.types'

export type IStudentEntity = Database['public']['Tables']['profiles']['Row']

export interface IStudentMutation {
  fullName: string
  email: string
  phone?: string
  studentCategory?: string
  department?: string
  domainInterest?: string
  password?: string
}

export interface IStudentUpdateMutation {
  fullName?: string
  phone?: string
  studentCategory?: string
  department?: string
  domainInterest?: string
  role?: UserRole
  sectionPermissions?: string[]
  isActive?: boolean
  inactiveAt?: string | null
  companyName?: string | null
  companyRole?: string | null
  companyLocation?: string | null
  companyJoinedAt?: string | null
  courseIds?: string[]
}

export interface IStudentFilters {
  search?: string
  department?: string
  domainInterest?: string
  courseId?: string
  studentCategory?: string
  enrollment?: 'active' | 'inactive' | 'company'
  page?: number
  pageSize?: number
}
