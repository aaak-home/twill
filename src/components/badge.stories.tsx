import type { Meta, StoryObj } from '@storybook/react-vite'

import { Badge } from './badge'

const meta = {
  title: 'Status/Badge',
  component: Badge,
  args: { children: 'Internal' },
} satisfies Meta<typeof Badge>
export default meta
type Story = StoryObj<typeof meta>

export const Neutral: Story = {}
export const Subtle: Story = { args: { variant: 'subtle', children: 'v2.1' } }
export const Success: Story = {
  render: () => (
    <span className="inline-flex items-center gap-1.5 text-caption">
      <Badge variant="success" label="Status" />
      Complete
    </span>
  ),
}
export const Soft: Story = {
  render: () => (
    <div className="flex flex-wrap gap-2 bg-surface p-3">
      {(['neutral', 'info', 'success', 'warn', 'danger', 'ai'] as const).map((tone) => (
        <Badge key={tone} variant="soft" tone={tone}>
          {tone}
        </Badge>
      ))}
    </div>
  ),
}
