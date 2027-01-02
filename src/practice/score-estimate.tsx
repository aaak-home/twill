import type { ComponentProps, ReactNode } from 'react'

import { Badge } from '../components/badge'
import { cn } from '../lib/cn'
import { percentBetween } from '../lib/percent'

export interface ScoreEstimateProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** The test, such as "CogAT". */
  label: string
  value: number
  /** The range the real score is likely to be in. */
  range: readonly [low: number, high: number]
  /** Lowest and highest possible score. */
  scale: readonly [min: number, max: number]
  /** The average score, such as 100. Marked on the scale. */
  average?: number
  /** Default "Average". */
  averageLabel?: string
  /** Other facts about the same estimate, such as "Stanine 7". */
  note?: ReactNode
}

/** A predicted score with its range. Always labelled as an estimate. */
export function ScoreEstimate({
  label,
  value,
  range,
  scale,
  average,
  averageLabel = 'Average',
  note,
  className,
  ...props
}: ScoreEstimateProps) {
  const [low, high] = range
  const [min, max] = scale
  const position = (amount: number) => percentBetween(amount, min, max)
  return (
    <div {...props} className={cn('font-body', className)}>
      <div className="flex items-center justify-between gap-2 text-caption text-fg-2 tabular-nums">
        <span>
          {label} <span className="font-strong text-fg">{value}</span>{' '}
          <span className="text-muted">
            ({low}–{high})
          </span>
        </span>
        <Badge variant="soft" tone="warn">
          Estimated
        </Badge>
      </div>
      <div aria-hidden="true" className="relative mt-2.5 h-1.5 rounded-pill bg-tint/10">
        <span
          className="absolute inset-y-0 rounded-pill bg-accent/50"
          style={{ left: `${position(low)}%`, right: `${100 - position(high)}%` }}
        />
        {average === undefined ? null : (
          <span
            className="absolute top-0 h-3 w-px -translate-x-1/2 bg-muted"
            style={{ left: `${position(average)}%` }}
          />
        )}
        <span
          className="absolute -inset-y-0.5 w-0.5 -translate-x-1/2 rounded-pill bg-fg"
          style={{ left: `${position(value)}%` }}
        />
      </div>
      <div
        aria-hidden="true"
        className="relative mt-1.5 flex justify-between text-tiny text-muted tabular-nums"
      >
        <span>{min}</span>
        {average === undefined ? null : (
          <span
            className="absolute -translate-x-1/2 bg-inherit whitespace-nowrap"
            style={{ left: `${position(average)}%` }}
          >
            {averageLabel} {average}
          </span>
        )}
        <span>{max}</span>
      </div>
      {average === undefined ? null : (
        <span className="sr-only">
          {averageLabel} {average}
        </span>
      )}
      {note ? <div className="mt-1 text-label text-muted">{note}</div> : null}
    </div>
  )
}
