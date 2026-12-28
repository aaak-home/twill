import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, screen, userEvent, waitFor } from 'storybook/test'

import { Button } from './button'
import { ToastProvider, useToast } from './toast'

function Example({ onUndo }: { onUndo: () => void }) {
  const toast = useToast()
  return (
    <div className="flex gap-2">
      <Button
        onClick={() =>
          toast({
            title: 'PROJ-139 approved',
            description: 'Moved to implementation.',
            action: { label: 'Undo', onClick: onUndo },
          })
        }
      >
        Approve
      </Button>
      <Button
        variant="danger"
        onClick={() => toast({ title: 'PROJ-139 rejected', tone: 'danger' })}
      >
        Reject
      </Button>
    </div>
  )
}

const meta = {
  title: 'Overlays/Toast',
  component: Example,
  args: { onUndo: fn() },
  decorators: [
    (Story) => (
      <ToastProvider>
        <Story />
      </ToastProvider>
    ),
  ],
} satisfies Meta<typeof Example>
export default meta

export const Default: StoryObj<typeof meta> = {
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Approve' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Undo' }))
    await expect(args.onUndo).toHaveBeenCalledOnce()
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Undo' })).toBeNull())
    await userEvent.click(canvas.getByRole('button', { name: 'Approve' }))
    await userEvent.click(canvas.getByRole('button', { name: 'Reject' }))
    await waitFor(() => expect(screen.getAllByRole('button', { name: 'Dismiss' })).toHaveLength(2))
    await waitFor(() =>
      expect(document.getAnimations().filter((a) => a.playState === 'running')).toHaveLength(0),
    )
  },
}
