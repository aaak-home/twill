import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { expect, fn, screen, userEvent, waitFor } from 'storybook/test'

import { Glyph } from '../lib/glyph'
import { ProfileSwitcher } from './profile-switcher'
import { SearchTrigger } from './search-trigger'
import { Sidebar, type SidebarProps, SidebarToggle } from './sidebar'
import { Switch } from './switch'
import { SyncStatus } from './sync-status'
import { ThemeToggle } from './theme-toggle'

function App(props: SidebarProps) {
  const [open, setOpen] = useState(props.open)
  const [profile, setProfile] = useState('alex')
  const [page, setPage] = useState('#overview')
  const [challenge, setChallenge] = useState(false)
  return (
    <div className="flex min-h-screen bg-bg font-body text-fg-2">
      <Sidebar
        {...props}
        sections={props.sections.map((section) => ({
          label: section.label,
          links: section.links.map((link) =>
            Object.assign({}, link, { current: link.href === page }),
          ),
        }))}
        // Stands in for a router's Link, which changes the page without loading it.
        renderLink={({ href, onClick, children, ...link }) => (
          <a
            {...link}
            href={href}
            onClick={(event) => {
              event.preventDefault()
              setPage(href)
              onClick()
            }}
          >
            {children}
          </a>
        )}
        open={open}
        onOpenChange={setOpen}
        header={
          <ProfileSwitcher
            label="Family profiles"
            value={profile}
            onValueChange={setProfile}
            profiles={[
              { id: 'alex', name: 'Alex', detail: 'Grade 3' },
              { id: 'jordan', name: 'Jordan', detail: 'Grade 6' },
            ]}
          />
        }
        search={
          <SearchTrigger shortcut="Ctrl K" className="w-full [&_kbd]:ml-auto">
            Search or jump
          </SearchTrigger>
        }
        footer={
          <div className="grid gap-3">
            <Switch
              label="Challenge, +1 grade"
              checked={challenge}
              onCheckedChange={setChallenge}
              className="flex-row-reverse justify-between text-caption"
            />
            <div className="flex items-center justify-between">
              <SyncStatus state="synced" />
              <ThemeToggle theme="dark" onThemeChange={fn()} />
            </div>
          </div>
        }
      />
      <main className="flex min-w-0 flex-1 items-start gap-3 p-4">
        <SidebarToggle onClick={() => setOpen(true)} />
        <h1 className="m-0 text-title font-strong text-fg">Overview</h1>
      </main>
    </div>
  )
}

const meta = {
  title: 'Navigation/Sidebar',
  component: Sidebar,
  subcomponents: { SidebarToggle, ProfileSwitcher },
  parameters: { layout: 'fullscreen' },
  args: {
    open: false,
    onOpenChange: fn(),
    sections: [
      {
        label: 'Workspace',
        links: [
          { label: 'Overview', href: '#overview', icon: <Glyph name="menu" /> },
          {
            label: 'Practice',
            href: '#practice',
            icon: <Glyph name="play" />,
            count: 4,
            countLabel: '4 questions',
          },
          {
            label: 'Triage queue',
            href: '#triage',
            icon: <Glyph name="flag" />,
            count: 4,
            countLabel: '4 drafts to review',
            highlight: true,
          },
        ],
      },
      { label: 'System', links: [{ label: 'Design system', href: '#design-system' }] },
    ],
  },
  render: (args) => <App {...args} />,
} satisfies Meta<typeof Sidebar>
export default meta
type Story = StoryObj<typeof meta>

export const Desktop: Story = {
  globals: { viewport: { value: 'desktop' } },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: 'Overview' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    await expect(canvas.queryByRole('button', { name: 'Open menu' })).toBeNull()

    await userEvent.click(canvas.getByRole('button', { name: /^Alex/ }))
    await userEvent.click(await screen.findByRole('menuitemradio', { name: /^Jordan/ }))
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull())
    await expect(canvas.getByRole('button', { name: /^Jordan/ })).toBeVisible()
  },
}

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile1' } },
  play: async ({ canvas }) => {
    const toggle = canvas.getByRole('button', { name: 'Open menu' })
    await expect(canvas.queryByRole('link')).toBeNull()

    await userEvent.click(toggle)
    await expect(await screen.findByRole('dialog', { name: 'Main' })).toBeVisible()
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    await expect(toggle).toHaveFocus()

    // Following a link closes it too.
    await userEvent.click(toggle)
    await userEvent.click(await screen.findByRole('link', { name: /^Triage queue/ }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    await userEvent.click(toggle)
    await expect(await screen.findByRole('link', { name: /^Triage queue/ })).toHaveAttribute(
      'aria-current',
      'page',
    )
  },
}
