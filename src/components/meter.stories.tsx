import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'

import { Meter } from './meter'

const meta = {
  title: 'Status/Meter',
  component: Meter,
  args: { label: 'Budget', value: 9.5, max: 20, valueText: '$9.50 / $20.00' },
  decorators: [
    (Story) => (
      <div className="max-w-sm">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Meter>
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ canvas }) => {
    const meter = canvas.getByRole('meter', { name: 'Budget' })
    await expect(meter).toHaveAttribute('aria-valuetext', '$9.50 / $20.00')
    await expect(meter).toHaveAttribute('aria-valuenow', '9.5')
  },
}

const thresholds = { warn: 0.75, danger: 0.9 }

/** The bar changes at 75% and 90%. The text carries the same numbers. */
export const Thresholds: Story = {
  render: () => (
    <div className="grid gap-5">
      <Meter
        label="Budget"
        value={14.2}
        max={20}
        valueText="$14.20 / $20.00"
        thresholds={thresholds}
      />
      <Meter
        label="Budget"
        value={15}
        max={20}
        valueText="$15.00 / $20.00"
        thresholds={thresholds}
      />
      <Meter
        label="Budget"
        value={22}
        max={20}
        valueText="$22.00 / $20.00"
        thresholds={thresholds}
      />
    </div>
  ),
  play: async ({ canvas }) => {
    const fills = canvas
      .getAllByRole('meter')
      .map((meter) => getComputedStyle(meter.firstElementChild!).backgroundColor)
    await expect(new Set(fills).size).toBe(3)
    // Past the limit, the reported value stays inside the scale and the text tells the truth.
    await expect(canvas.getAllByRole('meter')[2]).toHaveAttribute('aria-valuenow', '20')
  },
}

/** A score on a scale with named levels. */
export const Levels: Story = {
  args: {
    label: 'Maturity score',
    value: 44,
    max: 100,
    valueText: '44 points, level 3',
    marks: [
      { value: 5, label: 'L1' },
      { value: 19, label: 'L2' },
      { value: 36, label: 'L3' },
      { value: 60, label: 'L4' },
      { value: 100, label: 'L5' },
    ],
  },
}

/** Without `valueText`, the text still says how far past the limit it is. */
export const OverLimit: Story = {
  args: {
    value: 130,
    max: 100,
    valueText: undefined,
    marks: [
      { value: 0, label: 'Start' },
      { value: 50, label: 'Halfway' },
    ],
  },
  play: async ({ canvas }) => {
    const meter = canvas.getByRole('meter')
    await expect(meter).toHaveAttribute('aria-valuetext', '130%')
    const scale = meter.getBoundingClientRect()
    const label = canvas.getByText('Halfway').getBoundingClientRect()
    const middle = scale.left + scale.width / 2
    await expect(Math.abs((label.left + label.right) / 2 - middle)).toBeLessThan(1)
    await expect(canvas.getByText('Start').getBoundingClientRect().left).toBe(scale.left)
  },
}
