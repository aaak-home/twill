import { Badge } from '../components/badge'
import { cn } from '../lib/cn'

export interface ScoreEstimateProps {
  /** The test, such as "CogAT". */
  label: string
  value: number
  /** The range the real score is likely to be in. */
  range: readonly [low: number, high: number]
  /** Lowest and highest possible score. */
  scale: readonly [min: number, max: number]
  className?: string
}

/** A predicted score with its range. Always labelled as an estimate. */
export function ScoreEstimate({ label, value, range, scale, className }: ScoreEstimateProps) {
  const [low, high] = range
  const [min, max] = scale
  const position = (score: number) =>
    Math.min(100, Math.max(0, ((score - min) / (max - min || 1)) * 100))
  return (
    <div className={cn('font-body', className)}>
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
        <span
          className="absolute -inset-y-0.5 w-0.5 -translate-x-1/2 rounded-pill bg-fg"
          style={{ left: `${position(value)}%` }}
        />
      </div>
      <div
        aria-hidden="true"
        className="mt-1 flex justify-between text-tiny text-muted tabular-nums"
      >
        <span>{min}</span>
        <span>{max}</span>
      </div>
    </div>
  )
}
