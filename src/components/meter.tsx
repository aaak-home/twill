import type { ComponentProps } from 'react'

import { cn } from '../lib/cn'
import { percentBetween } from '../lib/percent'

export interface MeterMark {
  value: number
  label: string
}

export interface MeterProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** What is measured, such as "Budget". */
  label: string
  value: number
  /** Default 100. */
  max?: number
  /** The value in words, such as "$14.20 / $20.00". Default: the percentage. */
  valueText?: string
  /**
   * Shares of `max`, 0 to 1, from which the bar turns to warning and danger. For limits, where
   * more is worse. Without it the bar keeps the accent colour.
   */
  thresholds?: { warn: number; danger: number }
  /** Named points on the scale, such as levels. */
  marks?: readonly MeterMark[]
  /** Hides the text above the bar. Assistive tech still gets it. */
  hideText?: boolean
}

/** How much of a known limit or scale is used. */
export function Meter({
  label,
  value,
  max = 100,
  valueText,
  thresholds,
  marks,
  hideText = false,
  className,
  ...props
}: MeterProps) {
  const position = (amount: number) => percentBetween(amount, 0, max)
  const share = max > 0 ? value / max : 0
  const text = valueText ?? `${Math.round(share * 100)}%`
  const fill =
    thresholds && share >= thresholds.danger
      ? 'bg-danger-text'
      : thresholds && share >= thresholds.warn
        ? 'bg-warn-text'
        : 'bg-accent'

  return (
    <div {...props} className={cn('font-body', className)}>
      {hideText ? null : (
        <div className="mb-1 flex justify-between gap-2 text-label text-muted">
          <span>{label}</span>
          <span className="text-fg-2 tabular-nums">{text}</span>
        </div>
      )}
      <div
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={Math.min(max, Math.max(0, value))}
        aria-valuetext={text}
        className="relative h-[3px] rounded-pill bg-tint/10"
      >
        <div className={cn('h-full rounded-pill', fill)} style={{ width: `${position(value)}%` }} />
        {marks?.map((mark) => (
          <span
            key={mark.label}
            className="absolute -top-[3px] h-[9px] w-px bg-muted"
            style={{ left: `${position(mark.value)}%` }}
          />
        ))}
      </div>
      {marks ? (
        <ul className="relative m-0 mt-1.5 h-4 list-none p-0 text-tiny text-muted">
          {marks.map((mark) => (
            <li
              key={mark.label}
              className={cn(
                'absolute whitespace-nowrap',
                // At an end of the scale, a centred label would stick out.
                position(mark.value) === 100
                  ? '-translate-x-full'
                  : position(mark.value) > 0 && '-translate-x-1/2',
              )}
              style={{ left: `${position(mark.value)}%` }}
            >
              {mark.label}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}
