import { type ReactNode, useId } from 'react'

import { cn } from '../lib/cn'

export interface FieldProps {
  /** Visible label above the field. */
  label: ReactNode
  /** Help text below the field. */
  hint?: ReactNode
  /** Error text below the field. Marks the field invalid. */
  error?: ReactNode
}

/** Shared edge and fill of text-like controls. */
export const controlClasses = [
  'block w-full rounded-sm border border-border bg-white/2 font-body text-small text-fg-2',
  'focus-ring transition-colors motion-reduce:transition-none',
  'placeholder:text-muted placeholder:opacity-100',
  'aria-invalid:border-danger-text',
  'disabled:cursor-not-allowed disabled:text-meta',
].join(' ')

/** Links a control to its label, hint and error. */
export function useField({ hint, error }: Pick<FieldProps, 'hint' | 'error'>, idProp?: string) {
  const autoId = useId()
  const id = idProp ?? autoId
  const hintId = hint ? `${id}-hint` : undefined
  const errorId = error ? `${id}-error` : undefined
  return {
    hintId,
    errorId,
    labelId: `${id}-label`,
    controlProps: {
      id,
      'aria-describedby': [errorId, hintId].filter(Boolean).join(' ') || undefined,
      'aria-invalid': error ? true : undefined,
    },
  }
}

export function FieldFrame({
  field,
  label,
  hint,
  error,
  className,
  children,
}: FieldProps & {
  field: ReturnType<typeof useField>
  className?: string
  children: ReactNode
}) {
  return (
    <div className={cn('block font-body', className)}>
      <label
        id={field.labelId}
        htmlFor={field.controlProps.id}
        className="mb-2 block text-caption font-ui text-fg-2"
      >
        {label}
      </label>
      {children}
      {error ? (
        <p id={field.errorId} className="mt-2 mb-0 text-caption text-danger-text">
          {error}
        </p>
      ) : null}
      {hint ? (
        <p id={field.hintId} className="mt-2 mb-0 text-caption text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  )
}
