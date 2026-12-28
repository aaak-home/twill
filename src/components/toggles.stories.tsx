import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent } from 'storybook/test'

import { Checkbox } from './checkbox'
import { Switch } from './switch'

const meta = {
  title: 'Forms/Checkbox and Switch',
  component: Checkbox,
  subcomponents: { Switch },
  args: { label: 'Email me about replies' },
} satisfies Meta<typeof Checkbox>
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByText('Email me about replies'))
    await expect(canvas.getByRole('checkbox')).toBeChecked()
  },
}

export const AllStates: Story = {
  render: () => (
    <div className="grid gap-3">
      <Checkbox label="Off" />
      <Checkbox label="On" defaultChecked />
      <Checkbox label="Some" checked="indeterminate" />
      <Checkbox label="Unavailable" disabled />
      <Switch label="Off" />
      <Switch label="On" defaultChecked />
      <Switch label="Unavailable" disabled />
    </div>
  ),
}
