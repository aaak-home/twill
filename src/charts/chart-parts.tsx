import type { ComponentProps, ReactNode, Ref } from 'react'

import { Button } from '../components/button'
import { EmptyState } from '../components/empty-state'
import { Skeleton } from '../components/skeleton'

/** Parts that need no Recharts, so that the charts drawn by hand do not load it. */
export interface ChartStateProps {
  /** Shows a placeholder in place of the plot while the first data loads. */
  loading?: boolean
  /** Said to screen readers while it loads. Default "Loading…". */
  loadingLabel?: string
  /** Shown in place of the plot when there is no data. Default: an EmptyState that says "No data". */
  empty?: ReactNode
}

/** What stands in for the plot, or null when there is something to draw. */
export function chartPlaceholder(
  { loading = false, loadingLabel = 'Loading…', empty }: ChartStateProps,
  isEmpty: boolean,
  height: number,
) {
  if (loading) {
    return (
      <div>
        <span className="sr-only">{loadingLabel}</span>
        <Skeleton style={{ height }} />
      </div>
    )
  }
  if (!isEmpty) return null
  return (
    <div className="grid content-center" style={{ minHeight: height }}>
      {empty ?? <EmptyState title="No data" />}
    </div>
  )
}

/** Switches between the plot and the table. Named after its chart, because a page can hold several. */
export function TableToggle({
  title,
  label,
  pressed,
  onPressedChange,
}: {
  title: string
  label: string
  pressed: boolean
  onPressedChange: (pressed: boolean) => void
}) {
  return (
    <Button
      variant="toolbar"
      aria-label={`${label}: ${title}`}
      pressed={pressed}
      onClick={() => onPressedChange(!pressed)}
    >
      {label}
    </Button>
  )
}

export interface ChartMarkProps extends Omit<ComponentProps<'button'>, 'ref' | 'onClick'> {
  ref: Ref<HTMLElement>
  'aria-label': string
  /** Without it the mark is a picture that can be focused to read it, and not a button. */
  onSelect: (() => void) | undefined
}

/** One item in a chart that is drawn by hand. */
export function ChartMark({ ref, onSelect, children, ...props }: ChartMarkProps) {
  if (onSelect) {
    return (
      <button type="button" {...props} ref={ref as Ref<HTMLButtonElement>} onClick={onSelect}>
        {children}
      </button>
    )
  }
  return (
    <span {...props} ref={ref} role="img">
      {children}
    </span>
  )
}
