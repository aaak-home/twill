import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent } from 'storybook/test'

import { Tabs, TabsContent, TabsList, TabsTrigger } from './tabs'

const meta = {
  title: 'Navigation/Tabs',
  component: Tabs,
  args: { defaultValue: 'overview' },
  render: (args) => (
    <Tabs {...args}>
      <TabsList label="Project">
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="issues">Issues</TabsTrigger>
        <TabsTrigger value="archive" disabled>
          Archive
        </TabsTrigger>
      </TabsList>
      <TabsContent value="overview">Overview of the project.</TabsContent>
      <TabsContent value="issues">Open issues.</TabsContent>
    </Tabs>
  ),
} satisfies Meta<typeof Tabs>
export default meta

export const Default: StoryObj<typeof meta> = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('tab', { name: 'Overview' }))
    await userEvent.keyboard('{ArrowRight}')
    await expect(canvas.getByRole('tab', { name: 'Issues' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    await expect(canvas.getByText('Open issues.')).toBeVisible()
  },
}

/** Tabs that do not fit go on to the next line. */
export const ManyTabs: StoryObj<typeof meta> = {
  args: { defaultValue: 'Overview' },
  render: (args) => (
    <div className="w-80">
      <Tabs {...args}>
        <TabsList label="Project">
          {['Overview', 'Activity', 'Settings', 'Members', 'Billing', 'Integrations'].map(
            (name) => (
              <TabsTrigger key={name} value={name}>
                {name}
              </TabsTrigger>
            ),
          )}
        </TabsList>
        <TabsContent value="Overview">Overview of the project.</TabsContent>
      </Tabs>
    </div>
  ),
  play: async ({ canvas }) => {
    const list = canvas.getByRole('tablist')
    await expect(list.scrollWidth).toBeLessThanOrEqual(list.clientWidth)
  },
}
