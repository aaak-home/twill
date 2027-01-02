import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent } from 'storybook/test'

import { FileField } from './file-field'
import { TextArea } from './text-area'
import { TextField } from './text-field'

const meta = {
  title: 'Forms/TextField',
  component: TextField,
  subcomponents: { FileField, TextArea },
  args: { label: 'Project name', placeholder: 'Website refresh' },
  decorators: [
    (Story) => (
      <div className="max-w-md">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof TextField>
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = { args: { hint: 'You can change this later.' } }
export const Disabled: Story = { args: { disabled: true } }
export const WithError: Story = {
  args: { error: 'Enter a name.', hint: 'You can change this later.' },
  play: async ({ canvas }) => {
    const input = canvas.getByLabelText('Project name')
    await expect(input).toBeInvalid()
    await expect(input).toHaveAccessibleDescription('Enter a name. You can change this later.')
  },
}

/** The field adds its own links to those of the caller. */
export const OwnDescription: Story = {
  args: { hint: 'You can change this later.', 'aria-describedby': 'rules', 'aria-invalid': true },
  render: (args) => (
    <>
      <p id="rules" className="text-caption text-muted">
        Names are public.
      </p>
      <TextField {...args} />
    </>
  ),
  play: async ({ canvas }) => {
    const input = canvas.getByLabelText('Project name')
    await expect(input).toBeInvalid()
    await expect(input).toHaveAccessibleDescription('You can change this later. Names are public.')
  },
}

export const File: Story = {
  render: () => <FileField label="Score report" accept="application/pdf" hint="One PDF." />,
  play: async ({ canvas }) => {
    const input = canvas.getByLabelText<HTMLInputElement>('Score report')
    await userEvent.upload(
      input,
      new globalThis.File(['x'], 'report.pdf', { type: 'application/pdf' }),
    )
    await expect(input.files?.[0]?.name).toBe('report.pdf')
    await expect(input).toHaveAccessibleDescription('One PDF.')
  },
}

export const MultiLine: Story = {
  render: () => (
    <TextArea label="Description" hint="Markdown works here." placeholder="Add a description" />
  ),
}
