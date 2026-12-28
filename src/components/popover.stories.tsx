import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, screen, userEvent, waitFor } from 'storybook/test'

import { Button } from './button'
import { Checkbox } from './checkbox'
import { Popover, PopoverContent, PopoverTrigger } from './popover'

const meta = {
  title: 'Overlays/Popover',
  component: PopoverContent,
  args: { label: 'Display options' },
  render: (args) => (
    <Popover>
      <PopoverTrigger asChild>
        <Button>Display</Button>
      </PopoverTrigger>
      <PopoverContent {...args}>
        <Checkbox label="Show sub-issues" defaultChecked />
      </PopoverContent>
    </Popover>
  ),
} satisfies Meta<typeof PopoverContent>
export default meta

export const Default: StoryObj<typeof meta> = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Display' }))
    const panel = await screen.findByRole('dialog', { name: 'Display options' })
    await waitFor(() => expect(panel.getAnimations()).toHaveLength(0))
  },
}
