import type { ComponentProps } from 'react'

import { cn } from '../lib/cn'
import { Glyph } from '../lib/glyph'

export interface SearchInputProps extends ComponentProps<'input'> {
  /** Accessible name. Required: the field has no visible label. */
  label: string
}

/** A borderless search field. Place it at the top of a list, menu or panel that gives it an edge. */
export function SearchInput({ label, className, ...props }: SearchInputProps) {
  return (
    <div className={cn('relative block font-body', className)}>
      <span className="pointer-events-none absolute inset-y-0 left-2 flex items-center text-muted">
        <Glyph name="search" />
      </span>
      <input
        type="search"
        {...props}
        aria-label={label}
        className="focus-ring min-h-8 w-full rounded-sm border-0 bg-transparent px-8 py-px text-base text-fg placeholder:text-muted placeholder:opacity-100 disabled:cursor-not-allowed disabled:text-meta"
      />
    </div>
  )
}
