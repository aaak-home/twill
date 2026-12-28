import { CartesianGrid, Line, LineChart as Plot, Tooltip, XAxis, YAxis } from 'recharts'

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

export type LineChartProps = ChartProps

/** Change over time, for one or more series on one scale. */
export function LineChart(props: LineChartProps) {
  const { data, index, series, formatValue = formatNumber } = props
  return (
    <ChartFrame {...props} mark="line">
      <Plot data={[...data]} margin={plotMargin}>
        <CartesianGrid {...gridProps} />
        <XAxis dataKey={index} {...axisProps} minTickGap={24} />
        <YAxis {...axisProps} width="auto" tickFormatter={formatValue} />
        <Tooltip
          content={renderTooltip(formatValue)}
          cursor={{ stroke: 'var(--color-muted)' }}
          isAnimationActive={false}
        />
        {series.map((item, position) => (
          <Line
            key={item.key}
            dataKey={item.key}
            name={item.label}
            stroke={seriesColor(item, position)}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            dot={false}
            activeDot={{ r: 4, stroke: 'var(--color-bg)', strokeWidth: 2 }}
            isAnimationActive={false}
          />
        ))}
      </Plot>
    </ChartFrame>
  )
}
