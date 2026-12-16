import { type ReactNode } from 'react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { cn } from '@/utils/cn'

export interface Column<T> {
  key: string
  header: string
  cell: (row: T) => ReactNode
  className?: string
  headerClassName?: string
}

interface DataTableProps<T> {
  data: T[]
  columns: Column<T>[]
  keyExtractor: (row: T) => string
  emptyState?: ReactNode
  className?: string
  tableClassName?: string
  /** Use fixed column widths when columns define width classes */
  fixedLayout?: boolean
}

export function DataTable<T>({
  data,
  columns,
  keyExtractor,
  emptyState,
  className,
  tableClassName,
  fixedLayout = false,
}: DataTableProps<T>) {
  return (
    <div className={cn('bg-card w-full overflow-hidden rounded-xl border', className)}>
      <Table className={cn(fixedLayout && 'table-fixed', tableClassName)}>
        <TableHeader>
          <TableRow className="bg-muted/50 hover:bg-muted/50">
            {columns.map((col) => (
              <TableHead
                key={col.key}
                className={cn(
                  'px-3 text-xs font-semibold tracking-wide uppercase',
                  col.headerClassName
                )}
              >
                {col.header}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.length === 0 ? (
            <TableRow>
              <TableCell colSpan={columns.length} className="py-12 text-center">
                {emptyState ?? <p className="text-muted-foreground text-sm">No data available</p>}
              </TableCell>
            </TableRow>
          ) : (
            data.map((row) => (
              <TableRow key={keyExtractor(row)} className="hover:bg-muted/30">
                {columns.map((col) => (
                  <TableCell key={col.key} className={cn('px-3 py-3', col.className)}>
                    {col.cell(row)}
                  </TableCell>
                ))}
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  )
}
