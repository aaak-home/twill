import type { ComponentProps } from 'react'

import { cn } from '../lib/cn'
import { percentBetween } from '../lib/percent'

export interface DifficultyGaugeProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** Default "Difficulty". */
  label?: string
  value: number
  min: number
  max: number
  /** The part of the scale that suits the student, where about half the answers are right. */
  target: readonly [low: number, high: number]
  /** The value in words, such as "RIT 214". Default: the number. */
  formatValue?: (value: number) => string
}

/** How hard an adaptive test is now, against the range that suits the student. */
export function DifficultyGauge({
  label = 'Difficulty',
  value,
  min,
  max,
  target,
  formatValue = String,
  className,
  ...props
}: DifficultyGaugeProps) {
  const [low, high] = target
  const position = (amount: number) => percentBetween(amount, min, max)
  const verdict = value < low ? 'below target' : value > high ? 'above target' : 'on target'
  return (
    <div {...props} className={cn('font-body', className)}>
      <div className="mb-2 flex justify-between gap-2 text-label text-muted">
        <span>{label}</span>
        <span className="tabular-nums">
          <span className="text-fg">{formatValue(value)}</span>, {verdict}
        </span>
      </div>
      <div
        role="meter"
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={Math.min(max, Math.max(min, value))}
        aria-valuetext={`${formatValue(value)}, ${verdict}`}
        className="relative h-2.5 rounded-pill bg-tint/10"
      >
        <span
          className="absolute inset-y-0 border-x border-accent-text bg-accent/30"
          style={{ left: `${position(low)}%`, right: `${100 - position(high)}%` }}
        />
        <span
          className="absolute top-1/2 size-3.5 -translate-1/2 rounded-full border-2 border-bg bg-accent-text"
          style={{ left: `${position(value)}%` }}
        />
      </div>
      <div className="mt-1.5 flex justify-between text-tiny text-muted tabular-nums">
        <span>{formatValue(min)}</span>
        <span>
          Target {formatValue(low)}–{formatValue(high)}
        </span>
        <span>{formatValue(max)}</span>
      </div>
    </div>
  )
}
