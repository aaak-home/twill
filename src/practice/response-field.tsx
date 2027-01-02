import type { ComponentProps, ReactNode } from 'react'

import { Button } from '../components/button'
import { Status } from '../components/status'
import { TextField } from '../components/text-field'
import { cn } from '../lib/cn'

export interface ResponseFieldProps extends Omit<ComponentProps<'form'>, 'children' | 'onSubmit'> {
  /** Visible label, such as "Fraction or decimal". */
  label: ReactNode
  value: string
  /** Also clear `result` here, because it belongs to the old answer. */
  onValueChange: (value: string) => void
  /** Shows a button that sends the answer. Enter does the same. */
  onCheck?: () => void
  /** While the server grades the answer. */
  checking?: boolean
  result?: 'correct' | 'incorrect' | null
  /** Replaces the text of the result, such as "Correct, 1/4 equals 0.25". */
  feedback?: ReactNode
  hint?: ReactNode
  placeholder?: string
  maxLength?: number
}

/** An answer the student writes, such as a fraction. Your app decides whether it is right. */
export function ResponseField({
  label,
  value,
  onValueChange,
  onCheck,
  checking = false,
  result = null,
  feedback,
  hint,
  placeholder,
  maxLength,
  className,
  ...props
}: ResponseFieldProps) {
  const canCheck = value.trim() !== '' && !checking
  return (
    <form
      {...props}
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        if (canCheck) onCheck?.()
      }}
      className={cn('max-w-md font-body', className)}
    >
      <TextField
        label={label}
        hint={hint}
        value={value}
        onChange={(event) => onValueChange(event.target.value)}
        placeholder={placeholder}
        maxLength={maxLength}
        autoComplete="off"
        spellCheck={false}
        className="[&_input]:font-mono"
      />
      <div className="mt-3 flex min-h-9 items-center gap-3">
        {onCheck ? (
          <Button type="submit" variant="primary" busy={checking} disabled={value.trim() === ''}>
            {checking ? 'Checking…' : 'Check answer'}
          </Button>
        ) : null}
        <div role="status">
          {result ? (
            <Status
              tone={result === 'correct' ? 'success' : 'danger'}
              className="whitespace-normal"
            >
              <span>{feedback ?? (result === 'correct' ? 'Correct' : 'Not correct yet')}</span>
            </Status>
          ) : null}
        </div>
      </div>
    </form>
  )
}
