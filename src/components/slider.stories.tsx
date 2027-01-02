import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { expect, fn, userEvent } from 'storybook/test'

import { Slider } from './slider'

const meta = {
  title: 'Forms/Slider',
  component: Slider,
  args: {
    label: 'Difficulty',
    value: 214,
    min: 180,
    max: 250,
    formatValue: (value) => `RIT ${value}`,
    onValueChange: fn(),
  },
  render: function Render(args) {
    const [value, setValue] = useState(args.value)
    return <Slider {...args} value={value} onValueChange={setValue} className="max-w-sm" />
  },
} satisfies Meta<typeof Slider>
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ canvas }) => {
    const thumb = canvas.getByRole('slider', { name: 'Difficulty' })
    await userEvent.tab()
    await expect(thumb).toHaveFocus()
    await userEvent.keyboard('{ArrowRight}')
    await expect(thumb).toHaveAttribute('aria-valuetext', 'RIT 215')
  },
}
export const Disabled: Story = { args: { disabled: true } }

export const InForm: Story = {
  render: (args) => (
    <form aria-label="Settings" className="max-w-sm">
      <Slider {...args} name="difficulty" />
    </form>
  ),
  play: async ({ canvas }) => {
    const form = canvas.getByRole<HTMLFormElement>('form')
    await expect(new FormData(form).get('difficulty')).toBe('214')
  },
}
