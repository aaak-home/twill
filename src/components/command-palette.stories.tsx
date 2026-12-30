import type { Meta, StoryObj } from '@storybook/react-vite'
import { useEffect, useState } from 'react'
import { expect, fn, screen, userEvent, waitFor } from 'storybook/test'

import { Glyph } from '../lib/glyph'
import { CommandPalette, type CommandPaletteProps } from './command-palette'
import { SearchTrigger } from './search-trigger'

function Demo(props: CommandPaletteProps) {
  const [open, setOpen] = useState(props.open)
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setOpen((current) => !current)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])
  return (
    <>
      <SearchTrigger shortcut="Ctrl K" onClick={() => setOpen(true)}>
        Search or jump
      </SearchTrigger>
      <CommandPalette {...props} open={open} onOpenChange={setOpen} />
    </>
  )
}

const onOverview = fn()
const onTheme = fn()

const meta = {
  title: 'Overlays/CommandPalette',
  component: CommandPalette,
  args: {
    open: false,
    onOpenChange: fn(),
    commands: [
      { id: 'overview', label: 'Go to Overview', shortcut: ['G', 'O'], onSelect: onOverview },
      { id: 'review', label: 'Go to Review', shortcut: ['G', 'R'], onSelect: fn() },
      {
        id: 'theme',
        label: 'Use light theme',
        icon: <Glyph name="sun" />,
        keywords: 'dark mode',
        onSelect: onTheme,
      },
    ],
  },
  render: (args) => <Demo {...args} />,
} satisfies Meta<typeof CommandPalette>
export default meta
type Story = StoryObj<typeof meta>

export const Open: Story = {
  args: { open: true },
  play: async () => {
    await expect(await screen.findByRole('combobox')).toHaveFocus()
  },
}

export const Empty: Story = {
  args: { open: true },
  play: async () => {
    await userEvent.type(await screen.findByRole('combobox'), 'zzz')
    // The palette fades in, so its first frame is transparent.
    await waitFor(() => expect(screen.getByText('No matching commands')).toBeVisible())
    await userEvent.keyboard('{Enter}')
    await expect(screen.getByRole('dialog')).toBeVisible()
  },
}

export const Keyboard: Story = {
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole('button', { name: /^Search or jump/ })
    trigger.focus()
    await userEvent.keyboard('{Control>}k{/Control}')
    await screen.findByRole('combobox')

    // Up from the first command wraps to the last one.
    await userEvent.keyboard('{ArrowUp}')
    await expect(screen.getByRole('option', { selected: true })).toHaveTextContent(
      'Use light theme',
    )
    await userEvent.keyboard('{ArrowDown}{Enter}')
    await expect(onOverview).toHaveBeenCalledOnce()
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    await expect(trigger).toHaveFocus()

    await userEvent.click(trigger)
    await userEvent.type(await screen.findByRole('combobox'), 'mode dark{Enter}')
    await expect(onTheme).toHaveBeenCalledOnce()
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  },
}
