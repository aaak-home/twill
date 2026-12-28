import { Checkbox as Primitive } from 'radix-ui'
import { type ComponentProps, type ReactNode, useId } from 'react'

import { cn } from '../lib/cn'
import { Glyph } from '../lib/glyph'

export interface CheckboxProps extends Omit<ComponentProps<typeof Primitive.Root>, 'children'> {
  /** Visible label beside the box. */
  label: ReactNode
}

/** Turns one option on or off, or picks several from a list. */
export function Checkbox({ label, id, className, ...props }: CheckboxProps) {
  const autoId = useId()
  const controlId = id ?? autoId
  return (
    <div className={cn('flex items-start gap-2 font-body text-small text-fg-2', className)}>
      <Primitive.Root
        {...props}
        id={controlId}
        className={cn(
          'group focus-ring mt-1 inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-[4px]',
          'border border-muted bg-white/2 text-accent-on transition-colors motion-reduce:transition-none',
          'data-[state=checked]:border-accent data-[state=checked]:bg-accent',
          'data-[state=indeterminate]:border-accent data-[state=indeterminate]:bg-accent',
          'disabled:cursor-not-allowed disabled:border-border disabled:bg-white/5 disabled:text-meta',
        )}
      >
        <Primitive.Indicator className="inline-flex">
          <Glyph name="check" className="size-3.5 group-data-[state=indeterminate]:hidden" />
          <Glyph name="minus" className="hidden size-3.5 group-data-[state=indeterminate]:block" />
        </Primitive.Indicator>
      </Primitive.Root>
      <label htmlFor={controlId} className={props.disabled ? 'text-meta' : 'cursor-pointer'}>
        {label}
      </label>
    </div>
  )
}
