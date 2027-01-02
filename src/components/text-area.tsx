import type { ComponentProps } from 'react'

import { cn } from '../lib/cn'
import { controlClasses, FieldFrame, type FieldProps, useField } from './field'

export interface TextAreaProps extends ComponentProps<'textarea'>, FieldProps {}

/** A multi-line text field with its label and optional help text. */
export function TextArea({ label, hint, error, id, className, ...props }: TextAreaProps) {
  const field = useField({ hint, error }, id, props)
  return (
    <FieldFrame field={field} label={label} hint={hint} error={error} className={className}>
      <textarea
        rows={4}
        {...props}
        {...field.controlProps}
        className={cn(controlClasses, 'resize-y px-3.5 py-3')}
      />
    </FieldFrame>
  )
}
