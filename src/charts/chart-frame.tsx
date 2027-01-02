import { type ComponentProps, type ReactNode, useId, useState } from 'react'
import { ResponsiveContainer, type TooltipContentProps } from 'recharts'

import { cn } from '../lib/cn'
import { chartPlaceholder, type ChartStateProps, TableToggle } from './chart-parts'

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

export interface ChartProps
  extends Omit<ComponentProps<'figure'>, 'title' | 'children'>, ChartStateProps {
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
  /** Default: a number in US English, with at most two decimals. */
  formatValue?: (value: number) => string
  /** Text of the button that shows the table. Default "Table". */
  tableLabel?: string
  /** What the first column of the table holds, for screen readers. Default "Position". */
  indexLabel?: string
}

const defaultFormat = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 })
export const formatNumber = (value: number) => defaultFormat.format(value)

/** A series that marks a level to compare with. It is grey and dashed. */
export interface FrameSeries extends ChartSeries {
  reference?: boolean
  /** Fields of each datum that hold the lowest and highest likely value. */
  range?: readonly [low: string, high: string]
  /** "point" draws marks that no line connects. */
  mark?: 'line' | 'point'
}

/** A range behind the series, such as the middle half of all scores. */
export interface ChartBand {
  /** Fields of each datum that hold its lower and upper edge. */
  range: readonly [low: string, high: string]
  label: string
}

/** Both ends of a range, or null when one is missing. */
export function rangeOf(datum: ChartDatum, [low, high]: ChartBand['range']) {
  const from = datum[low]
  const to = datum[high]
  return typeof from === 'number' && typeof to === 'number' ? ([from, to] as const) : null
}

type Format = (value: number) => string

function rangeText(datum: ChartDatum, range: ChartBand['range'] | undefined, format: Format) {
  const ends = range ? rangeOf(datum, range) : null
  return ends ? `${format(ends[0])}–${format(ends[1])}` : null
}

/** The value of a series, with its range when it has one. */
function valueText(datum: ChartDatum, series: FrameSeries, format: Format) {
  const value = datum[series.key]
  if (typeof value !== 'number') return '–'
  const range = rangeText(datum, series.range, format)
  return range ? `${format(value)} (${range})` : format(value)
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
  band?: ChartBand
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
  band,
  mark,
  tableLabel = 'Table',
  indexLabel = 'Position',
  loading,
  loadingLabel,
  empty,
  className,
  children,
  ...props
}: ChartFrameProps) {
  const [showTable, setShowTable] = useState(false)
  const titleId = useId()
  const placeholder = chartPlaceholder({ loading, loadingLabel, empty }, data.length === 0, height)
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
      {series.length + (band ? 1 : 0) > 1 && !showTable && !placeholder ? (
        <ul className="m-0 mb-3 flex list-none flex-wrap gap-x-4 gap-y-1 p-0 text-label text-fg-2">
          {series.map((item, position) => (
            <li key={item.key} className="flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className={
                  item.reference
                    ? 'w-3 border-t border-dashed'
                    : item.mark === 'point'
                      ? 'mx-0.5 size-2 rotate-45 bg-current'
                      : mark === 'line'
                        ? 'h-0.5 w-3 rounded-pill bg-current'
                        : 'size-2 rounded-micro bg-current'
                }
                style={{ color: seriesColor(item, position) }}
              />
              {item.label}
            </li>
          ))}
          {band ? (
            <li className="flex items-center gap-1.5">
              <span aria-hidden="true" className="h-2.5 w-3 rounded-micro bg-muted/25" />
              {band.label}
            </li>
          ) : null}
        </ul>
      ) : null}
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
                <tr className="border-b border-border text-muted">
                  <th scope="col" className="py-1.5 pr-4 text-left font-ui">
                    <span className="sr-only">{indexLabel}</span>
                  </th>
                  {series.map((item) => (
                    <th key={item.key} scope="col" className="py-1.5 pl-4 text-right font-ui">
                      {item.label}
                    </th>
                  ))}
                  {band ? (
                    <th scope="col" className="py-1.5 pl-4 text-right font-ui">
                      {band.label}
                    </th>
                  ) : null}
                </tr>
              </thead>
              <tbody>
                {data.map((datum, position) => (
                  <tr
                    // Two values can have the same name, such as two tests on one day.
                    // oxlint-disable-next-line react/no-array-index-key
                    key={position}
                    className="border-b border-border-soft"
                  >
                    <th scope="row" className="py-1.5 pr-4 text-left font-normal text-fg-2">
                      {datum[index]}
                    </th>
                    {series.map((item) => (
                      <td key={item.key} className="py-1.5 pl-4 text-right text-fg">
                        {valueText(datum, item, formatValue)}
                      </td>
                    ))}
                    {band ? (
                      <td className="py-1.5 pl-4 text-right text-fg">
                        {rangeText(datum, band.range, formatValue) ?? '–'}
                      </td>
                    ) : null}
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        ) : (
          <ResponsiveContainer width="100%" height={height}>
            {children}
          </ResponsiveContainer>
        ))}
    </figure>
  )
}

/** Lists every series at the hovered or focused position, values first. */
export function renderTooltip(
  formatValue: (value: number) => string,
  { series = [], band }: { series?: readonly FrameSeries[]; band?: ChartBand } = {},
) {
  const text = (item: TooltipContentProps['payload'][number]) => {
    const datum = item.payload as ChartDatum
    // The band has no field of its own.
    if (band && item.name === band.label) return rangeText(datum, band.range, formatValue) ?? '–'
    const own = series.find((entry) => entry.key === item.dataKey)
    if (own) return valueText(datum, own, formatValue)
    return typeof item.value === 'number' ? formatValue(item.value) : '–'
  }
  return function ChartTooltip({ active, label, payload }: TooltipContentProps) {
    if (!active || payload.length === 0) return null
    return (
      <div className="rounded-sm border border-border bg-surface px-3 py-2 font-body text-label shadow-raised">
        <div className="mb-1 text-muted">{label}</div>
        {payload.map((item) => (
          <div key={String(item.name)} className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="h-0.5 w-3 rounded-pill"
              style={{ backgroundColor: item.color }}
            />
            <span className="font-strong text-fg">{text(item)}</span>
            <span className="text-fg-2">{item.name}</span>
          </div>
        ))}
      </div>
    )
  }
}
