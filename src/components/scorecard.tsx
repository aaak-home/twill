import type { ReactNode } from 'react'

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

export interface ScorecardProps {
  /** What is being judged, such as "Ready for the unattended lane". */
  label: string
  rows: readonly ScorecardRow[]
  className?: string
}

const results: Record<ScorecardRow['result'], { tone: Tone; text: string }> = {
  met: { tone: 'success', text: 'Met' },
  close: { tone: 'warn', text: 'Close' },
  missed: { tone: 'danger', text: 'Missed' },
  unknown: { tone: 'neutral', text: 'No data' },
}

const head = 'py-2 pr-4 text-left font-ui text-muted last:pr-0'

/** Metrics against their targets, to support a decision such as a promotion. */
export function Scorecard({ label, rows, className }: ScorecardProps) {
  const met = rows.filter((row) => row.result === 'met').length
  return (
    <table className={cn('w-full border-collapse font-body text-caption', className)}>
      <caption className="mb-2 text-left text-small font-strong text-fg">
        {label}{' '}
        <span className="ml-1 text-caption font-normal text-muted">
          {met} of {rows.length} met
        </span>
      </caption>
      <thead>
        <tr className="border-b border-border">
          <th scope="col" className={head}>
            Metric
          </th>
          <th scope="col" className={head}>
            Current
          </th>
          <th scope="col" className={head}>
            Target
          </th>
          <th scope="col" className={head}>
            Result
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
              <Status tone={results[row.result].tone}>{results[row.result].text}</Status>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
