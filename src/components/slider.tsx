import { Slider as Primitive } from 'radix-ui'
import { type ComponentProps, useId } from 'react'

import { cn } from '../lib/cn'

/** Other props, such as `name`, `form` and `data-*`, go to the track. */
export interface SliderProps extends Omit<
  ComponentProps<typeof Primitive.Root>,
  'value' | 'defaultValue' | 'onValueChange' | 'onValueCommit' | 'children' | 'asChild'
> {
  /** Visible label above the track. */
  label: string
  value: number
  onValueChange: (value: number) => void
  /** Called once a drag or key press ends, for changes that are costly to apply. */
  onValueCommit?: (value: number) => void
  /** Default 0. */
  min?: number
  /** Default 100. */
  max?: number
  /** Default 1. */
  step?: number
  /** The value in words, such as "RIT 214". Default: the number. */
  formatValue?: (value: number) => string
}

/** Picks a number from a range where the rough position matters more than the exact figure. */
export function Slider({
  label,
  value,
  onValueChange,
  onValueCommit,
  min = 0,
  max = 100,
  step = 1,
  formatValue = String,
  disabled,
  className,
  ...props
}: SliderProps) {
  const labelId = useId()
  return (
    <div className={cn('font-body', className)}>
      <div className="mb-1 flex justify-between gap-2 text-caption">
        <span id={labelId} className="font-ui text-fg-2">
          {label}
        </span>
        <span className="text-muted tabular-nums">{formatValue(value)}</span>
      </div>
      <Primitive.Root
        {...props}
        value={[value]}
        onValueChange={([next]) => {
          if (next !== undefined) onValueChange(next)
        }}
        onValueCommit={([next]) => {
          if (next !== undefined) onValueCommit?.(next)
        }}
        min={min}
        max={max}
        step={step}
        disabled={disabled}
        className="group relative flex h-6 w-full cursor-pointer touch-none items-center select-none data-disabled:cursor-not-allowed"
      >
        <Primitive.Track className="relative h-1 flex-1 rounded-pill bg-tint/15">
          <Primitive.Range className="absolute h-full rounded-pill bg-accent group-data-disabled:bg-meta" />
        </Primitive.Track>
        <Primitive.Thumb
          aria-labelledby={labelId}
          aria-describedby={props['aria-describedby']}
          aria-valuetext={formatValue(value)}
          className="focus-ring block size-4 rounded-full border-2 border-accent bg-accent-on group-data-disabled:border-meta"
        />
      </Primitive.Root>
    </div>
  )
}
