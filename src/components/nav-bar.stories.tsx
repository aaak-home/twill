import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent } from 'storybook/test'

import { Button } from './button'
import { NavBar } from './nav-bar'
import { SearchTrigger } from './search-trigger'

const meta = {
  title: 'Navigation/NavBar',
  component: NavBar,
  parameters: { layout: 'fullscreen' },
  args: {
    brandHref: '#',
    links: [
      { label: 'Product', href: '#product', current: true },
      { label: 'Pricing', href: '#pricing' },
      { label: 'Changelog', href: '#changelog' },
    ],
    actions: (
      <>
        <SearchTrigger shortcut="/" />
        <Button href="#login">Log in</Button>
        <Button variant="primary" href="#signup">
          Sign up
        </Button>
      </>
    ),
  },
} satisfies Meta<typeof NavBar>
export default meta
type Story = StoryObj<typeof meta>

export const Desktop: Story = { globals: { viewport: { value: undefined } } }

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile1' } },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('link', { name: 'Pricing' })).toBeNull()
    await userEvent.click(canvas.getByRole('button', { name: 'Open menu' }))
    await expect(canvas.getByRole('link', { name: 'Pricing' })).toBeVisible()
    await userEvent.keyboard('{Escape}')
    await expect(canvas.queryByRole('link', { name: 'Pricing' })).toBeNull()
    await expect(canvas.getByRole('button', { name: 'Open menu' })).toHaveFocus()
    await userEvent.keyboard('{Enter}')
  },
}
