import type { ComponentProps } from 'react'

import { Button } from '../components/button'
import { cn } from '../lib/cn'

export interface PracticeTimerProps extends Omit<ComponentProps<'div'>, 'children' | 'hidden'> {
  /** Seconds left. Your app counts, so that a pause or a reload does not lose time. */
  seconds: number
  hidden: boolean
  onHiddenChange: (hidden: boolean) => void
  /** From this many seconds the timer warns and can no longer be hidden. Default 300. */
  alertAt?: number
}

const pad = (value: number) => String(value).padStart(2, '0')

/** "09:42", or "1:04:59" from an hour. */
export function formatClock(seconds: number): string {
  const left = Math.max(0, Math.ceil(seconds))
  const hours = Math.floor(left / 3600)
  const clock = `${pad(Math.floor((left % 3600) / 60))}:${pad(left % 60)}`
  return hours > 0 ? `${hours}:${clock}` : clock
}

/** Time left in a set. It can be hidden until the last minutes, to keep a student calm. */
export function PracticeTimer({
  seconds,
  hidden,
  onHiddenChange,
  alertAt = 300,
  className,
  ...props
}: PracticeTimerProps) {
  const alert = seconds <= alertAt
  const minutes = Math.round(alertAt / 60)
  return (
    <div {...props} className={cn('flex items-center gap-2 font-body text-caption', className)}>
      {alert || !hidden ? (
        <span
          role="timer"
          aria-label="Time left"
          className={cn(
            'rounded-sm border px-2 py-0.5 font-mono tabular-nums',
            alert ? 'border-warn-text bg-warn/12 text-fg' : 'border-border-soft bg-tint/5 text-fg',
          )}
        >
          {formatClock(seconds)}
        </span>
      ) : null}
      {alert ? null : (
        <Button variant="subtle" onClick={() => onHiddenChange(!hidden)}>
          {hidden ? 'Show timer' : 'Hide timer'}
        </Button>
      )}
      {/* Announced once: a timer that speaks every second would talk over the question. */}
      <span role="status" className={cn(alert ? 'text-label text-warn-text' : 'sr-only')}>
        {alert
          ? seconds <= 0
            ? 'Time is up'
            : `Last ${minutes} ${minutes === 1 ? 'minute' : 'minutes'}`
          : null}
      </span>
    </div>
  )
}
