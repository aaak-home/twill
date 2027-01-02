import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { expect, userEvent } from 'storybook/test'

import { Avatar } from './avatar'
import { Breadcrumbs } from './breadcrumbs'
import { Kbd } from './kbd'
import { ThemeToggle } from './theme-toggle'

/** Avatar, Breadcrumbs, Kbd and ThemeToggle. */
const meta = { title: 'Foundations/Small parts' } satisfies Meta
export default meta

export const Avatars: StoryObj = {
  render: () => (
    <div className="flex items-center gap-2 text-caption text-fg">
      <Avatar name="Alex" /> Alex
      <Avatar name="Jordan" size="large" /> Jordan
    </div>
  ),
}

export const BreadcrumbTrail: StoryObj = {
  render: () => (
    <Breadcrumbs
      items={[{ label: 'Testra', href: '#home' }, { label: 'Alex' }, { label: 'Overview' }]}
    />
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Overview')).toHaveAttribute('aria-current', 'page')
  },
}

export const Keys: StoryObj = {
  render: () => (
    <div className="flex items-center gap-1 text-caption text-muted">
      <Kbd>⌘</Kbd>
      <Kbd>K</Kbd> opens the palette, <Kbd>Esc</Kbd> closes it
    </div>
  ),
}

export const Theme: StoryObj = {
  render: function Render() {
    const [theme, setTheme] = useState<'dark' | 'light'>('dark')
    return <ThemeToggle theme={theme} onThemeChange={setTheme} />
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Use light theme' }))
    await expect(canvas.getByRole('button', { name: 'Use dark theme' })).toBeVisible()
  },
}

/** Every level shortens, so that the current page is always readable. */
export const LongBreadcrumbs: StoryObj = {
  render: () => (
    <div className="w-80">
      <Breadcrumbs
        items={[
          { label: 'Home', href: '#home' },
          { label: 'A section with a long name that somebody typed in', href: '#section' },
          { label: 'Overview' },
        ]}
      />
    </div>
  ),
  play: async ({ canvas }) => {
    const nav = canvas.getByRole('navigation')
    const current = canvas.getByText('Overview')
    // Measured without rounding: a cut of half a pixel already draws an ellipsis.
    const text = document.createRange()
    text.selectNodeContents(current)
    await expect(text.getBoundingClientRect().width).toBeLessThanOrEqual(
      current.getBoundingClientRect().width,
    )
    await expect(nav.scrollWidth).toBeLessThanOrEqual(nav.clientWidth)
  },
}
