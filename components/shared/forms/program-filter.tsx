'use client'

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useGetCourses } from '@/services/courses/use-get-courses'
import { cn } from '@/utils/cn'

interface ProgramFilterProps {
  value: string
  onChange: (programId: string) => void
  className?: string
}

export function ProgramFilter({ value, onChange, className }: ProgramFilterProps) {
  const { data: programs = [] } = useGetCourses()

  return (
    <Select
      value={value || 'all'}
      onValueChange={(next) => onChange(next === 'all' ? '' : (next ?? ''))}
    >
      <SelectTrigger className={cn('w-48', className)}>
        <SelectValue placeholder="All programs">
          {(current: string | null) => {
            if (!current || current === 'all') return 'All Programs'
            return programs.find((program) => program.id === current)?.name ?? 'All Programs'
          }}
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">All Programs</SelectItem>
        {programs.map((program) => (
          <SelectItem key={program.id} value={program.id}>
            {program.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
