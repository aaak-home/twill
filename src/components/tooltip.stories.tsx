import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, screen, userEvent } from 'storybook/test'

import { Glyph } from '../lib/glyph'
import { IconButton } from './icon-button'
import { Tooltip } from './tooltip'

const meta = {
  title: 'Overlays/Tooltip',
  component: Tooltip,
  args: {
    content: 'Search issues',
    side: 'bottom',
    children: (
      <IconButton label="Search">
        <Glyph name="search" />
      </IconButton>
    ),
  },
} satisfies Meta<typeof Tooltip>
export default meta

export const Default: StoryObj<typeof meta> = {
  play: async () => {
    await userEvent.tab()
    await expect(await screen.findByRole('tooltip')).toHaveTextContent('Search issues')
  },
}
