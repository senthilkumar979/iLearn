export const DEPARTMENTS = [
  'IT',
  'CSE',
  'ECE',
  'AIDS',
  'CSBS',
  'BSc CS',
  'MSc CS',
  'BCA',
  'MSc Software Systems',
] as const

export const STUDENT_CATEGORIES = ['SSM Student', 'Other College'] as const

export const USER_ROLES = ['Student', 'Executive', 'Staff', 'Admin', 'SuperAdmin'] as const

export const DOMAIN_INTERESTS = ['General', 'Frontend', 'Backend', 'Data Engineer'] as const
export type DomainInterest = (typeof DOMAIN_INTERESTS)[number]

export const ROUTES = {
  login: '/login',
  register: '/register',
  forgotPassword: '/forgot-password',
  resetPassword: '/reset-password',
  authCallback: '/auth/callback',
  accountInactive: '/account-inactive',
  admin: {
    dashboard: '/admin/dashboard',
    students: '/admin/students',
    courses: '/admin/courses',
    meetings: '/admin/meetings',
    attendance: '/admin/attendance',
    tasks: '/admin/tasks',
    submissions: '/admin/submissions',
    blogs: '/admin/blogs',
    videos: '/admin/videos',
    admins: '/admin/admins',
    reports: '/admin/reports',
  },
  student: {
    dashboard: '/student/dashboard',
    meetings: '/student/meetings',
    attendance: '/student/attendance',
    tasks: '/student/tasks',
    blogs: '/student/blogs',
    videos: '/student/videos',
    profile: '/student/profile',
  },
} as const

export const APP_NAME = 'MentorBridge'
export const APP_DESCRIPTION = 'Attendance & Task Management'
export const APP_LOGO = '/logo.webp'

export const QUERY_KEYS = {
  students: 'students',
  courses: 'courses',
  courseEnrollments: 'course-enrollments',
  admins: 'admins',
  meetings: 'meetings',
  attendance: 'attendance',
  tasks: 'tasks',
  submissions: 'submissions',
  blogs: 'blogs',
  videos: 'videos',
  notifications: 'notifications',
  dashboardStats: 'dashboard-stats',
  dashboardMonthlyAttendance: 'dashboard-monthly-attendance',
  studentStats: 'student-stats',
  reportsAttendance: 'reports-attendance',
  reportsTasks: 'reports-tasks',
  studentNotes: 'student-notes',
} as const

export const STALE_TIME = {
  short: 30 * 1000, // 30s — frequently changing data
  medium: 60 * 1000, // 1m — dashboard stats
  long: 5 * 60 * 1000, // 5m — reference data like students list
} as const

export const PAGE_SIZE = 50
export const PAGE_SIZE_OPTIONS = [10, 25, 50] as const
