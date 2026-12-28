import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'

import { Card } from './card'

const meta = {
  title: 'Containers/Card',
  component: Card,
  args: {
    title: 'Cycle planning',
    headingLevel: 2,
    children: 'Group work into short, regular cycles.',
  },
} satisfies Meta<typeof Card>
export default meta
type Story = StoryObj<typeof meta>

export const Standard: Story = {}
export const Featured: Story = { args: { size: 'featured' } }
export const Panel: Story = { args: { size: 'panel', subtle: true } }
export const Link: Story = {
  args: { href: '#cycles' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link')).toHaveAttribute('href', '#cycles')
  },
}
