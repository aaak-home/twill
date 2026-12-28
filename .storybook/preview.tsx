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
  globalTypes: {
    theme: {
      description: 'Colour theme',
      toolbar: {
        title: 'Theme',
        icon: 'mirror',
        items: ['dark', 'light', 'system'],
        dynamicTitle: true,
      },
    },
  },
  // The story tests run once per theme and set this variable.
  initialGlobals: { theme: import.meta.env.VITE_TWILL_THEME ?? 'dark' },
  decorators: [
    (Story, { globals }) => {
      document.documentElement.dataset.theme = String(globals.theme)
      return (
        <NuqsAdapter>
          <Story />
        </NuqsAdapter>
      )
    },
  ],
} satisfies Preview
