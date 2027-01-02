import type { ComponentProps, ReactNode } from 'react'

import { cn } from '../lib/cn'

export interface SplitViewProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** Accessible name of the list side. */
  listLabel: string
  /** Usually an ItemList. */
  list: ReactNode
  /** Accessible name of the detail side. */
  detailLabel: string
  detail: ReactNode
}

const pane = 'focus-ring-inset min-w-0 overflow-y-auto'

/**
 * A list beside the item chosen in it. Each side scrolls by itself, so give the view a height. The
 * sides stack when the view, not the screen, is narrower than 768px.
 */
export function SplitView({
  listLabel,
  list,
  detailLabel,
  detail,
  className,
  ...props
}: SplitViewProps) {
  return (
    <div
      {...props}
      className={cn(
        '@container overflow-hidden rounded-md border border-border font-body',
        className,
      )}
    >
      <div className="grid h-full grid-rows-[minmax(0,2fr)_minmax(0,3fr)] @3xl:grid-cols-[minmax(240px,2fr)_3fr] @3xl:grid-rows-[minmax(0,1fr)]">
        <section
          aria-label={listLabel}
          // Both sides scroll, so the keyboard must be able to reach them.
          // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
          tabIndex={0}
          className={cn(pane, 'border-border bg-card max-@3xl:border-b @3xl:border-r')}
        >
          {list}
        </section>
        <section
          aria-label={detailLabel}
          // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
          tabIndex={0}
          className={pane}
        >
          {detail}
        </section>
      </div>
    </div>
  )
}
