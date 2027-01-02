import type { ComponentProps, ReactNode } from 'react'

import { cn } from '../lib/cn'
import { Skeleton } from './skeleton'

export interface ListItem {
  id: string
  title: string
  /** One line under the title. */
  description?: ReactNode
  /** Small text above the title, such as a ticket number. */
  reference?: ReactNode
  /** Opposite the reference, such as a Badge or a date. */
  meta?: ReactNode
}

export interface ItemListProps extends Omit<ComponentProps<'ul'>, 'children' | 'onSelect'> {
  /** Accessible name of the list. */
  label: string
  items: readonly ListItem[]
  /** Id of the item that is open. */
  selected?: string | null
  onSelect: (id: string) => void
  /** Shown when there are no items, such as an EmptyState. */
  empty?: ReactNode
  /** Shows placeholder items while the first data loads. */
  loading?: boolean
  /** Said to screen readers while it loads. Default "Loading…". */
  loadingLabel?: string
}

const placeholderItems = [0, 1, 2]

/** Items to go through one by one, as in an inbox. Pairs with SplitView. */
export function ItemList({
  label,
  items,
  selected,
  onSelect,
  empty,
  loading = false,
  loadingLabel = 'Loading…',
  className,
  ...props
}: ItemListProps) {
  if (loading) {
    return (
      <ul
        {...props}
        aria-label={label}
        aria-busy="true"
        className={cn('m-0 list-none p-0 font-body', className)}
      >
        {placeholderItems.map((item) => (
          <li key={item} className="border-b border-border-soft px-4 py-3 last:border-0">
            {item === 0 ? <span className="sr-only">{loadingLabel}</span> : null}
            <Skeleton className="w-3/5" />
            <Skeleton className="mt-1.5 h-3 w-4/5" />
          </li>
        ))}
      </ul>
    )
  }
  if (items.length === 0) return empty
  return (
    <ul {...props} aria-label={label} className={cn('m-0 list-none p-0 font-body', className)}>
      {items.map((item) => (
        <li key={item.id} className="border-b border-border-soft last:border-0">
          <button
            type="button"
            aria-current={item.id === selected ? 'true' : undefined}
            onClick={() => onSelect(item.id)}
            className={cn(
              'focus-ring-inset block w-full cursor-pointer border-0 bg-transparent px-4 py-3 text-left',
              'transition-colors hover:bg-tint/3 aria-[current=true]:bg-tint/8 motion-reduce:transition-none',
            )}
          >
            {item.reference || item.meta ? (
              <span className="mb-1 flex items-center justify-between gap-2 text-label text-muted">
                <span className="truncate">{item.reference}</span>
                {item.meta}
              </span>
            ) : null}
            <span className="block truncate text-caption font-ui text-fg">{item.title}</span>
            {item.description ? (
              <span className="mt-0.5 block truncate text-label text-muted">
                {item.description}
              </span>
            ) : null}
          </button>
        </li>
      ))}
    </ul>
  )
}
