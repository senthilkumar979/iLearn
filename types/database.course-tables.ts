export interface CourseTables {
  extra_courses: {
    Row: {
      id: string
      name: string
      handled_by: string
      created_at: string
    }
    Insert: {
      id?: string
      name: string
      handled_by: string
      created_at?: string
    }
    Update: {
      name?: string
      handled_by?: string
    }
  }
  student_course_enrollments: {
    Row: {
      student_id: string
      course_id: string
      joined_at: string
    }
    Insert: {
      student_id: string
      course_id: string
      joined_at?: string
    }
    Update: {
      joined_at?: string
    }
  }
}
