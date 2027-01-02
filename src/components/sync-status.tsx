import type { ComponentProps } from 'react'

import { Status, type Tone } from './status'

export interface SyncStatusProps extends Omit<ComponentProps<'span'>, 'children'> {
  state: 'synced' | 'offline' | 'syncing'
  /** Changes that wait on this device. */
  queued?: number
  /** The states in words. Default: in English. */
  labels?: Partial<Record<SyncStatusProps['state'], string>>
  /** The queue in words. Default "3 queued". */
  formatQueued?: (queued: number) => string
}

const states: Record<SyncStatusProps['state'], { tone: Tone; text: string }> = {
  synced: { tone: 'success', text: 'Synced' },
  offline: { tone: 'warn', text: 'Offline' },
  syncing: { tone: 'info', text: 'Syncing' },
}

const countQueued = (count: number) => `${count} queued`

/** Whether work is saved to the server. Changes are announced to screen readers. */
export function SyncStatus({
  state,
  queued = 0,
  labels,
  formatQueued = countQueued,
  ...props
}: SyncStatusProps) {
  const { tone, text } = states[state]
  return (
    <span role="status" {...props}>
      <Status tone={tone} live={state === 'syncing'} pill>
        {labels?.[state] ?? text}
        {state !== 'synced' && queued > 0 ? (
          <span className="text-muted tabular-nums">{formatQueued(queued)}</span>
        ) : null}
      </Status>
    </span>
  )
}
