import type { ComponentProps, ReactNode } from 'react'

import { StatusMark } from '../components/status'
import { cn } from '../lib/cn'

export interface FlowStation {
  id: string
  label: string
  count: number
  /** A second line, such as "median 2h 14m". */
  detail?: ReactNode
  /** Marks the station where work piles up. You decide the rule. */
  bottleneck?: boolean
}

export interface FlowBarProps extends Omit<ComponentProps<'section'>, 'children' | 'onSelect'> {
  /** Accessible name. Default "Flow". */
  label?: string
  stations: readonly FlowStation[]
  /** Id of the chosen station, or null. */
  selected?: string | null
  /** Makes the stations buttons. Gets null when the chosen one is clicked again. */
  onSelect?: (id: string | null) => void
}

/** The stations of the line in order, with how much work is at each and where it is stuck. */
export function FlowBar({
  label = 'Flow',
  stations,
  selected = null,
  onSelect,
  className,
  ...props
}: FlowBarProps) {
  return (
    <section
      {...props}
      aria-label={label}
      // It scrolls sideways. Without buttons inside, the keyboard could not reach it.
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={onSelect ? undefined : 0}
      className={cn('focus-ring overflow-x-auto rounded-md font-body', className)}
    >
      <ol aria-label={label} className="m-0 flex list-none p-1">
        {stations.map((station) => {
          const classes = cn(
            'block w-full rounded-md border border-border bg-card px-3 py-2 text-left',
            station.bottleneck && 'border-warn-text shadow-glow-warn',
            selected === station.id && 'border-accent-text bg-tint/8',
          )
          const content = (
            <>
              <span className="flex items-center justify-between gap-3 text-caption font-ui text-fg">
                <span className="truncate">{station.label}</span>
                <span className="tabular-nums">{station.count}</span>
              </span>
              <span className="mt-0.5 flex min-h-[1.4em] items-center justify-between gap-2 text-label whitespace-nowrap text-muted">
                <span>{station.detail}</span>
                {station.bottleneck ? (
                  <span className="inline-flex items-center gap-1 text-warn-text">
                    <StatusMark tone="warn" className="size-2" />
                    Bottleneck
                  </span>
                ) : null}
              </span>
            </>
          )
          return (
            <li key={station.id} className="group flex min-w-48 flex-1 items-center last:min-w-43">
              {onSelect ? (
                <button
                  type="button"
                  aria-pressed={selected === station.id}
                  onClick={() => onSelect(selected === station.id ? null : station.id)}
                  className={cn(
                    classes,
                    'focus-ring cursor-pointer transition-colors hover:bg-tint/5 motion-reduce:transition-none',
                  )}
                >
                  {content}
                </button>
              ) : (
                <div className={classes}>{content}</div>
              )}
              <svg
                viewBox="0 0 20 10"
                aria-hidden="true"
                className="w-5 shrink-0 text-muted group-last:hidden"
              >
                <path d="M3 5h13M12.5 1.5 16 5l-3.5 3.5" fill="none" stroke="currentColor" />
              </svg>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
