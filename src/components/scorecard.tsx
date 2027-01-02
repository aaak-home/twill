import type { ComponentProps, ReactNode } from 'react'

import { cn } from '../lib/cn'
import { Status, type Tone } from './status'

export interface ScorecardRow {
  id: string
  label: string
  /** One line on what the metric counts. */
  description?: ReactNode
  /** The formatted current value. Leave out when there is no data yet. */
  value?: string
  /** The formatted target, such as "≥ 75%". */
  target: string
  result: 'met' | 'close' | 'missed' | 'unknown'
}

export interface ScorecardLabels {
  metric: string
  current: string
  target: string
  result: string
  met: string
  close: string
  missed: string
  unknown: string
  /** Beside the heading, such as "3 of 4 met". */
  summary: (met: number, total: number) => string
}

export interface ScorecardProps extends Omit<ComponentProps<'table'>, 'children'> {
  /** What is being judged, such as "Ready for the unattended lane". */
  label: string
  rows: readonly ScorecardRow[]
  /** The fixed words. Default: in English. */
  labels?: Partial<ScorecardLabels>
}

const tones: Record<ScorecardRow['result'], Tone> = {
  met: 'success',
  close: 'warn',
  missed: 'danger',
  unknown: 'neutral',
}

const defaultLabels: ScorecardLabels = {
  metric: 'Metric',
  current: 'Current',
  target: 'Target',
  result: 'Result',
  met: 'Met',
  close: 'Close',
  missed: 'Missed',
  unknown: 'No data',
  summary: (met, total) => `${met} of ${total} met`,
}

const head = 'py-2 pr-4 text-left font-ui text-muted last:pr-0'

/** Metrics against their targets, to support a decision such as a promotion. */
export function Scorecard({ label, rows, labels, className, ...props }: ScorecardProps) {
  const text = { ...defaultLabels, ...labels }
  const met = rows.filter((row) => row.result === 'met').length
  return (
    <table {...props} className={cn('w-full border-collapse font-body text-caption', className)}>
      <caption className="mb-2 text-left text-small font-strong text-fg">
        {label}{' '}
        <span className="ml-1 text-caption font-normal text-muted">
          {text.summary(met, rows.length)}
        </span>
      </caption>
      <thead>
        <tr className="border-b border-border">
          <th scope="col" className={head}>
            {text.metric}
          </th>
          <th scope="col" className={head}>
            {text.current}
          </th>
          <th scope="col" className={head}>
            {text.target}
          </th>
          <th scope="col" className={head}>
            {text.result}
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.id} className="border-b border-border-soft align-top last:border-0">
            <th scope="row" className="py-2 pr-4 text-left font-ui text-fg">
              {row.label}
              {row.description ? (
                <span className="block font-normal text-muted">{row.description}</span>
              ) : null}
            </th>
            <td className="py-2 pr-4 text-fg tabular-nums">{row.value ?? '–'}</td>
            <td className="py-2 pr-4 text-fg-2 tabular-nums">{row.target}</td>
            <td className="py-2">
              <Status tone={tones[row.result]}>{text[row.result]}</Status>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
