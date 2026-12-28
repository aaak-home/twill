import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, screen, userEvent, waitFor } from 'storybook/test'

import { Button } from './button'
import { DiffBlock } from './diff-block'
import { Drawer, DrawerContent, DrawerTrigger } from './drawer'
import { Status } from './status'
import { Timeline } from './timeline'

const meta = {
  title: 'Overlays/Drawer',
  component: DrawerContent,
  args: { title: 'Refactor proration for mid-cycle downgrades' },
  render: (args) => (
    <Drawer>
      <DrawerTrigger asChild>
        <Button>Inspect run</Button>
      </DrawerTrigger>
      <DrawerContent
        {...args}
        eyebrow={
          <>
            <span className="font-mono">PROJ-139</span>
            <Status tone="warn" pill>
              Waiting on you
            </Status>
          </>
        }
        footer={
          <>
            <Button variant="primary">Approve</Button>
            <Button>Request changes</Button>
            <Button variant="danger">Reject</Button>
          </>
        }
      >
        <div className="grid gap-6">
          <DiffBlock
            label="src/proration.ts"
            code={
              '@@ -42,3 +42,4 @@\n const days = daysLeft(period)\n-return price * days\n+const credit = price * (days / period.length)\n+return round(credit)'
            }
          />
          <Timeline
            label="Recent activity"
            items={[
              { id: '1', time: '14:02', title: 'Workspace ready', tone: 'success' },
              { id: '2', time: '14:08', title: 'Checks passed', tone: 'success' },
              { id: '3', time: 'Now', title: 'Waiting for review', tone: 'warn' },
            ]}
          />
        </div>
      </DrawerContent>
    </Drawer>
  ),
} satisfies Meta<typeof DrawerContent>
export default meta

export const Default: StoryObj<typeof meta> = {
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole('button', { name: 'Inspect run' })
    await userEvent.click(trigger)
    await screen.findByRole('dialog', { name: 'Refactor proration for mid-cycle downgrades' })
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    await expect(trigger).toHaveFocus()
    await userEvent.click(trigger)
    await waitFor(() => expect(screen.getByRole('dialog').getAnimations()).toHaveLength(0))
  },
}
