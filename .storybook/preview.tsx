import './preview.css'

import type { Preview } from '@storybook/react-vite'
import { NuqsAdapter } from 'nuqs/adapters/react'

export default {
  parameters: {
    // Accessibility violations fail the story tests.
    a11y: { test: 'error' },
    backgrounds: { disabled: true },
    controls: { expanded: true },
  },
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <NuqsAdapter>
        <Story />
      </NuqsAdapter>
    ),
  ],
} satisfies Preview
