import type { ComponentProps } from 'react'

import { cn } from '../lib/cn'
import { controlClasses, FieldFrame, type FieldProps, useField } from './field'

export interface FileFieldProps
  extends Omit<ComponentProps<'input'>, 'type' | 'value' | 'defaultValue'>, FieldProps {}

/** Picks a file, or takes one that is dropped on it. */
export function FileField({ label, hint, error, id, className, ...props }: FileFieldProps) {
  const field = useField({ hint, error }, id, props)
  return (
    <FieldFrame field={field} label={label} hint={hint} error={error} className={className}>
      <input
        {...props}
        {...field.controlProps}
        type="file"
        className={cn(
          controlClasses,
          'min-h-9 py-1 pr-3.5 pl-1 not-disabled:cursor-pointer',
          'file:mr-3 file:min-h-6.5 file:rounded-micro file:border-0 file:bg-tint/5 file:px-2.5 file:font-body file:text-label file:font-ui file:text-fg',
          'not-disabled:file:cursor-pointer not-disabled:hover:file:bg-tint/8 disabled:file:text-meta',
        )}
      />
    </FieldFrame>
  )
}
