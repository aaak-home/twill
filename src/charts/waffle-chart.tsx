import { type ComponentProps, type KeyboardEvent, useId, useRef, useState } from 'react'

import { cn } from '../lib/cn'
import { ChartMark, chartPlaceholder, type ChartStateProps } from './chart-parts'

export interface WaffleItem {
  id: string
  label: string
  /** Shown with the label on hover and focus, such as "L4, 68 points". */
  detail?: string
  /** Counts toward the share. Filled when true, an outline when false. */
  included: boolean
}

export interface WaffleChartProps
  extends Omit<ComponentProps<'figure'>, 'title' | 'children' | 'onSelect'>, ChartStateProps {
  /** What the chart shows. Also its accessible name. */
  title: string
  description?: string
  items: readonly WaffleItem[]
  /** Name of the filled squares, such as "Level 3 or above". */
  includedLabel: string
  /** Name of the outlined squares, such as "Below level 3". */
  excludedLabel: string
  /** Squares per row. Default 10. */
  columns?: number
  /** Opens an item, for example its repository page. */
  onSelect?: (id: string) => void
}

/** One square per item, to show a share of a whole without hiding the items. */
export function WaffleChart({
  title,
  description,
  items,
  includedLabel,
  excludedLabel,
  columns = 10,
  onSelect,
  loading,
  loadingLabel,
  empty,
  className,
  ...props
}: WaffleChartProps) {
  const titleId = useId()
  const cells = useRef<(HTMLElement | null)[]>([])
  const [focusIndex, setFocusIndex] = useState(0)
  const [shown, setShown] = useState<string | null>(null)
  const placeholder = chartPlaceholder({ loading, loadingLabel, empty }, items.length === 0, 160)
  const included = items.filter((item) => item.included).length
  const active = items.find((item) => item.id === shown)
  // The list can get shorter while an item near its end has focus.
  const tabStop = Math.min(focusIndex, items.length - 1)

  function handleKeyDown(event: KeyboardEvent, position: number) {
    const target = {
      ArrowRight: position + 1,
      ArrowLeft: position - 1,
      ArrowDown: position + columns,
      ArrowUp: position - columns,
      Home: 0,
      End: items.length - 1,
    }[event.key]
    if (target === undefined || target < 0 || target >= items.length) return
    event.preventDefault()
    cells.current[target]?.focus()
  }

  return (
    <figure
      {...props}
      aria-busy={loading || undefined}
      aria-labelledby={titleId}
      className={cn('m-0 font-body text-fg-2', className)}
    >
      <figcaption className="mb-4 flex items-start justify-between gap-4">
        <span>
          <span id={titleId} className="block text-small font-strong text-fg">
            {title}
          </span>
          {description ? (
            <span className="block text-caption text-muted">{description}</span>
          ) : null}
        </span>
        <span className="text-small font-strong whitespace-nowrap text-fg">
          {placeholder ? null : `${included} / ${items.length}`}
        </span>
      </figcaption>
      {placeholder ?? (
        <>
          <ul
            className="m-0 grid list-none gap-1.5 p-0"
            style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
          >
            {items.map((item, position) => (
              <li key={item.id}>
                <ChartMark
                  ref={(node) => {
                    cells.current[position] = node
                  }}
                  // One tab stop for the whole grid; arrow keys move inside it.
                  tabIndex={position === tabStop ? 0 : -1}
                  aria-label={[
                    item.label,
                    item.detail,
                    item.included ? includedLabel : excludedLabel,
                  ]
                    .filter(Boolean)
                    .join(', ')}
                  onSelect={onSelect && (() => onSelect(item.id))}
                  onKeyDown={(event) => handleKeyDown(event, position)}
                  onFocus={() => {
                    setFocusIndex(position)
                    setShown(item.id)
                  }}
                  onBlur={() => setShown(null)}
                  onMouseEnter={() => setShown(item.id)}
                  onMouseLeave={() => setShown(null)}
                  className={cn(
                    'focus-ring block aspect-square w-full rounded-xs border p-0',
                    onSelect ? 'cursor-pointer' : 'cursor-default',
                    item.included
                      ? 'border-chart-1 bg-chart-1 hover:border-fg'
                      : 'border-muted bg-transparent hover:border-fg',
                  )}
                />
              </li>
            ))}
          </ul>
          <div className="mt-3 flex flex-wrap justify-between gap-x-4 gap-y-1 text-label">
            <ul className="m-0 flex list-none flex-wrap gap-x-4 gap-y-1 p-0">
              <li className="flex items-center gap-1.5">
                <span aria-hidden="true" className="size-2.5 rounded-micro bg-chart-1" />
                {includedLabel}
              </li>
              <li className="flex items-center gap-1.5">
                <span aria-hidden="true" className="size-2.5 rounded-micro border border-muted" />
                {excludedLabel}
              </li>
            </ul>
            {/* The marks already carry this text for assistive tech. */}
            <span aria-hidden="true" className="min-h-[1.4em] text-fg">
              {active ? [active.label, active.detail].filter(Boolean).join(', ') : null}
            </span>
          </div>
        </>
      )}
    </figure>
  )
}
