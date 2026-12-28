import type { Meta, StoryObj } from '@storybook/react-vite'
import { NuqsTestingAdapter, type OnUrlUpdateFunction } from 'nuqs/adapters/testing'
import { expect, fn, screen, userEvent, waitFor } from 'storybook/test'

import {
  QueryFilterPills,
  QuerySearchInput,
  QuerySegmentedControl,
  QuerySelect,
  QueryTabs,
} from './index'

interface ExampleProps {
  searchParams: string
  onUrlUpdate: OnUrlUpdateFunction
}

function Example({ searchParams, onUrlUpdate }: ExampleProps) {
  return (
    <NuqsTestingAdapter searchParams={searchParams} onUrlUpdate={onUrlUpdate} hasMemory>
      <div className="grid max-w-lg gap-6">
        <QuerySearchInput param="q" label="Search issues" placeholder="Search issues" />
        <QueryFilterPills
          param="status"
          label="Status"
          options={[
            { value: 'backlog', label: 'Backlog' },
            { value: 'started', label: 'In progress' },
          ]}
        />
        <QuerySelect
          param="sort"
          label="Sort by"
          defaultValue="newest"
          options={[
            { value: 'newest', label: 'Newest' },
            { value: 'priority', label: 'Priority' },
          ]}
        />
        <QuerySegmentedControl
          param="view"
          label="Layout"
          defaultValue="floor"
          options={[
            { value: 'floor', label: 'Floor' },
            { value: 'table', label: 'Table' },
          ]}
        />
        <QueryTabs
          param="tab"
          label="View"
          items={[
            { value: 'list', label: 'List', content: 'Issues as a list.' },
            { value: 'board', label: 'Board', content: 'Issues on a board.' },
          ]}
        />
      </div>
    </NuqsTestingAdapter>
  )
}

/** Controls that keep their state in the URL. Wrap your app in a nuqs adapter first. */
const meta = {
  title: 'URL state/nuqs controls',
  component: Example,
  args: { searchParams: '', onUrlUpdate: fn() },
} satisfies Meta<typeof Example>
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ args, canvas }) => {
    const query = () => fn(args.onUrlUpdate).mock.lastCall?.[0].queryString
    await userEvent.click(canvas.getByRole('tab', { name: 'Board' }))
    await waitFor(() => expect(query()).toBe('?tab=board'))
    await userEvent.click(canvas.getByRole('button', { name: 'Backlog' }))
    await userEvent.click(canvas.getByRole('button', { name: 'In progress' }))
    await waitFor(() => expect(query()).toBe('?tab=board&status=backlog,started'))
    await userEvent.type(canvas.getByRole('searchbox'), 'login')
    await expect(canvas.getByRole('searchbox')).toHaveValue('login')
    await waitFor(() => expect(query()).toContain('q=login'))
    await userEvent.clear(canvas.getByRole('searchbox'))
    await waitFor(() => expect(query()).not.toContain('q='))
    await userEvent.click(canvas.getByRole('combobox', { name: 'Sort by' }))
    await userEvent.click(await screen.findByRole('option', { name: 'Priority' }))
    await waitFor(() => expect(query()).toContain('sort=priority'))
    await waitFor(() => expect(screen.queryByRole('listbox')).toBeNull())
    await userEvent.click(canvas.getByRole('radio', { name: 'Table' }))
    await waitFor(() => expect(query()).toContain('view=table'))
    await userEvent.click(canvas.getByRole('radio', { name: 'Floor' }))
    await waitFor(() => expect(query()).not.toContain('view='))
  },
}

export const RestoredFromUrl: Story = {
  args: { searchParams: '?q=login&status=started&sort=priority&tab=board' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('searchbox')).toHaveValue('login')
    await expect(canvas.getByRole('button', { name: 'In progress' })).toBePressed()
    await expect(canvas.getByRole('combobox', { name: 'Sort by' })).toHaveTextContent('Priority')
    await expect(canvas.getByText('Issues on a board.')).toBeVisible()
  },
}

export const UnknownValuesFallBack: Story = {
  args: { searchParams: '?status=nope&sort=nope&tab=nope' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('combobox', { name: 'Sort by' })).toHaveTextContent('Newest')
    await expect(canvas.getByText('Issues as a list.')).toBeVisible()
  },
}
