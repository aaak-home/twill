import { Area, AreaChart as Plot, CartesianGrid, Tooltip, XAxis, YAxis } from 'recharts'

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

export type AreaChartProps = ChartProps

/** Volume over time. Best with one or two series; use LineChart for more. */
export function AreaChart(props: AreaChartProps) {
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
          <Area
            key={item.key}
            dataKey={item.key}
            name={item.label}
            stroke={seriesColor(item, position)}
            strokeWidth={2}
            fill={seriesColor(item, position)}
            fillOpacity={0.1}
            activeDot={{ r: 4, stroke: 'var(--color-bg)', strokeWidth: 2 }}
            isAnimationActive={false}
          />
        ))}
      </Plot>
    </ChartFrame>
  )
}
