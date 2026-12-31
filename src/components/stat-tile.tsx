import type { ComponentProps, ReactNode } from 'react'

import { cn } from '../lib/cn'
import { Glyph } from '../lib/glyph'

export interface StatTileProps extends Omit<ComponentProps<'div'>, 'children'> {
  label: string
  /** A small label in the corner, such as a Badge that says "Estimated". */
  tag?: ReactNode
  /** The formatted figure, such as "12.9K". */
  value: ReactNode
  delta?: {
    /** Signed change. Its sign sets the arrow. */
    amount: number
    /** The formatted change, such as "+4.2%". */
    text: string
    /** What it is compared with, such as "vs last month". */
    period: string
    /** Set when a decrease is the good outcome. */
    lowerIsBetter?: boolean
  }
  /** What the figure covers, such as "40 of 50 repositories" or "Target 75%". */
  hint?: ReactNode
  /** Recent values, drawn as a small line. Decorative: put the message in `delta`. */
  trend?: readonly number[]
}

/** Drawn without Recharts, so that a tile alone does not load it. */
function Trend({ values }: { values: readonly number[] }) {
  const low = Math.min(...values)
  const span = Math.max(...values) - low
  const points = values.map((value, position) => {
    const x = (position / (values.length - 1)) * 100
    const y = span === 0 ? 50 : 100 - ((value - low) / span) * 100
    return `${x},${y}`
  })
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="size-full overflow-visible">
      <polyline
        points={points.join(' ')}
        fill="none"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
        className="stroke-chart-1"
      />
    </svg>
  )
}

/** One headline number, with an optional change and trend. */
export function StatTile({
  label,
  tag,
  value,
  delta,
  hint,
  trend,
  className,
  ...props
}: StatTileProps) {
  const direction = Math.sign(delta?.amount ?? 0)
  const outcome = delta?.lowerIsBetter ? -direction : direction
  return (
    <div
      {...props}
      className={cn('rounded-md border border-border bg-card p-6 font-body', className)}
    >
      <div className="flex items-start justify-between gap-2 text-caption font-ui text-muted">
        <span>{label}</span>
        {tag}
      </div>
      <div className="mt-2 text-2xl font-strong text-fg">{value}</div>
      {delta ? (
        <div className="mt-3 flex flex-wrap items-center gap-1 text-caption">
          <span
            className={cn(
              'inline-flex items-center gap-0.5 font-ui',
              outcome > 0 && 'text-success-text',
              outcome < 0 && 'text-danger-text',
              outcome === 0 && 'text-fg-2',
            )}
          >
            {direction === 0 ? null : (
              <Glyph name={direction > 0 ? 'up' : 'down'} className="size-3" />
            )}
            {delta.text}
          </span>
          <span className="text-muted">{delta.period}</span>
        </div>
      ) : null}
      {hint ? <div className="mt-1 text-caption text-muted">{hint}</div> : null}
      {trend && trend.length > 1 ? (
        <div aria-hidden="true" className="mt-4 h-8">
          <Trend values={trend} />
        </div>
      ) : null}
    </div>
  )
}
