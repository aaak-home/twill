import type { Meta, StoryObj } from '@storybook/react-vite'
import { type ComponentProps, useState } from 'react'
import { expect, fn, screen, userEvent, waitFor } from 'storybook/test'

import { Button } from './button'
import { Combobox } from './combobox'

const meta = {
  title: 'Forms/Combobox',
  component: Combobox,
  args: {
    label: 'Skill',
    name: 'skill',
    searchPlaceholder: 'Search skills…',
    onValueChange: fn(),
    options: [
      { value: 'analogies', label: 'Verbal analogies', group: 'Verbal' },
      { value: 'series', label: 'Number series', group: 'Quantitative', keywords: 'pattern' },
      { value: 'puzzles', label: 'Number puzzles', group: 'Quantitative', disabled: true },
      { value: 'matrices', label: 'Figure matrices', group: 'Nonverbal' },
      { value: 'folding', label: 'Paper folding', group: 'Nonverbal' },
    ],
  },
  decorators: [
    (Story) => (
      <div className="max-w-xs">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Combobox>
export default meta
type Story = StoryObj<typeof meta>

const closed = () => waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())

export const Default: Story = {
  args: { hint: 'Type a part of the name.' },
  play: async ({ args, canvas, canvasElement }) => {
    const field = canvas.getByRole('combobox', { name: 'Skill' })
    await userEvent.click(field)
    const search = await screen.findByRole('combobox', { name: 'Search skills…' })
    await waitFor(() => expect(search).toHaveFocus())
    const group = screen.getByRole('group', { name: 'Quantitative' })
    await waitFor(() => expect(group).toBeVisible())

    // The disabled option matches, but the keys pass it.
    await userEvent.type(search, 'number')
    await expect(screen.getAllByRole('option')).toHaveLength(2)
    await userEvent.keyboard('{ArrowDown}{Enter}')
    await expect(args.onValueChange).toHaveBeenCalledWith('series')
    await closed()
    await expect(field).toHaveTextContent('Number series')
    await expect(field).toHaveFocus()
    await expect(canvasElement.querySelector('input[name="skill"]')).toHaveValue('series')

    await userEvent.click(field)
    await userEvent.type(await screen.findByRole('combobox', { name: 'Search skills…' }), 'zzz')
    await expect(screen.getByText('No matches')).toBeVisible()
    await userEvent.keyboard('{Escape}')
    await closed()
    await expect(field).toHaveTextContent('Number series')

    await userEvent.click(field)
    await userEvent.click(await screen.findByRole('option', { name: 'Paper folding' }))
    await closed()
    await expect(field).toHaveTextContent('Paper folding')
  },
}

export const Open: Story = {
  args: { defaultValue: 'matrices' },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('combobox', { name: 'Skill' }))
    const option = await screen.findByRole('option', { name: 'Figure matrices' })
    await waitFor(() => expect(option).toBeVisible())
    await expect(option).toHaveAttribute('aria-selected', 'true')
  },
}
export const WithError: Story = { args: { error: 'Choose a skill.' } }
export const Disabled: Story = { args: { disabled: true } }

function Clearable(args: ComponentProps<typeof Combobox>) {
  const [value, setValue] = useState<string | null>('matrices')
  return (
    <form className="grid gap-3">
      <Combobox {...args} required value={value} onValueChange={setValue} />
      <Button onClick={() => setValue(null)}>Clear</Button>
      <Button type="submit">Save</Button>
    </form>
  )
}

export const ControlledAndRequired: Story = {
  render: (args) => <Clearable {...args} />,
  play: async ({ canvas }) => {
    const field = canvas.getByRole('combobox', { name: 'Skill' })
    const form = field.closest('form')!
    await expect(field).toHaveTextContent('Figure matrices')
    await expect(form.checkValidity()).toBe(true)
    await userEvent.click(canvas.getByRole('button', { name: 'Clear' }))
    await expect(field).toHaveTextContent('Select…')
    await expect(form.checkValidity()).toBe(false)

    // The browser points at the missing field, which hands the focus to the visible one.
    await userEvent.click(canvas.getByRole('button', { name: 'Save' }))
    await waitFor(() => expect(field).toHaveFocus())
    await userEvent.keyboard('{ArrowDown}')
    const search = await screen.findByRole('combobox', { name: 'Search skills…' })
    await waitFor(() => expect(search).toHaveFocus())
    await userEvent.keyboard('{Enter}')
    await closed()
    await expect(field).toHaveTextContent('Verbal analogies')
  },
}
