import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'

import { TextArea } from './text-area'
import { TextField } from './text-field'

const meta = {
  title: 'Forms/TextField',
  component: TextField,
  subcomponents: { TextArea },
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

export const MultiLine: Story = {
  render: () => (
    <TextArea label="Description" hint="Markdown works here." placeholder="Add a description" />
  ),
}
