import type { ComponentProps } from 'react'

import { cn } from '../lib/cn'
import { controlClasses, FieldFrame, type FieldProps, useField } from './field'

export interface TextFieldProps extends ComponentProps<'input'>, FieldProps {}

/** A single-line text field with its label and optional help text. */
export function TextField({ label, hint, error, id, className, ...props }: TextFieldProps) {
  const field = useField({ hint, error }, id, props)
  return (
    <FieldFrame field={field} label={label} hint={hint} error={error} className={className}>
      <input
        type="text"
        {...props}
        {...field.controlProps}
        className={cn(controlClasses, 'min-h-9 px-3.5 py-1')}
      />
    </FieldFrame>
  )
}
