import type { ComponentProps, ReactNode } from 'react'

import { cn } from '../lib/cn'

export interface TableColumn {
  id: string
  label: ReactNode
  /** "end" suits numbers. Give its cells the same value. Default "start". */
  align?: 'start' | 'end'
  /** Keeps the label for screen readers only, such as over a column of buttons. */
  hideLabel?: boolean
}

export interface TableProps {
  /** What the rows are. Also the accessible name. */
  label: string
  /** Shows the label above the table. */
  showLabel?: boolean
  columns: readonly TableColumn[]
  /** Shown in place of the rows, such as an EmptyState. */
  empty?: ReactNode
  /** TableRow elements. */
  children?: ReactNode
  className?: string
}

/** Rows of data with the same fields. It scrolls sideways when it is too wide. */
export function Table({
  label,
  showLabel = false,
  columns,
  empty,
  children,
  className,
}: TableProps) {
  return (
    <section
      aria-label={label}
      // The table can scroll, so the keyboard must be able to reach it.
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={cn(
        // Relative, so that hidden labels scroll with the table and do not widen the page.
        'focus-ring relative overflow-x-auto rounded-md border border-border bg-card',
        className,
      )}
    >
      <table className="w-full border-collapse font-body text-caption tabular-nums">
        <caption
          className={
            showLabel
              ? 'border-b border-border bg-tint/3 px-4 py-2.5 text-left font-strong text-fg'
              : 'sr-only'
          }
        >
          {label}
        </caption>
        <thead>
          <tr className="border-b border-border bg-tint/3 text-muted">
            {columns.map((column) => (
              <th
                key={column.id}
                scope="col"
                className={cn(
                  'px-4 py-2 font-ui whitespace-nowrap',
                  column.align === 'end' ? 'text-right' : 'text-left',
                )}
              >
                {column.hideLabel ? <span className="sr-only">{column.label}</span> : column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {empty ? (
            <tr>
              <td colSpan={columns.length} className="text-muted">
                {empty}
              </td>
            </tr>
          ) : (
            children
          )}
        </tbody>
      </table>
    </section>
  )
}

/** One row of a Table. */
export function TableRow({ className, ...props }: ComponentProps<'tr'>) {
  return <tr {...props} className={cn('border-b border-border-soft last:border-0', className)} />
}

export interface TableCellProps extends Omit<ComponentProps<'td'>, 'align'> {
  align?: TableColumn['align']
  /** Marks the cell that names the row. Use it once per row. */
  header?: boolean
}

export function TableCell({
  align = 'start',
  header = false,
  className,
  ...props
}: TableCellProps) {
  const classes = cn(
    'px-4 py-2',
    align === 'end' ? 'text-right' : 'text-left',
    header ? 'font-ui text-fg' : 'text-fg-2',
    className,
  )
  return header ? (
    <th {...props} scope="row" className={classes} />
  ) : (
    <td {...props} className={classes} />
  )
}
