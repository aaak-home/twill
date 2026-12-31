import { Checkbox as Primitive } from 'radix-ui'
import { type ComponentProps, type ReactNode, useId } from 'react'

import { cn } from '../lib/cn'
import { Glyph } from '../lib/glyph'
import { useFormReset } from '../lib/use-form-reset'

export interface CheckboxProps extends Omit<ComponentProps<typeof Primitive.Root>, 'children'> {
  /** Visible label beside the box. */
  label: ReactNode
}

/** The box without its label. */
function Box({
  id,
  onCheckedChange,
  ...props
}: Omit<CheckboxProps, 'label' | 'id' | 'className'> & { id: string }) {
  const reset = useFormReset(id, props.form)
  return (
    <Primitive.Root
      {...props}
      key={reset.key}
      id={id}
      onCheckedChange={(checked) => {
        if (reset.isCurrent()) onCheckedChange?.(checked)
      }}
      className={cn(
        'group focus-ring mt-1 inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-[4px]',
        'border border-muted bg-card text-accent-on transition-colors motion-reduce:transition-none',
        'data-[state=checked]:border-accent data-[state=checked]:bg-accent',
        'data-[state=indeterminate]:border-accent data-[state=indeterminate]:bg-accent',
        'disabled:cursor-not-allowed disabled:border-border disabled:bg-tint/5 disabled:text-meta',
      )}
    >
      <Primitive.Indicator className="inline-flex">
        <Glyph name="check" className="size-3.5 group-data-[state=indeterminate]:hidden" />
        <Glyph name="minus" className="hidden size-3.5 group-data-[state=indeterminate]:block" />
      </Primitive.Indicator>
    </Primitive.Root>
  )
}

/** Turns one option on or off, or picks several from a list. */
export function Checkbox({ label, id, className, ...props }: CheckboxProps) {
  const autoId = useId()
  const controlId = id ?? autoId
  return (
    <div className={cn('flex items-start gap-2 font-body text-small text-fg-2', className)}>
      <Box {...props} id={controlId} />
      <label htmlFor={controlId} className={props.disabled ? 'text-meta' : 'cursor-pointer'}>
        {label}
      </label>
    </div>
  )
}

export interface CheckboxCardProps extends CheckboxProps {
  /** More about the option, below the label. */
  description?: ReactNode
}

/** A checkbox for options that need a line of explanation. The whole card can be clicked. */
export function CheckboxCard({ label, description, id, className, ...props }: CheckboxCardProps) {
  const autoId = useId()
  const controlId = id ?? autoId
  return (
    <label
      htmlFor={controlId}
      className={cn(
        'flex items-start gap-2.5 rounded-md border border-border bg-card px-4 py-3 font-body text-small shadow-edge',
        'transition-colors motion-reduce:transition-none',
        'has-data-[state=checked]:border-accent-text has-data-[state=checked]:bg-accent/12',
        props.disabled
          ? 'text-meta'
          : 'cursor-pointer text-fg not-has-data-[state=checked]:hover:bg-tint/5',
        className,
      )}
    >
      <Box
        {...props}
        id={controlId}
        aria-labelledby={`${controlId}-label`}
        aria-describedby={description ? `${controlId}-description` : undefined}
      />
      <span className="min-w-0">
        <span id={`${controlId}-label`} className="block">
          {label}
        </span>
        {description ? (
          <span
            id={`${controlId}-description`}
            className={cn('block text-label', props.disabled ? 'text-meta' : 'text-muted')}
          >
            {description}
          </span>
        ) : null}
      </span>
    </label>
  )
}
