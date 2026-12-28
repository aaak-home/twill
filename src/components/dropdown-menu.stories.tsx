import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { expect, screen, userEvent, waitFor } from 'storybook/test'

import { Button } from './button'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './dropdown-menu'

function Example() {
  const [archived, setArchived] = useState(false)
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button>Options</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem shortcut="E">Edit</DropdownMenuItem>
        <DropdownMenuItem disabled>Move</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuLabel>View</DropdownMenuLabel>
        <DropdownMenuCheckboxItem checked={archived} onCheckedChange={setArchived}>
          Show archived
        </DropdownMenuCheckboxItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem destructive>Delete</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

const meta = {
  title: 'Overlays/DropdownMenu',
  component: DropdownMenu,
  render: () => <Example />,
} satisfies Meta<typeof DropdownMenu>
export default meta

export const Default: StoryObj<typeof meta> = {
  parameters: {
    a11y: {
      // The open menu hides the page from assistive tech while it traps focus, so the hidden
      // trigger cannot be reached. axe only sees that it is focusable.
      config: { rules: [{ id: 'aria-hidden-focus', enabled: false }] },
    },
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Options' }))
    await userEvent.click(await screen.findByRole('menuitemcheckbox', { name: 'Show archived' }))
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull())
    await userEvent.click(canvas.getByRole('button', { name: 'Options' }))
    const item = await screen.findByRole('menuitemcheckbox', { name: 'Show archived' })
    await expect(item).toBeChecked()
    await waitFor(() => expect(screen.getByRole('menu').getAnimations()).toHaveLength(0))
  },
}
