import { ToggleGroup as Primitive } from 'radix-ui'
import type { ComponentProps, ReactNode } from 'react'

import { cn } from '../lib/cn'

export interface SegmentedOption<Value extends string = string> {
  value: Value
  label: ReactNode
}

export interface SegmentedControlProps<Value extends string = string> extends Omit<
  ComponentProps<'div'>,
  'defaultValue' | 'dir' | 'children'
> {
  /** Accessible name of the group, such as "View". */
  label: string
  options: readonly SegmentedOption<Value>[]
  value: Value
  onValueChange: (value: Value) => void
}

/** Switches between two to four ways to see the same data, such as floor and table. */
export function SegmentedControl<Value extends string = string>({
  label,
  options,
  value,
  onValueChange,
  className,
  ...props
}: SegmentedControlProps<Value>) {
  return (
    <Primitive.Root
      {...props}
      type="single"
      aria-label={label}
      value={value}
      // Radix sends an empty string when the chosen option is clicked again. One stays chosen.
      onValueChange={(next) => {
        if (next) onValueChange(next as Value)
      }}
      className={cn(
        'inline-flex gap-0.5 rounded-md border border-border bg-tint/4 p-0.5 font-body',
        className,
      )}
    >
      {options.map((option) => (
        <Primitive.Item
          key={option.value}
          value={option.value}
          className={cn(
            'focus-ring min-h-6 cursor-pointer rounded-sm border border-transparent px-2.5 text-label font-ui text-muted',
            'transition-colors hover:text-fg motion-reduce:transition-none',
            'data-[state=on]:border-border data-[state=on]:bg-surface data-[state=on]:text-fg',
          )}
        >
          {option.label}
        </Primitive.Item>
      ))}
    </Primitive.Root>
  )
}
