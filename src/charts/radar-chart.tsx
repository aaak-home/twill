import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart as Plot,
  Tooltip,
} from 'recharts'

import {
  axisProps,
  ChartFrame,
  type ChartProps,
  type FrameSeries,
  formatNumber,
  renderTooltip,
  seriesColor,
} from './chart-frame'

export interface RadarChartProps extends ChartProps {
  /** Highest value of the scale, the same for every axis. */
  max: number
  /** Levels to compare with, such as a floor or a target. Drawn as dashed outlines. */
  references?: readonly { label: string; value: number }[]
}

const noReferences: NonNullable<RadarChartProps['references']> = []

/** A profile over five to eight axes that share one scale. Use one or two series. */
export function RadarChart({ max, references = noReferences, ...props }: RadarChartProps) {
  const { data, index, series, formatValue = formatNumber } = props
  const levels: FrameSeries[] = references.map(({ label }) => ({
    key: `reference:${label}`,
    label,
    reference: true,
  }))
  const levelValues = Object.fromEntries(
    references.map(({ label, value }) => [`reference:${label}`, value]),
  )
  const all: FrameSeries[] = [...series, ...levels]
  const rows = data.map((datum) => Object.assign({}, datum, levelValues))

  return (
    <ChartFrame {...props} height={props.height ?? 300} data={rows} series={all} mark="line">
      <Plot data={rows} outerRadius="75%">
        <PolarGrid stroke="var(--color-border)" />
        <PolarAngleAxis dataKey={index} tick={axisProps.tick} />
        <PolarRadiusAxis domain={[0, max]} tick={false} axisLine={false} />
        <Tooltip content={renderTooltip(formatValue)} isAnimationActive={false} />
        {all.map((item, position) => (
          <Radar
            key={item.key}
            dataKey={item.key}
            name={item.label}
            stroke={seriesColor(item, position)}
            strokeWidth={item.reference ? 1.5 : 2}
            strokeDasharray={item.reference ? '6 4' : undefined}
            fill={item.reference ? 'none' : seriesColor(item, position)}
            fillOpacity={0.1}
            isAnimationActive={false}
          />
        ))}
      </Plot>
    </ChartFrame>
  )
}
