import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, waitFor } from 'storybook/test'

import { AreaChart, BarChart, LineChart, StatTile } from './index'

const data = [
  { month: 'Jan', opened: 42, closed: 30, reopened: 4 },
  { month: 'Feb', opened: 51, closed: 44, reopened: 6 },
  { month: 'Mar', opened: 48, closed: 52, reopened: 5 },
  { month: 'Apr', opened: 63, closed: 55, reopened: 9 },
  { month: 'May', opened: 58, closed: 67, reopened: 7 },
  { month: 'Jun', opened: 70, closed: 72, reopened: 8 },
]

/** Sample data. Every chart has a table view, a legend for two or more series, and a tooltip. */
const meta = {
  title: 'Charts/Charts',
  component: LineChart,
  args: {
    title: 'Issues per month',
    description: 'Sample data',
    data,
    index: 'month',
    series: [
      { key: 'opened', label: 'Opened' },
      { key: 'closed', label: 'Closed' },
      { key: 'reopened', label: 'Reopened' },
    ],
  },
  decorators: [
    (Story) => (
      <div className="max-w-2xl">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof LineChart>
export default meta
type Story = StoryObj<typeof meta>

export const Line: Story = {
  play: async ({ canvas, canvasElement }) => {
    await waitFor(() =>
      expect(canvasElement.querySelectorAll('.recharts-line-curve')).toHaveLength(3),
    )
    const toggle = canvas.getByRole('button', { name: 'Table' })
    await userEvent.click(toggle)
    await expect(canvas.getByRole('row', { name: 'Jan 42 30 4' })).toBeVisible()
    await userEvent.click(toggle)
  },
}

export const TableView: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Table' }))
  },
}

export const Area: Story = {
  render: (args) => <AreaChart {...args} series={args.series.slice(0, 1)} />,
}
export const GroupedBars: Story = { render: (args) => <BarChart {...args} /> }
export const StackedBars: Story = { render: (args) => <BarChart {...args} stacked /> }

export const StatTiles: Story = {
  render: () => (
    <div className="grid grid-cols-2 gap-4">
      <StatTile
        label="Issues closed"
        value="1,284"
        delta={{ amount: 4.2, text: '+4.2%', period: 'vs last month' }}
        trend={data.map((datum) => datum.closed)}
      />
      <StatTile
        label="Median response"
        value="3.1 h"
        delta={{ amount: 12, text: '+12%', period: 'vs last month', lowerIsBetter: true }}
      />
    </div>
  ),
}
