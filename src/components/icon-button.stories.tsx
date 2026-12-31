import type { Meta, StoryObj } from '@storybook/react-vite'

import { Glyph } from '../lib/glyph'
import { IconButton } from './icon-button'

const meta = {
  title: 'Actions/IconButton',
  component: IconButton,
  args: { label: 'Close', children: <Glyph name="close" /> },
} satisfies Meta<typeof IconButton>
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Large: Story = { args: { size: 'large' } }
export const Disabled: Story = { args: { disabled: true } }
