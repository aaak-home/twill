import type { Meta, StoryObj } from '@storybook/react-vite'

import { Button } from './button'
import { Callout } from './callout'

const meta = {
  title: 'Status/Callout',
  component: Callout,
  args: {
    title: 'Why was this wrong?',
    children: 'One fold and one punch make two holes, on either side of the crease.',
  },
  decorators: [
    (Story) => (
      <div className="max-w-lg">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Callout>
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const FromAModel: Story = { args: { tone: 'ai' } }
export const WithAction: Story = {
  args: { tone: 'warn', title: 'Draft', action: <Button variant="subtle">Edit</Button> },
}
export const Tones: Story = {
  render: (args) => (
    <div className="grid gap-3">
      {(['neutral', 'info', 'success', 'warn', 'danger', 'ai'] as const).map((tone) => (
        <Callout key={tone} {...args} tone={tone} title={tone} />
      ))}
    </div>
  ),
}
