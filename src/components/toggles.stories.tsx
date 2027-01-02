import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent } from 'storybook/test'

import { Checkbox, CheckboxCard } from './checkbox'
import { Switch } from './switch'

const meta = {
  title: 'Forms/Checkbox and Switch',
  component: Checkbox,
  subcomponents: { CheckboxCard, Switch },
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

export const Cards: Story = {
  render: () => (
    <div className="grid max-w-xl grid-cols-2 gap-2">
      <CheckboxCard label="Paper folding" description="Nonverbal · 24 items" defaultChecked />
      <CheckboxCard label="Number series" description="Quantitative · 12 items" />
      <CheckboxCard label="Sentence completion" description="No items yet" disabled />
    </div>
  ),
  play: async ({ canvas }) => {
    const box = canvas.getByRole('checkbox', { name: 'Number series' })
    await expect(box).toHaveAccessibleDescription('Quantitative · 12 items')
    await userEvent.click(canvas.getByText('Quantitative · 12 items'))
    await expect(box).toBeChecked()
    await userEvent.click(box)
    await expect(box).not.toBeChecked()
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

export const WithError: Story = {
  render: () => (
    <div className="grid max-w-sm gap-4">
      <Checkbox label="I agree to the terms" error="Agree to go on." />
      <Switch label="Share results" error="Turn this on to send a report." />
      <CheckboxCard
        label="Paper folding"
        description="Nonverbal · 24 items"
        error="Choose at least one topic."
      />
    </div>
  ),
  play: async ({ canvas }) => {
    const terms = canvas.getByRole('checkbox', { name: 'I agree to the terms' })
    await expect(terms).toHaveAttribute('aria-invalid', 'true')
    await expect(terms).toHaveAccessibleDescription('Agree to go on.')
    await expect(canvas.getByRole('switch')).toHaveAccessibleDescription(
      'Turn this on to send a report.',
    )
    await expect(
      canvas.getByRole('checkbox', { name: 'Paper folding' }),
    ).toHaveAccessibleDescription('Choose at least one topic. Nonverbal · 24 items')
  },
}
