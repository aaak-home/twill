import type { Meta, StoryObj } from '@storybook/react-vite'

import { Screenshot } from './screenshot'

const meta = {
  title: 'Containers/Screenshot',
  component: Screenshot,
  args: {
    caption: 'Your product image goes here.',
    children: (
      <div className="grid gap-3 bg-surface p-6">
        <div className="h-8 w-2/5 rounded-sm bg-white/5" />
        <div className="h-8 rounded-sm bg-white/5" />
        <div className="h-8 w-3/4 rounded-sm bg-white/5" />
      </div>
    ),
  },
  decorators: [
    (Story) => (
      <div className="max-w-xl">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Screenshot>
export default meta

export const Default: StoryObj = {}
