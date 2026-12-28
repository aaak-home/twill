import type { Meta, StoryObj } from '@storybook/react-vite'

import { Status } from './status'

const meta = {
  title: 'Status/Status',
  component: Status,
  args: { children: 'Running', tone: 'info', live: true },
} satisfies Meta<typeof Status>
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Tones: Story = {
  render: () => (
    <div className="grid justify-items-start gap-3">
      {[false, true].map((pill) => (
        <div key={String(pill)} className="flex flex-wrap gap-4">
          <Status pill={pill}>Queued</Status>
          <Status pill={pill} tone="info" live>
            Running
          </Status>
          <Status pill={pill} tone="success">
            Ready to merge
          </Status>
          <Status pill={pill} tone="warn">
            Waiting on you
          </Status>
          <Status pill={pill} tone="danger">
            Failed
          </Status>
        </div>
      ))}
    </div>
  ),
}
