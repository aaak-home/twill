import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'

import { SyncStatus } from './sync-status'

const meta = {
  title: 'Status/SyncStatus',
  component: SyncStatus,
  args: { state: 'synced' },
} satisfies Meta<typeof SyncStatus>
export default meta
type Story = StoryObj<typeof meta>

export const Synced: Story = {}
export const Syncing: Story = { args: { state: 'syncing' } }
export const Offline: Story = {
  args: { state: 'offline', queued: 3 },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('status')).toHaveTextContent('3 queued')
  },
}
export const Translated: Story = {
  args: {
    state: 'offline',
    queued: 3,
    labels: { offline: 'Hors ligne' },
    formatQueued: (count) => `${count} en attente`,
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('status')).toHaveTextContent('Hors ligne3 en attente')
  },
}
