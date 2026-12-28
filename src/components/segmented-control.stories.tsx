import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { expect, fn, userEvent } from 'storybook/test'

import { SegmentedControl } from './segmented-control'

const meta = {
  title: 'Forms/Segmented control',
  component: SegmentedControl,
  args: {
    label: 'View',
    value: 'floor',
    onValueChange: fn(),
    options: [
      { value: 'floor', label: 'Floor' },
      { value: 'table', label: 'Table' },
      { value: 'insights', label: 'Insights' },
    ],
  },
  render: function Controlled({ value: initial, onValueChange, ...args }) {
    const [value, setValue] = useState(initial)
    return (
      <SegmentedControl
        {...args}
        value={value}
        onValueChange={(next) => {
          setValue(next)
          onValueChange(next)
        }}
      />
    )
  },
} satisfies Meta<typeof SegmentedControl>
export default meta

export const Default: StoryObj<typeof meta> = {
  play: async ({ args, canvas }) => {
    const table = canvas.getByRole('radio', { name: 'Table' })
    await userEvent.click(table)
    await expect(table).toBeChecked()
    // A second click must not clear the choice.
    await userEvent.click(table)
    await expect(table).toBeChecked()
    await expect(args.onValueChange).toHaveBeenCalledOnce()
  },
}
