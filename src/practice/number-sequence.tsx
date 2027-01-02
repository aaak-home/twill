import type { ComponentProps, ReactNode } from 'react'

import { cn } from '../lib/cn'

export interface NumberSequenceProps extends Omit<ComponentProps<'ol'>, 'children'> {
  /**
   * The terms in order: numbers, or figures with their own accessible name, such as beads on a rod.
   * `null` is the one to find.
   */
  terms: readonly ReactNode[]
  /** Use "large" for young children. Default "standard". */
  size?: 'standard' | 'large'
  /** Accessible name. Default "Number sequence". */
  label?: string
}

/** A series of numbers with one missing. */
export function NumberSequence({
  terms,
  size = 'standard',
  label = 'Number sequence',
  className,
  ...props
}: NumberSequenceProps) {
  return (
    <ol
      {...props}
      aria-label={label}
      className={cn(
        'm-0 flex list-none flex-wrap justify-center gap-2 p-0 font-mono',
        size === 'large' ? 'text-xl' : 'text-base',
        className,
      )}
    >
      {terms.map((term, position) => (
        <li
          // A series can hold the same number twice.
          // oxlint-disable-next-line react/no-array-index-key
          key={position}
          className={cn(
            'flex items-center justify-center rounded-md border px-2 py-1',
            size === 'large' ? 'min-h-16 min-w-16' : 'min-h-12 min-w-12',
            term === null
              ? 'border-dashed border-accent-text bg-accent/12 text-fg'
              : 'border-border bg-tint/4 text-fg',
          )}
        >
          {term === null ? (
            <>
              <span aria-hidden="true">?</span>
              <span className="sr-only">missing number</span>
            </>
          ) : (
            term
          )}
        </li>
      ))}
    </ol>
  )
}
