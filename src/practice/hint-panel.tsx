import type { ComponentProps, ReactNode } from 'react'

import { Button } from '../components/button'
import { Callout } from '../components/callout'

export interface HintPanelProps extends Omit<
  ComponentProps<typeof Callout>,
  'children' | 'title' | 'tone' | 'icon' | 'action'
> {
  /** From a gentle nudge to nearly the answer. */
  hints: readonly string[]
  /** How many are shown. */
  revealed: number
  onRevealedChange: (revealed: number) => void
  /** Default "Guided hints". */
  title?: ReactNode
  /** Shown before the first hint. Default "Hints go from a small nudge to a bigger one." */
  intro?: ReactNode
}

/** Hints that the student asks for one at a time. */
export function HintPanel({
  hints,
  revealed,
  onRevealedChange,
  title = 'Guided hints',
  intro = 'Hints go from a small nudge to a bigger one.',
  className,
  ...props
}: HintPanelProps) {
  const shown = hints.slice(0, revealed)
  const allShown = shown.length === hints.length
  return (
    <Callout
      {...props}
      tone="ai"
      title={title}
      className={className}
      action={
        // It stays a button after the last hint, so that the keyboard focus is not lost.
        <Button
          variant="subtle"
          disabled={allShown}
          focusableWhenDisabled
          onClick={() => onRevealedChange(shown.length + 1)}
          className={allShown ? 'border-transparent text-fg-2' : undefined}
        >
          {allShown
            ? `All ${hints.length} shown`
            : `Show hint ${shown.length + 1} of ${hints.length}`}
        </Button>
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
