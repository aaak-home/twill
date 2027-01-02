import type { Meta, StoryObj } from '@storybook/react-vite'

import { SearchInput } from './search-input'
import { SearchTrigger } from './search-trigger'

const meta = {
  title: 'Forms/SearchInput',
  component: SearchInput,
  subcomponents: { SearchTrigger },
  args: { label: 'Search issues', placeholder: 'Search issues' },
} satisfies Meta<typeof SearchInput>
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: (args) => (
    <div className="max-w-sm rounded-md border border-border bg-surface p-1">
      <SearchInput {...args} />
    </div>
  ),
}
export const Trigger: Story = { render: () => <SearchTrigger shortcut="Ctrl K" /> }
export const DisabledTrigger: Story = { render: () => <SearchTrigger disabled shortcut="/" /> }
