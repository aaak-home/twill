import type { ComponentProps } from 'react'

import { Status, type Tone } from './status'

export interface SyncStatusProps extends Omit<ComponentProps<'span'>, 'children'> {
  state: 'synced' | 'offline' | 'syncing'
  /** Changes that wait on this device. */
  queued?: number
}

const states: Record<SyncStatusProps['state'], { tone: Tone; text: string }> = {
  synced: { tone: 'success', text: 'Synced' },
  offline: { tone: 'warn', text: 'Offline' },
  syncing: { tone: 'info', text: 'Syncing' },
}

/** Whether work is saved to the server. Changes are announced to screen readers. */
export function SyncStatus({ state, queued = 0, ...props }: SyncStatusProps) {
  const { tone, text } = states[state]
  return (
    <span role="status" {...props}>
      <Status tone={tone} live={state === 'syncing'} pill>
        {text}
        {state !== 'synced' && queued > 0 ? (
          <span className="text-muted tabular-nums">{queued} queued</span>
        ) : null}
      </Status>
    </span>
  )
}
