import type { ReactNode } from 'react'

import { Button } from '../components/button'
import { Callout } from '../components/callout'

export interface HintPanelProps {
  /** From a gentle nudge to nearly the answer. */
  hints: readonly string[]
  /** How many are shown. */
  revealed: number
  onRevealedChange: (revealed: number) => void
  /** Default "Guided hints". */
  title?: ReactNode
  /** Shown before the first hint. Default "Hints go from a small nudge to a bigger one." */
  intro?: ReactNode
  className?: string
}

/** Hints that the student asks for one at a time. */
export function HintPanel({
  hints,
  revealed,
  onRevealedChange,
  title = 'Guided hints',
  intro = 'Hints go from a small nudge to a bigger one.',
  className,
}: HintPanelProps) {
  const shown = hints.slice(0, revealed)
  return (
    <Callout
      tone="ai"
      title={title}
      className={className}
      action={
        shown.length < hints.length ? (
          <Button variant="subtle" onClick={() => onRevealedChange(shown.length + 1)}>
            Show hint {shown.length + 1} of {hints.length}
          </Button>
        ) : (
          <span className="text-label text-fg-2">All {hints.length} shown</span>
        )
      }
    >
      <div aria-live="polite">
        {shown.length === 0 ? (
          <p className="m-0 text-caption text-fg-2">{intro}</p>
        ) : (
          <ol className="m-0 grid list-none gap-2 p-0">
            {shown.map((hint) => (
              <li key={hint} className="border-t border-border pt-2 first:border-0 first:pt-0">
                {hint}
              </li>
            ))}
          </ol>
        )}
      </div>
    </Callout>
  )
}
