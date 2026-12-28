import { type ReactNode, useId, useState } from 'react'
import { ResponsiveContainer, type TooltipContentProps } from 'recharts'

import { Button } from '../components/button'
import { cn } from '../lib/cn'

export type ChartDatum = Record<string, string | number | null>

export interface ChartSeries {
  /** Field of each datum that holds the value. */
  key: string
  label: string
  /**
   * Chart colour, 1 to 6. Default: the position in `series`. Set it when a filter can remove
   * series, so that the rest keep their colours.
   */
  color?: 1 | 2 | 3 | 4 | 5 | 6
}

export interface ChartProps {
  /** What the chart shows. Also its accessible name. */
  title: string
  description?: ReactNode
  data: readonly ChartDatum[]
  /** Field of each datum that names its position on the x axis. */
  index: string
  /** Up to six. Group any others into one "Other" series. */
  series: readonly ChartSeries[]
  /** Height of the plot in pixels. Default 240. */
  height?: number
  formatValue?: (value: number) => string
  className?: string
}

const defaultFormat = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 })
export const formatNumber = (value: number) => defaultFormat.format(value)

/** A series that marks a level to compare with. It is grey and dashed. */
export interface FrameSeries extends ChartSeries {
  reference?: boolean
}

/** Colours are never cycled: a seventh series is grey, which shows it needs grouping. */
export function seriesColor(series: FrameSeries, position: number): string {
  if (series.reference) return 'var(--color-muted)'
  const slot = series.color ?? position + 1
  return slot <= 6 ? `var(--color-chart-${slot})` : 'var(--color-muted)'
}

export const axisProps = {
  axisLine: false,
  tickLine: false,
  tickMargin: 8,
  tick: { fill: 'var(--color-chart-axis)', fontSize: 12 },
} as const

export const gridProps = { vertical: false, stroke: 'var(--color-border)' } as const

export const plotMargin = { top: 8, right: 8, bottom: 0, left: 0 } as const

interface ChartFrameProps extends Omit<ChartProps, 'series'> {
  series: readonly FrameSeries[]
  /** Shape of the legend key, matching the marks. */
  mark: 'line' | 'bar'
  children: ReactNode
}

/** Title, legend, plot and the table that carries the same numbers. */
export function ChartFrame({
  title,
  description,
  data,
  index,
  series,
  height = 240,
  formatValue = formatNumber,
  mark,
  className,
  children,
}: ChartFrameProps) {
  const [showTable, setShowTable] = useState(false)
  const titleId = useId()
  return (
    <figure aria-labelledby={titleId} className={cn('m-0 font-body text-fg-2', className)}>
      <div className="mb-4 flex items-start justify-between gap-4">
        <figcaption>
          <span id={titleId} className="block text-small font-strong text-fg">
            {title}
          </span>
          {description ? (
            <span className="block text-caption text-muted">{description}</span>
          ) : null}
        </figcaption>
        <Button variant="toolbar" pressed={showTable} onClick={() => setShowTable(!showTable)}>
          Table
        </Button>
      </div>
      {series.length > 1 && !showTable ? (
        <ul className="m-0 mb-3 flex list-none flex-wrap gap-x-4 gap-y-1 p-0 text-label text-fg-2">
          {series.map((item, position) => (
            <li key={item.key} className="flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className={
                  item.reference
                    ? 'w-3 border-t border-dashed'
                    : mark === 'line'
                      ? 'h-0.5 w-3 rounded-pill bg-current'
                      : 'size-2 rounded-micro bg-current'
                }
                style={{ color: seriesColor(item, position) }}
              />
              {item.label}
            </li>
          ))}
        </ul>
      ) : null}
      {showTable ? (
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
              <tr className="border-b border-border text-muted">
                <th scope="col" className="py-1.5 pr-4 text-left font-ui">
                  <span className="sr-only">Position</span>
                </th>
                {series.map((item) => (
                  <th key={item.key} scope="col" className="py-1.5 pl-4 text-right font-ui">
                    {item.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.map((datum) => (
                <tr key={String(datum[index])} className="border-b border-border-soft">
                  <th scope="row" className="py-1.5 pr-4 text-left font-normal text-fg-2">
                    {datum[index]}
                  </th>
                  {series.map((item) => {
                    const value = datum[item.key]
                    return (
                      <td key={item.key} className="py-1.5 pl-4 text-right text-fg">
                        {typeof value === 'number' ? formatValue(value) : '–'}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ) : (
        <ResponsiveContainer width="100%" height={height}>
          {children}
        </ResponsiveContainer>
      )}
    </figure>
  )
}

/** Lists every series at the hovered or focused position, values first. */
export function renderTooltip(formatValue: (value: number) => string) {
  return function ChartTooltip({ active, label, payload }: TooltipContentProps) {
    if (!active || payload.length === 0) return null
    return (
      <div className="rounded-sm border border-border bg-surface px-3 py-2 font-body text-label shadow-raised">
        <div className="mb-1 text-muted">{label}</div>
        {payload.map((item) => (
          <div key={String(item.dataKey)} className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="h-0.5 w-3 rounded-pill"
              style={{ backgroundColor: item.color }}
            />
            <span className="font-strong text-fg">
              {typeof item.value === 'number' ? formatValue(item.value) : '–'}
            </span>
            <span className="text-fg-2">{item.name}</span>
          </div>
        ))}
      </div>
    )
  }
}
