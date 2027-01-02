import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'

import { Button } from './button'
import { EmptyState } from './empty-state'
import { Icon, type IconName } from './icon'
import { PageHeader } from './page-header'
import { Skeleton } from './skeleton'
import { Status } from './status'
import { Table, TableCell, TableRow } from './table'

/** Table, PageHeader and Icon. */
const meta = { title: 'Containers/Page parts' } satisfies Meta
export default meta

export const Header: StoryObj = {
  render: () => (
    <PageHeader
      title="Review queue"
      description="Approve or reject each draft."
      meta="3 drafts waiting"
      actions={<Button variant="primary">Generate</Button>}
    />
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { level: 1 })).toHaveTextContent('Review queue')
  },
}

const columns = [
  { id: 'date', label: 'Date' },
  { id: 'status', label: 'Status' },
  { id: 'value', label: 'Value', align: 'end' as const },
  { id: 'actions', label: 'Actions', hideLabel: true },
]

export const Rows: StoryObj = {
  render: () => (
    // `empty` can always be set: it only shows when there are no rows.
    <Table label="Official scores" showLabel columns={columns} empty="No scores yet">
      {['112', '98'].map((value, position) => (
        <TableRow key={value}>
          <TableCell header>{`2026-0${position + 1}-12`}</TableCell>
          <TableCell>
            <Status tone="success">Confirmed</Status>
          </TableCell>
          <TableCell align="end">{value}</TableCell>
          <TableCell align="end">
            <Button variant="subtle">Remove</Button>
          </TableCell>
        </TableRow>
      ))}
    </Table>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('table', { name: 'Official scores' })).toBeVisible()
    await expect(canvas.getByRole('columnheader', { name: 'Actions' })).toBeInTheDocument()
    // In a narrow place the table scrolls, and nothing sticks out of it.
    const table = canvas.getByRole('region', { name: 'Official scores' })
    await expect(getComputedStyle(table).position).toBe('relative')
    await expect(canvas.getByRole('row', { name: /^2026-01-12 Confirmed 112/ })).toBeVisible()
  },
}

export const EmptyTable: StoryObj = {
  render: () => (
    <Table
      label="Official scores"
      columns={columns}
      empty={<EmptyState title="No scores yet" description="Upload a report." />}
    />
  ),
}

const names: IconName[] = [
  'search',
  'menu',
  'close',
  'check',
  'chevronDown',
  'minus',
  'up',
  'down',
  'right',
  'grip',
  'flag',
  'strike',
  'undo',
  'speaker',
  'play',
  'pause',
  'sun',
  'moon',
  'sparkle',
]

export const Icons: StoryObj = {
  render: () => (
    <ul className="m-0 flex list-none flex-wrap gap-4 p-0 text-label text-muted">
      {names.map((name) => (
        <li key={name} className="grid w-20 justify-items-center gap-1.5">
          <Icon name={name} className="text-fg" />
          {name}
        </li>
      ))}
    </ul>
  ),
}

export const LoadingTable: StoryObj = {
  render: () => <Table label="Official scores" columns={columns} loading empty="No scores yet" />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('region')).toHaveAttribute('aria-busy', 'true')
    await expect(canvas.getByText('Loading…')).toBeInTheDocument()
    await expect(canvas.queryByText('No scores yet')).toBeNull()
  },
}

export const Placeholders: StoryObj = {
  render: () => (
    <div className="grid max-w-xs gap-2" aria-busy="true">
      <Skeleton className="h-6 w-2/3" />
      <Skeleton />
      <Skeleton className="w-4/5" />
    </div>
  ),
}
