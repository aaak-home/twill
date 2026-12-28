import { Bar, BarChart as Plot, CartesianGrid, Tooltip, XAxis, YAxis } from 'recharts'

import {
  axisProps,
  ChartFrame,
  type ChartProps,
  formatNumber,
  gridProps,
  plotMargin,
  renderTooltip,
  seriesColor,
} from './chart-frame'

export interface BarChartProps extends ChartProps {
  /** Stacks the series into one bar, to show parts of a total. */
  stacked?: boolean
  /** Lays the bars on their side. Best for long names, such as repositories. */
  horizontal?: boolean
}

/** Compares amounts between categories. */
export function BarChart({ stacked = false, horizontal = false, ...props }: BarChartProps) {
  const { data, index, series, formatValue = formatNumber } = props
  return (
    <ChartFrame {...props} mark="bar">
      <Plot
        data={[...data]}
        margin={plotMargin}
        barGap={2}
        layout={horizontal ? 'vertical' : 'horizontal'}
      >
        <CartesianGrid {...gridProps} vertical={horizontal} horizontal={!horizontal} />
        {horizontal ? (
          <>
            <XAxis type="number" {...axisProps} tickFormatter={formatValue} />
            <YAxis type="category" dataKey={index} {...axisProps} width="auto" />
          </>
        ) : (
          <>
            <XAxis dataKey={index} {...axisProps} />
            <YAxis {...axisProps} width="auto" tickFormatter={formatValue} />
          </>
        )}
        <Tooltip
          content={renderTooltip(formatValue)}
          cursor={{ fill: 'var(--color-border-soft)' }}
          isAnimationActive={false}
        />
        {series.map((item, position) => (
          <Bar
            key={item.key}
            dataKey={item.key}
            name={item.label}
            stackId={stacked ? 'total' : undefined}
            fill={seriesColor(item, position)}
            maxBarSize={24}
            radius={
              !stacked || position === series.length - 1
                ? horizontal
                  ? [0, 4, 4, 0]
                  : [4, 4, 0, 0]
                : 0
            }
            // In a stack, an edge in the page colour separates neighbouring segments.
            stroke={stacked ? 'var(--color-bg)' : undefined}
            strokeWidth={stacked ? 1 : 0}
            isAnimationActive={false}
          />
        ))}
      </Plot>
    </ChartFrame>
  )
}
