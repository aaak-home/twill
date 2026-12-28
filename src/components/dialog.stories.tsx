import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, screen, userEvent, waitFor } from 'storybook/test'

import { Button } from './button'
import { Dialog, DialogClose, DialogContent, DialogTrigger } from './dialog'
import { TextField } from './text-field'

const meta = {
  title: 'Overlays/Dialog',
  component: DialogContent,
  args: { title: 'Create project', description: 'Projects group issues toward one goal.' },
  render: (args) => (
    <Dialog>
      <DialogTrigger asChild>
        <Button>New project</Button>
      </DialogTrigger>
      <DialogContent
        {...args}
        footer={
          <>
            <DialogClose asChild>
              <Button>Cancel</Button>
            </DialogClose>
            <Button variant="primary">Create project</Button>
          </>
        }
      >
        <TextField label="Name" />
      </DialogContent>
    </Dialog>
  ),
} satisfies Meta<typeof DialogContent>
export default meta

export const Default: StoryObj<typeof meta> = {
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole('button', { name: 'New project' })
    await userEvent.click(trigger)
    const dialog = await screen.findByRole('dialog', { name: 'Create project' })
    await expect(dialog).toHaveAccessibleDescription('Projects group issues toward one goal.')
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    await expect(trigger).toHaveFocus()
    await userEvent.click(trigger)
    await waitFor(() => expect(screen.getByRole('dialog').getAnimations()).toHaveLength(0))
  },
}
