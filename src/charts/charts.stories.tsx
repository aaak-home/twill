import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent, waitFor } from 'storybook/test'

import { Badge } from '../components/badge'
import {
  AreaChart,
  BarChart,
  LineChart,
  QuadrantChart,
  RadarChart,
  StatTile,
  WaffleChart,
} from './index'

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
    const toggle = canvas.getByRole('button', { name: /^Table: / })
    await userEvent.click(toggle)
    await expect(canvas.getByRole('row', { name: 'Jan 42 30 4' })).toBeVisible()
    await userEvent.click(toggle)
  },
}

const scores = [
  {
    term: 'Fall',
    average: 100,
    low: 100,
    high: 119,
    estimate: 104,
    from: 98,
    to: 110,
    official: null,
  },
  {
    term: 'Winter',
    average: 100,
    low: 100,
    high: 119,
    estimate: 111,
    from: 105,
    to: 117,
    official: null,
  },
  {
    term: 'Spring',
    average: 100,
    low: 100,
    high: 119,
    estimate: null,
    from: null,
    to: null,
    official: 114,
  },
]

/** A band, error ranges, a reference line, marks without a line and a fixed scale. */
export const LineWithRanges: Story = {
  args: {
    title: 'Estimated score',
    index: 'term',
    data: scores,
    series: [
      { key: 'estimate', label: 'Estimated', range: ['from', 'to'] },
      { key: 'official', label: 'Official', mark: 'point' },
      { key: 'average', label: 'National average', reference: true },
    ],
    band: { range: ['low', 'high'], label: '50th–90th percentile' },
    domain: [40, 160],
    ticks: [40, 70, 100, 130, 160],
    showPoints: true,
  },
  play: async ({ canvas, canvasElement }) => {
    await waitFor(() =>
      expect(canvasElement.querySelectorAll('.recharts-errorBar line')).toHaveLength(6),
    )
    await expect(canvasElement.querySelectorAll('.recharts-area-area')).toHaveLength(1)
    await expect(canvas.getByText('160')).toBeVisible()
    const toggle = canvas.getByRole('button', { name: /^Table: / })
    await userEvent.click(toggle)
    await expect(canvas.getByRole('row', { name: 'Fall 104 (98–110) – 100 100–119' })).toBeVisible()
    await expect(canvas.getByRole('row', { name: 'Spring – 114 100 100–119' })).toBeVisible()
    await userEvent.click(toggle)
  },
}

/** A value with no neighbour has no line, so it gets a mark. */
export const SinglePoint: Story = {
  args: { data: data.slice(0, 1), series: [{ key: 'opened', label: 'Opened' }] },
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(canvasElement.querySelectorAll('circle')).toHaveLength(1))
  },
}

export const TableView: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: /^Table: / }))
  },
}

export const Area: Story = {
  render: (args) => <AreaChart {...args} series={args.series.slice(0, 1)} />,
}
export const GroupedBars: Story = { render: (args) => <BarChart {...args} /> }
export const StackedBars: Story = { render: (args) => <BarChart {...args} stacked /> }

export const HorizontalStackedBars: Story = {
  args: {
    title: 'How changes were merged',
    description: 'Sample data, share of merged changes',
    index: 'factory',
    data: [
      { factory: 'billing-api', auto: 78, guarded: 17, human: 5 },
      { factory: 'core-platform', auto: 68, guarded: 24, human: 8 },
      { factory: 'web-portal', auto: 59, guarded: 28, human: 13 },
    ],
    series: [
      { key: 'auto', label: 'No human touch' },
      { key: 'guarded', label: 'Self-repaired' },
      { key: 'human', label: 'Needed a person' },
    ],
    formatValue: (value) => `${value}%`,
  },
  render: (args) => <BarChart {...args} stacked horizontal />,
}

export const Radar: Story = {
  args: {
    title: 'Readiness by pillar',
    index: 'pillar',
    data: [
      { pillar: 'Style', level: 5 },
      { pillar: 'Build', level: 4 },
      { pillar: 'Testing', level: 2 },
      { pillar: 'Docs', level: 4 },
      { pillar: 'Environment', level: 3 },
      { pillar: 'Code quality', level: 4 },
      { pillar: 'Observability', level: 1 },
      { pillar: 'Security', level: 4 },
    ],
    series: [{ key: 'level', label: 'billing-api' }],
  },
  render: (args) => (
    <RadarChart {...args} max={5} references={[{ label: 'Level 3 floor', value: 3 }]} />
  ),
  play: async ({ canvas, canvasElement }) => {
    await waitFor(() => expect(canvasElement.querySelectorAll('.recharts-radar')).toHaveLength(2))
    const toggle = canvas.getByRole('button', { name: /^Table: / })
    await userEvent.click(toggle)
    await expect(canvas.getByRole('row', { name: 'Testing 2 3' })).toBeVisible()
    await userEvent.click(toggle)
  },
}

const onSelectRepository = fn()

export const Waffle: Story = {
  render: () => (
    <div className="max-w-sm">
      <WaffleChart
        title="Repositories at level 3 or above"
        items={Array.from({ length: 50 }, (_, position) => ({
          id: `repo-${position + 1}`,
          label: `repo-${position + 1}`,
          detail: position < 40 ? 'Level 3' : 'Level 2',
          included: position < 40,
        }))}
        includedLabel="Level 3 or above"
        excludedLabel="Below level 3"
        onSelect={onSelectRepository}
      />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText('40 / 50')).toBeVisible()
    await userEvent.tab()
    await userEvent.keyboard('{ArrowDown}{ArrowRight}')
    await expect(canvas.getByRole('button', { name: /^repo-12,/ })).toHaveFocus()
    await expect(canvas.getByText('repo-12, Level 3')).toBeVisible()
    await userEvent.keyboard('{Enter}')
    await expect(onSelectRepository).toHaveBeenCalledWith('repo-12')
  },
}

export const StatTiles: Story = {
  render: () => (
    <div className="grid grid-cols-2 gap-4">
      <StatTile
        label="Issues closed"
        tag={
          <Badge variant="soft" tone="warn">
            Estimated
          </Badge>
        }
        value="1,284"
        delta={{ amount: 4.2, text: '+4.2%', period: 'vs last month' }}
        trend={data.map((datum) => datum.closed)}
      />
      <StatTile
        label="Median response"
        value="3.1 h"
        hint="Target 4 h"
        delta={{ amount: 12, text: '+12%', period: 'vs last month', lowerIsBetter: true }}
      />
    </div>
  ),
}

const onSelectPoint = fn()

export const Quadrants: Story = {
  render: () => (
    <QuadrantChart
      title="Speed and accuracy"
      description="Sample data, one mark per question"
      points={[
        { id: 'Q-104', label: 'Paper folding', x: 4, y: 16 },
        { id: 'Q-108', label: 'Number series', x: 96, y: 20 },
        { id: 'Q-101', label: 'Verbal analogies', x: 18, y: 92 },
        { id: 'Q-121', label: 'Figure matrices', x: 250, y: 82 },
      ]}
      x={{ label: 'Seconds per question', max: 120, split: 50, format: (value) => `${value} s` }}
      y={{ label: 'Accuracy', max: 100, split: 50, format: (value) => `${value}%` }}
      quadrants={{
        topLeft: { label: 'Fluent', tone: 'success' },
        topRight: { label: 'Careful', tone: 'info' },
        bottomLeft: { label: 'Fast guess', tone: 'danger' },
        bottomRight: { label: 'Slow struggle', tone: 'warn' },
      }}
      onSelect={onSelectPoint}
    />
  ),
  play: async ({ canvas }) => {
    const first = canvas.getByRole('button', { name: 'Paper folding, Fast guess, 4 s, 16%' })
    first.focus()
    await userEvent.keyboard('{ArrowRight}')
    await expect(canvas.getByRole('button', { name: /^Verbal analogies, Fluent/ })).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await expect(onSelectPoint).toHaveBeenCalledWith('Q-101')

    const toggle = canvas.getByRole('button', { name: /^Table: / })
    await userEvent.click(toggle)
    await expect(
      canvas.getByRole('row', { name: 'Figure matrices Careful 250 s 82%' }),
    ).toBeVisible()
    await userEvent.click(toggle)
  },
}

export const NoData: Story = {
  args: { data: [] },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('No data')).toBeVisible()
    await expect(canvas.queryByRole('button')).toBeNull()
  },
}

export const Loading: Story = {
  args: { data: [], loading: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('figure')).toHaveAttribute('aria-busy', 'true')
    await expect(canvas.queryByText('No data')).toBeNull()
  },
}

/** Without `onSelect` the marks can still be read with the keyboard, but are not buttons. */
export const ReadOnlyMarks: Story = {
  render: () => (
    <div className="grid max-w-xs gap-8">
      <WaffleChart
        title="Repositories"
        items={[
          { id: '1', label: 'billing-api', included: true },
          { id: '2', label: 'web-portal', included: false },
        ]}
        includedLabel="Ready"
        excludedLabel="Not ready"
      />
      <QuadrantChart
        title="Speed and accuracy"
        points={[{ id: 'Q-104', label: 'Paper folding', x: 4, y: 16 }]}
        x={{ label: 'Seconds', max: 120, split: 50 }}
        y={{ label: 'Accuracy', max: 100, split: 50 }}
        quadrants={{
          topLeft: { label: 'Fluent' },
          topRight: { label: 'Careful' },
          bottomLeft: { label: 'Fast guess' },
          bottomRight: { label: 'Slow' },
        }}
      />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.queryAllByRole('button')).toHaveLength(1) // the table switch
    await userEvent.tab()
    await expect(canvas.getByRole('img', { name: 'billing-api, Ready' })).toHaveFocus()
    await userEvent.keyboard('{ArrowRight}')
    await expect(canvas.getByRole('img', { name: 'web-portal, Not ready' })).toHaveFocus()
    await expect(canvas.getByRole('img', { name: /^Paper folding/ })).toBeVisible()
  },
}
