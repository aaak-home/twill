import { cn } from '../lib/cn'

export interface NumberSequenceProps {
  /** The terms in order. `null` is the one to find. */
  terms: readonly (string | number | null)[]
  /** Accessible name. Default "Number sequence". */
  label?: string
  className?: string
}

/** A series of numbers with one missing. */
export function NumberSequence({
  terms,
  label = 'Number sequence',
  className,
}: NumberSequenceProps) {
  return (
    <ol
      aria-label={label}
      className={cn(
        'm-0 flex list-none flex-wrap justify-center gap-2 p-0 font-mono text-base',
        className,
      )}
    >
      {terms.map((term, position) => (
        <li
          // A series can hold the same number twice.
          // oxlint-disable-next-line react/no-array-index-key
          key={position}
          className={cn(
            'flex h-12 min-w-12 items-center justify-center rounded-md border px-2',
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
