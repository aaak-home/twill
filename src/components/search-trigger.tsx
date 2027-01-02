import type { ComponentProps } from 'react'

import { cn } from '../lib/cn'
import { Glyph } from '../lib/glyph'

export interface SearchTriggerProps extends ComponentProps<'button'> {
  /** Shortcut to display, such as "/" or "Ctrl K". The consumer binds the key. */
  shortcut?: string
}

/** A button that looks like an input and opens search or a command palette. */
export function SearchTrigger({
  shortcut,
  className,
  children = 'Search',
  ...props
}: SearchTriggerProps) {
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      {...props}
      className={cn(
        'inline-flex min-h-7 cursor-pointer items-center gap-1.5 rounded-trigger px-1.5 py-px',
        'border border-border bg-card font-body text-caption font-ui text-muted',
        'focus-ring transition-colors not-disabled:hover:bg-tint/5 not-disabled:hover:text-fg-2 motion-reduce:transition-none',
        'disabled:cursor-not-allowed disabled:text-meta',
        className,
      )}
    >
      <Glyph name="search" />
      <span>{children}</span>
      {shortcut ? (
        <kbd className="ml-3 font-mono text-label font-normal tracking-normal">{shortcut}</kbd>
      ) : null}
    </button>
  )
}
