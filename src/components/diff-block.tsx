import type { ComponentProps } from 'react'

import { cn } from '../lib/cn'

export interface DiffBlockProps extends Omit<ComponentProps<'figure'>, 'children'> {
  /** What the diff shows, such as a file path. */
  label: string
  /** Unified diff text. Lines that start with + or - are marked. Other text is shown as it is. */
  code: string
  /** Height in pixels after which it scrolls. Default 320. */
  maxHeight?: number
}

function lineClass(line: string): string {
  if (line.startsWith('@@')) return 'text-muted'
  if (line.startsWith('+')) return 'bg-success/12 text-fg'
  if (line.startsWith('-')) return 'bg-danger/12 text-fg'
  return ''
}

/** A small preview of a diff or a plain text file. */
export function DiffBlock({ label, code, maxHeight = 320, className, ...props }: DiffBlockProps) {
  return (
    <figure
      {...props}
      className={cn('m-0 overflow-hidden rounded-md border border-border', className)}
    >
      <figcaption className="border-b border-border bg-tint/4 px-3 py-1.5 font-mono text-label text-muted">
        {label}
      </figcaption>
      <pre
        // It scrolls, so the keyboard must be able to reach it.
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        role="region"
        aria-label={label}
        style={{ maxHeight }}
        className="focus-ring-inset m-0 overflow-auto bg-bg py-2 font-mono text-label text-fg-2"
      >
        <code className="block w-max min-w-full">
          {code.split('\n').map((line, position) => (
            // Lines have no identity of their own and never reorder.
            // oxlint-disable-next-line react/no-array-index-key
            <span key={position} className={cn('block min-h-[1.4em] px-3', lineClass(line))}>
              {line}
            </span>
          ))}
        </code>
      </pre>
    </figure>
  )
}
