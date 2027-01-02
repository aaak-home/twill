import type { ComponentProps, ReactNode } from 'react'

import { cn } from '../lib/cn'
import { Glyph } from '../lib/glyph'

export interface WeekDay {
  /** Full name, such as "Monday". Its first letter is shown. */
  name: string
  done: boolean
}

export interface WeekStripProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** Such as "Weekly rhythm". */
  label: string
  days: readonly WeekDay[]
  /** Progress in words, such as "3 of 4 short sets". */
  summary?: ReactNode
}

/** The days of a week with practice. Missed days are plain, not marked as failures. */
export function WeekStrip({ label, days, summary, className, ...props }: WeekStripProps) {
  return (
    <div
      {...props}
      className={cn(
        'flex flex-wrap items-center justify-between gap-x-4 gap-y-2 font-body text-caption',
        className,
      )}
    >
      <div className="flex flex-wrap gap-x-3">
        <span className="font-ui text-fg">{label}</span>
        {summary ? <span className="text-muted tabular-nums">{summary}</span> : null}
      </div>
      <ol aria-label={label} className="m-0 flex list-none gap-1.5 p-0">
        {days.map((day) => (
          <li
            key={day.name}
            title={day.name}
            className={cn(
              'flex size-6 items-center justify-center rounded-sm border text-label',
              day.done
                ? 'border-success/30 bg-success/12 text-success-text'
                : 'border-border bg-tint/4 text-muted',
            )}
          >
            <span className="sr-only">
              {day.name}
              {day.done ? ', practiced' : ''}
            </span>
            {day.done ? (
              <Glyph name="check" className="size-3.5" />
            ) : (
              <span aria-hidden="true">{day.name[0]}</span>
            )}
          </li>
        ))}
      </ol>
    </div>
  )
}
