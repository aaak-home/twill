import { type ComponentProps, type KeyboardEvent, useId, useRef, useState } from 'react'

import { StatusMark, type Tone } from '../components/status'
import { cn } from '../lib/cn'
import { percentBetween } from '../lib/percent'
import { formatNumber } from './chart-frame'
import { ChartMark, chartPlaceholder, type ChartStateProps, TableToggle } from './chart-parts'

export interface QuadrantPoint {
  id: string
  label: string
  x: number
  y: number
}

export interface QuadrantAxis {
  label: string
  /** The axis starts at 0. Points above the maximum sit on the edge. */
  max: number
  /** Where the line between the two halves is. */
  split: number
  format?: (value: number) => string
}

export interface Quadrant {
  label: string
  /** Shape and colour of the points in it. Default "neutral". */
  tone?: Tone
}

export interface QuadrantChartProps
  extends Omit<ComponentProps<'figure'>, 'title' | 'children' | 'onSelect'>, ChartStateProps {
  /** What the chart shows. Also its accessible name. */
  title: string
  description?: string
  points: readonly QuadrantPoint[]
  x: QuadrantAxis
  y: QuadrantAxis
  quadrants: { topLeft: Quadrant; topRight: Quadrant; bottomLeft: Quadrant; bottomRight: Quadrant }
  /** Height of the plot in pixels. Default 240. */
  height?: number
  /** Opens a point, for example the question it stands for. */
  onSelect?: (id: string) => void
  /** Text of the button that shows the table. Default "Table". */
  tableLabel?: string
}

const corners = {
  topLeft: 'top-1.5 left-2',
  topRight: 'top-1.5 right-2',
  bottomLeft: 'bottom-1.5 left-2',
  bottomRight: 'right-2 bottom-1.5',
}
const cornerNames = ['topLeft', 'topRight', 'bottomLeft', 'bottomRight'] as const

const share = (value: number, axis: QuadrantAxis) => percentBetween(value, 0, axis.max)

/** Points on two scales, split into four named groups. */
export function QuadrantChart({
  title,
  description,
  points,
  x,
  y,
  quadrants,
  height = 240,
  onSelect,
  tableLabel = 'Table',
  loading,
  loadingLabel,
  empty,
  className,
  ...props
}: QuadrantChartProps) {
  const titleId = useId()
  const marks = useRef<(HTMLElement | null)[]>([])
  const [showTable, setShowTable] = useState(false)
  const [focusIndex, setFocusIndex] = useState(0)
  const [shown, setShown] = useState<string | null>(null)

  const placeholder = chartPlaceholder(
    { loading, loadingLabel, empty },
    points.length === 0,
    height,
  )
  const formatX = x.format ?? formatNumber
  const formatY = y.format ?? formatNumber
  // From left to right, so that the arrow keys follow the picture.
  const sorted = [...points]
    // toSorted needs newer browsers than the build's ES2022 target, and this sorts a copy.
    // oxlint-disable-next-line unicorn/no-array-sort
    .sort((a, b) => a.x - b.x || a.y - b.y)
    .map((point) =>
      Object.assign({}, point, {
        quadrant:
          quadrants[
            `${point.y >= y.split ? 'top' : 'bottom'}${point.x >= x.split ? 'Right' : 'Left'}`
          ],
        text: `${formatX(point.x)}, ${formatY(point.y)}`,
      }),
    )
  const active = sorted.find((point) => point.id === shown)
  const tabStop = Math.min(focusIndex, sorted.length - 1)

  function handleKeyDown(event: KeyboardEvent, position: number) {
    const target = {
      ArrowRight: position + 1,
      ArrowDown: position + 1,
      ArrowLeft: position - 1,
      ArrowUp: position - 1,
      Home: 0,
      End: sorted.length - 1,
    }[event.key]
    if (target === undefined || target < 0 || target >= sorted.length) return
    event.preventDefault()
    marks.current[target]?.focus()
  }

  return (
    <figure
      {...props}
      aria-busy={loading || undefined}
      aria-labelledby={titleId}
      className={cn('m-0 font-body text-fg-2', className)}
    >
      <div className="mb-4 flex items-start justify-between gap-4">
        <figcaption>
          <span id={titleId} className="block text-small font-strong text-fg">
            {title}
          </span>
          {description ? (
            <span className="block text-caption text-muted">{description}</span>
          ) : null}
        </figcaption>
        {placeholder ? null : (
          <TableToggle
            title={title}
            label={tableLabel}
            pressed={showTable}
            onPressedChange={setShowTable}
          />
        )}
      </div>
      {placeholder ??
        (showTable ? (
          <section
            className="focus-ring overflow-auto rounded-sm"
            style={{ maxHeight: height }}
            aria-labelledby={titleId}
            // The table scrolls, so the keyboard must be able to reach it.
            // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
            tabIndex={0}
          >
            <table className="w-full border-collapse text-caption tabular-nums">
              <thead>
                <tr className="border-b border-border text-left text-muted">
                  <th scope="col" className="py-1.5 pr-4 font-ui">
                    Item
                  </th>
                  <th scope="col" className="py-1.5 pr-4 font-ui">
                    Group
                  </th>
                  <th scope="col" className="py-1.5 pl-4 text-right font-ui">
                    {x.label}
                  </th>
                  <th scope="col" className="py-1.5 pl-4 text-right font-ui">
                    {y.label}
                  </th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((point) => (
                  <tr key={point.id} className="border-b border-border-soft">
                    <th scope="row" className="py-1.5 pr-4 text-left font-normal text-fg-2">
                      {point.label}
                    </th>
                    <td className="py-1.5 pr-4">{point.quadrant.label}</td>
                    <td className="py-1.5 pl-4 text-right text-fg">{formatX(point.x)}</td>
                    <td className="py-1.5 pl-4 text-right text-fg">{formatY(point.y)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        ) : (
          <>
            <div className="mb-2.5 text-label text-muted">{y.label}</div>
            <div className="grid grid-cols-[auto_1fr] gap-x-2 text-label text-chart-axis tabular-nums">
              <div aria-hidden="true" className="relative text-right" style={{ height }}>
                {/* Gives the column its width. */}
                <span className="invisible">{formatY(y.max)}</span>
                {[0, y.split, y.max].map((tick) => (
                  <span
                    key={tick}
                    className="absolute right-0 translate-y-1/2 leading-none"
                    style={{ bottom: `${share(tick, y)}%` }}
                  >
                    {formatY(tick)}
                  </span>
                ))}
              </div>
              <div className="relative rounded-sm border border-border" style={{ height }}>
                <span
                  aria-hidden="true"
                  className="absolute inset-y-0 border-l border-dashed border-muted/60"
                  style={{ left: `${share(x.split, x)}%` }}
                />
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 border-t border-dashed border-muted/60"
                  style={{ bottom: `${share(y.split, y)}%` }}
                />
                {cornerNames.map((corner) => (
                  <span
                    key={corner}
                    aria-hidden="true"
                    className={cn('absolute flex items-center gap-1 text-muted', corners[corner])}
                  >
                    <StatusMark tone={quadrants[corner].tone ?? 'neutral'} className="size-2" />
                    {quadrants[corner].label}
                  </span>
                ))}
                <ul className="m-0 list-none p-0">
                  {sorted.map((point, position) => (
                    <li
                      key={point.id}
                      className="absolute -translate-x-1/2 translate-y-1/2 hover:z-1"
                      style={{ left: `${share(point.x, x)}%`, bottom: `${share(point.y, y)}%` }}
                    >
                      <ChartMark
                        ref={(node) => {
                          marks.current[position] = node
                        }}
                        // One tab stop for the whole plot; arrow keys move inside it.
                        tabIndex={position === tabStop ? 0 : -1}
                        aria-label={`${point.label}, ${point.quadrant.label}, ${point.text}`}
                        onSelect={onSelect && (() => onSelect(point.id))}
                        onKeyDown={(event) => handleKeyDown(event, position)}
                        onFocus={() => {
                          setFocusIndex(position)
                          setShown(point.id)
                        }}
                        onBlur={() => setShown(null)}
                        onMouseEnter={() => setShown(point.id)}
                        onMouseLeave={() => setShown(null)}
                        className={cn(
                          'focus-ring flex size-5 items-center justify-center rounded-full border-0 bg-transparent p-0 hover:bg-tint/10',
                          onSelect ? 'cursor-pointer' : 'cursor-default',
                        )}
                      >
                        <StatusMark tone={point.quadrant.tone ?? 'neutral'} className="size-3" />
                      </ChartMark>
                    </li>
                  ))}
                </ul>
              </div>
              <div aria-hidden="true" className="relative col-start-2 mt-1.5 h-4">
                {[0, x.split, x.max].map((tick) => (
                  <span
                    key={tick}
                    className="absolute -translate-x-1/2 whitespace-nowrap first:translate-x-0 last:-translate-x-full"
                    style={{ left: `${share(tick, x)}%` }}
                  >
                    {formatX(tick)}
                  </span>
                ))}
              </div>
            </div>
            <div className="mt-1 flex flex-wrap justify-between gap-x-4 text-label">
              {/* The marks already carry this text for assistive tech. */}
              <span aria-hidden="true" className="min-h-[1.4em] text-fg">
                {active ? `${active.label}, ${active.text}` : null}
              </span>
              <span className="ml-auto text-muted">{x.label}</span>
            </div>
          </>
        ))}
    </figure>
  )
}
