import { Switch as Primitive } from 'radix-ui'
import { type ComponentProps, type ReactNode, useId } from 'react'

import { cn } from '../lib/cn'
import { useFormReset } from '../lib/use-form-reset'

export interface SwitchProps extends Omit<ComponentProps<typeof Primitive.Root>, 'children'> {
  /** Visible label beside the switch. */
  label: ReactNode
}

/** Turns a setting on or off at once, without a save step. */
export function Switch({ label, id, className, onCheckedChange, ...props }: SwitchProps) {
  const autoId = useId()
  const controlId = id ?? autoId
  const reset = useFormReset(controlId, props.form)
  return (
    <div className={cn('flex items-center gap-2.5 font-body text-small text-fg-2', className)}>
      <Primitive.Root
        {...props}
        key={reset.key}
        id={controlId}
        onCheckedChange={(checked) => {
          if (reset.isCurrent()) onCheckedChange?.(checked)
        }}
        className={cn(
          'group focus-ring inline-flex h-5 w-8 shrink-0 cursor-pointer items-center rounded-pill px-0.5',
          'border border-muted bg-tint/5 transition-colors motion-reduce:transition-none',
          'data-[state=checked]:border-accent data-[state=checked]:bg-accent',
          'disabled:cursor-not-allowed disabled:border-border disabled:bg-tint/5',
        )}
      >
        <Primitive.Thumb className="block size-3.5 rounded-full bg-fg transition-transform data-[state=checked]:translate-x-3 data-[state=checked]:bg-accent-on group-disabled:bg-meta motion-reduce:transition-none" />
      </Primitive.Root>
      <label htmlFor={controlId} className={props.disabled ? 'text-meta' : 'cursor-pointer'}>
        {label}
      </label>
    </div>
  )
}
