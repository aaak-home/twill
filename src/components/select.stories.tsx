import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, screen, userEvent, waitFor } from 'storybook/test'

import { Select } from './select'

const meta = {
  title: 'Forms/Select',
  component: Select,
  args: {
    label: 'Priority',
    onValueChange: fn(),
    options: [
      { value: 'urgent', label: 'Urgent' },
      { value: 'high', label: 'High' },
      { value: 'low', label: 'Low', disabled: true },
    ],
  },
  decorators: [
    (Story) => (
      <div className="max-w-xs">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Select>
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: { hint: 'Used to sort the backlog.' },
  play: async ({ args, canvas }) => {
    const trigger = canvas.getByRole('combobox', { name: 'Priority' })
    await userEvent.click(trigger)
    await userEvent.click(await screen.findByRole('option', { name: 'High' }))
    await expect(args.onValueChange).toHaveBeenCalledWith('high')
    await waitFor(() => expect(trigger).toHaveTextContent('High'))
    await waitFor(() => expect(screen.queryByRole('listbox')).toBeNull())
    await userEvent.click(trigger)
    const list = await screen.findByRole('listbox', { name: 'Priority' })
    await waitFor(() => expect(list).toBeVisible())
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('listbox')).toBeNull())
  },
}
export const WithError: Story = { args: { error: 'Choose a priority.' } }
export const Disabled: Story = { args: { disabled: true } }
