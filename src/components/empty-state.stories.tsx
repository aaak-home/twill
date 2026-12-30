import type { Meta, StoryObj } from '@storybook/react-vite'

import { Button } from './button'
import { EmptyState } from './empty-state'

const meta = {
  title: 'Status/EmptyState',
  component: EmptyState,
  args: {
    title: 'Inbox zero',
    description: 'New drafts show up here once they are generated.',
    action: <Button variant="primary">Generate drafts</Button>,
  },
} satisfies Meta<typeof EmptyState>
export default meta

export const Default: StoryObj<typeof meta> = {}
