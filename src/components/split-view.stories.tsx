import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { expect, userEvent } from 'storybook/test'

import { Badge } from './badge'
import { EmptyState } from './empty-state'
import { ItemList } from './item-list'
import { SplitView } from './split-view'

const items = [
  {
    id: 'TST-204',
    reference: 'TST-204',
    title: 'Verbal classification',
    description: 'Which word belongs with the group?',
    meta: <Badge variant="soft">Grade 3</Badge>,
  },
  { id: 'TST-205', reference: 'TST-205', title: 'Figure matrices', meta: 'Yesterday' },
  { id: 'TST-206', title: 'Number puzzles' },
]

function Inbox({
  rows = items,
  loading,
  className,
}: {
  rows?: typeof items
  loading?: boolean
  className?: string
}) {
  const [selected, setSelected] = useState(rows[0]?.id ?? null)
  return (
    <SplitView
      className={className}
      listLabel="Drafts"
      list={
        <ItemList
          label="Drafts"
          items={rows}
          loading={loading}
          selected={selected}
          onSelect={setSelected}
          empty={<EmptyState title="Inbox zero" />}
        />
      }
      detailLabel="Draft"
      detail={
        <h2 className="m-0 p-6 text-title font-strong text-fg">
          {rows.find((row) => row.id === selected)?.title ?? 'Nothing selected'}
        </h2>
      }
    />
  )
}

/** A list and the item chosen in it. */
const meta = {
  title: 'Containers/SplitView',
  component: Inbox,
  subcomponents: { SplitView, ItemList },
  args: { className: 'h-80' },
} satisfies Meta<typeof Inbox>
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ canvas }) => {
    const row = canvas.getByRole('button', { name: /Figure matrices/ })
    await userEvent.click(row)
    await expect(row).toHaveAttribute('aria-current', 'true')
    await expect(canvas.getByRole('heading')).toHaveTextContent('Figure matrices')
  },
}
export const Narrow: Story = { args: { className: 'h-96 max-w-sm' } }
export const Empty: Story = { args: { rows: [] } }
export const Loading: Story = {
  args: { rows: [], loading: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('list', { name: 'Drafts' })).toHaveAttribute('aria-busy', 'true')
    await expect(canvas.queryByText('Inbox zero')).toBeNull()
  },
}
