import {
  Area,
  CartesianGrid,
  ComposedChart,
  type DotItemDotProps,
  ErrorBar,
  Line,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import {
  axisProps,
  type ChartBand,
  type ChartDatum,
  ChartFrame,
  type ChartProps,
  type ChartSeries,
  formatNumber,
  gridProps,
  plotMargin,
  rangeOf,
  renderTooltip,
  seriesColor,
} from './chart-frame'

export interface LineSeries extends ChartSeries {
  /** Fields of each datum with the lowest and highest likely value. Drawn as an error bar. */
  range?: readonly [low: string, high: string]
  /** Marks a level to compare with, such as an average. It is grey and dashed. */
  reference?: boolean
  /** "point" draws marks that no line connects, such as official results. Default "line". */
  mark?: 'line' | 'point'
}

export interface LineChartProps extends Omit<ChartProps, 'series'> {
  /** Up to six. Group any others into one "Other" series. */
  series: readonly LineSeries[]
  /** A shaded range behind the lines. */
  band?: ChartBand
  /** Lowest and highest value of the scale. Default: from the data. */
  domain?: readonly [min: number, max: number]
  /** Values to mark on the scale. Default: chosen for you. */
  ticks?: readonly number[]
  /** Marks every value. Without it only values with no line beside them get a mark. */
  showPoints?: boolean
  /** Draws a line across missing values. */
  connectGaps?: boolean
}

/** A value with no neighbour has no line, so it would not show. */
function isAlone(data: readonly ChartDatum[], key: string, at: number, connectGaps: boolean) {
  const has = (datum: ChartDatum | undefined) => typeof datum?.[key] === 'number'
  if (connectGaps) return data.filter(has).length === 1
  return !has(data[at - 1]) && !has(data[at + 1])
}

/** The mark of one value. Recharts needs an element for each, so one without a mark is empty. */
function drawMark(
  { cx, cy, index, value }: DotItemDotProps,
  { shown, point, color }: { shown: boolean; point: boolean; color: string },
) {
  if (!shown || typeof cx !== 'number' || typeof cy !== 'number' || typeof value !== 'number') {
    return <g key={index} />
  }
  return point ? (
    <path key={index} d={`M${cx} ${cy - 6}l6 6-6 6-6-6Z`} fill={color} />
  ) : (
    <circle key={index} cx={cx} cy={cy} r={4} fill={color} />
  )
}

/** Change over time, for one or more series on one scale. */
export function LineChart({
  band,
  domain,
  ticks,
  showPoints = false,
  connectGaps = false,
  ...props
}: LineChartProps) {
  const { data, index, series, formatValue = formatNumber } = props

  return (
    <ChartFrame {...props} band={band} mark="line">
      <ComposedChart data={[...data]} margin={plotMargin}>
        <CartesianGrid {...gridProps} />
        <XAxis dataKey={index} {...axisProps} minTickGap={24} />
        <YAxis
          {...axisProps}
          width="auto"
          tickFormatter={formatValue}
          domain={domain ? [...domain] : undefined}
          ticks={ticks ? [...ticks] : undefined}
        />
        <Tooltip
          content={renderTooltip(formatValue, { series, band })}
          cursor={{ stroke: 'var(--color-muted)' }}
          isAnimationActive={false}
        />
        {band ? (
          <Area
            dataKey={(datum: ChartDatum) => rangeOf(datum, band.range)}
            name={band.label}
            stroke="none"
            fill="var(--color-muted)"
            fillOpacity={0.18}
            activeDot={false}
            isAnimationActive={false}
          />
        ) : null}
        {series.map((item, position) => {
          const color = seriesColor(item, position)
          const { range } = item
          return (
            <Line
              key={item.key}
              dataKey={item.key}
              name={item.label}
              stroke={color}
              strokeWidth={item.mark === 'point' ? 0 : item.reference ? 1 : 2}
              strokeDasharray={item.reference ? '4 4' : undefined}
              strokeLinecap="round"
              strokeLinejoin="round"
              connectNulls={connectGaps}
              dot={(dot: DotItemDotProps) =>
                drawMark(dot, {
                  point: item.mark === 'point',
                  shown:
                    item.mark === 'point' ||
                    (!item.reference &&
                      (showPoints || isAlone(data, item.key, dot.index, connectGaps))),
                  color,
                })
              }
              activeDot={{ r: 4, fill: color, stroke: 'var(--color-bg)', strokeWidth: 2 }}
              isAnimationActive={false}
            >
              {range ? (
                <ErrorBar
                  dataKey={(datum: ChartDatum) => {
                    const ends = rangeOf(datum, range)
                    const value = datum[item.key]
                    return ends && typeof value === 'number'
                      ? [value - ends[0], ends[1] - value]
                      : 0
                  }}
                  width={4}
                  stroke={color}
                  strokeWidth={1.5}
                  isAnimationActive={false}
                />
              ) : null}
            </Line>
          )
        })}
      </ComposedChart>
    </ChartFrame>
  )
}
