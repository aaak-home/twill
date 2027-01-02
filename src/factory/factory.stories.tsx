import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { expect, fn, userEvent, waitFor } from 'storybook/test'

import { Badge } from '../components/badge'
import { Button } from '../components/button'
import {
  type BoardColumn,
  Elapsed,
  ExceptionStrip,
  FlowBar,
  FlowBoard,
  formatDuration,
  Remaining,
  RunCard,
  type RunCardProps,
  type Stage,
  StageStepper,
} from './index'

const minute = 60_000
const now = Date.now()
const ago = (minutes: number) => now - minutes * minute

const blueprint = [
  { id: 'prd', label: 'prd' },
  { id: 'tech_spec', label: 'tech_spec' },
  { id: 'spec_review', label: 'spec_review', kind: 'gate' },
  { id: 'implementation', label: 'implementation' },
  { id: 'review', label: 'review', kind: 'gate' },
  { id: 'shepherding', label: 'shepherding', kind: 'loop' },
] as const satisfies readonly Omit<Stage, 'state'>[]

function stagesAt(position: number, state: Stage['state']): Stage[] {
  return blueprint.map((stage, at) =>
    Object.assign({}, stage, {
      state: at < position ? ('done' as const) : at === position ? state : ('upcoming' as const),
    }),
  )
}

interface SampleRun extends RunCardProps {
  station: string
  stage: string
  source: string
}

const runs: SampleRun[] = [
  {
    reference: 'PLAT-412',
    source: 'core-platform',
    title: 'Migrate the Redis rate limiter to a cluster-aware pool',
    station: 'intake',
    stage: 'prd',
    status: { tone: 'neutral', label: 'Queued 2m' },
    stages: stagesAt(0, 'upcoming'),
    budget: { used: 0, limit: 25 },
  },
  {
    reference: 'PROJ-142',
    source: 'billing-api',
    title: 'Add idempotency keys to the Stripe webhook handler',
    station: 'flight',
    stage: 'implementation',
    status: { tone: 'info', live: true, label: 'Running 6m' },
    stages: stagesAt(3, 'active'),
    budget: { used: 14.2, limit: 20 },
    subRuns: [
      { id: 'a', title: 'Ledger lookup', status: { tone: 'success', label: 'Done' } },
      { id: 'b', title: 'Handler', status: { tone: 'info', live: true, label: 'Running' } },
      { id: 'c', title: 'Replay tests', href: '#c', status: { tone: 'neutral', label: 'Queued' } },
    ],
  },
  {
    reference: 'AUTH-209',
    source: 'auth-service',
    title: 'Rotate JWKS signing keys with a 24h overlap window',
    station: 'flight',
    stage: 'implementation',
    status: { tone: 'info', live: true, label: 'Running 11m' },
    stages: stagesAt(3, 'active'),
    budget: { used: 16.8, limit: 20 },
  },
  {
    reference: 'PROJ-139',
    source: 'billing-api',
    title: 'Refactor the proration engine for mid-cycle seat downgrades and refunds',
    station: 'gate',
    stage: 'spec_review',
    status: {
      tone: 'warn',
      label: (
        <>
          Waiting <Elapsed since={ago(134)} />
        </>
      ),
    },
    stages: stagesAt(2, 'waiting'),
    budget: { used: 6.4, limit: 20 },
  },
  {
    reference: 'PLAT-398',
    source: 'core-platform',
    title: 'Add a circuit breaker to the event bus consumer',
    station: 'gate',
    stage: 'review',
    status: {
      tone: 'warn',
      label: (
        <>
          Waiting <Elapsed since={ago(65)} />
        </>
      ),
    },
    stages: stagesAt(4, 'waiting'),
    budget: { used: 18.4, limit: 20 },
  },
  {
    reference: 'PROJ-134',
    source: 'billing-api',
    title: 'Export a VAT breakdown for finance',
    station: 'shepherding',
    stage: 'shepherding',
    status: { tone: 'info', live: true, label: 'CI repair 1 of 3' },
    stages: stagesAt(5, 'active'),
    budget: { used: 11.8, limit: 20 },
    note: (
      <a className="focus-ring rounded-micro text-accent-text" href="#pr">
        PR 1842
      </a>
    ),
  },
  {
    reference: 'PROJ-129',
    source: 'billing-api',
    title: 'Cache customer portal URLs for 5 minutes',
    station: 'ready',
    stage: 'shepherding',
    status: { tone: 'success', label: 'CI green' },
    stages: stagesAt(6, 'done'),
    budget: { used: 5.8, limit: 20 },
  },
]

const stations: BoardColumn[] = [
  { id: 'intake', label: 'Intake' },
  { id: 'flight', label: 'In flight' },
  { id: 'gate', label: 'Gate', kind: 'gate', limit: 1 },
  { id: 'shepherding', label: 'Shepherding' },
  { id: 'ready', label: 'Ready to merge', maxItems: 10 },
]

const lanes = [
  { id: 'billing-api', label: 'billing-api', detail: <Badge>unattended</Badge> },
  { id: 'core-platform', label: 'core-platform', detail: <Badge>maintenance</Badge> },
  { id: 'auth-service', label: 'auth-service', detail: <Badge>governed</Badge> },
]

const detail: Record<string, string> = {
  intake: 'median 1m',
  flight: 'median 8m',
  gate: 'median 1h 39m',
  shepherding: 'median 9m',
  ready: 'median 42m',
}

interface FloorProps {
  zoom: 'stations' | 'lanes' | 'stages'
  onOpen: (reference: string) => void
}

/** The parts together, with sample data. Loading, sorting and the rules belong to the app. */
function Floor({ zoom, onOpen }: FloorProps) {
  const [station, setStation] = useState<string | null>(null)
  const single = zoom === 'stages'
  const shown = single ? runs.filter((run) => run.source === 'billing-api') : runs
  return (
    <div className="grid gap-4">
      <FlowBar
        label="Pipeline"
        selected={station}
        onSelect={setStation}
        stations={stations.map(({ id, label }) => ({
          id,
          label,
          count: runs.filter((run) => run.station === id).length,
          detail: detail[id],
          bottleneck: id === 'gate',
        }))}
      />
      <ExceptionStrip
        items={[
          {
            id: '1',
            reference: 'PLAT-388',
            source: 'core-platform',
            title: 'Rewrite shard rebalancing for multi-region writes',
            reason: 'Budget cap hit',
            actions: (
              <>
                <Button variant="subtle">Inspect</Button>
                <Button variant="subtle">Run again</Button>
              </>
            ),
          },
          {
            id: '2',
            reference: 'WEB-884',
            source: 'web-portal',
            title: 'Replace the legacy date picker',
            tone: 'warn',
            reason: (
              <>
                Gate expires in <Remaining until={now + 38.5 * minute} />
              </>
            ),
            actions: <Button variant="subtle">Inspect</Button>,
          },
        ]}
      />
      <FlowBoard
        label="Runs"
        columns={
          single
            ? blueprint.map((stage) =>
                Object.assign({}, stage, {
                  kind: stage.id.endsWith('review') ? ('gate' as const) : ('work' as const),
                }),
              )
            : stations
        }
        items={shown}
        getKey={(run) => run.reference}
        getColumn={(run) => (single ? run.stage : run.station)}
        lanes={zoom === 'lanes' ? lanes : undefined}
        getLane={(run) => run.source}
        selectedColumn={single ? null : station}
        renderItem={({ station: _station, stage: _stage, source, ...run }) => (
          <RunCard
            {...run}
            source={zoom === 'stations' ? source : undefined}
            onOpen={() => onOpen(run.reference)}
          />
        )}
      />
    </div>
  )
}

const meta = {
  title: 'Factory/Floor',
  component: Floor,
  args: { zoom: 'stations', onOpen: fn() },
} satisfies Meta<typeof Floor>
export default meta
type Story = StoryObj<typeof meta>

export const Stations: Story = {
  play: async ({ args, canvas }) => {
    const gate = canvas.getByRole('group', { name: 'Gate' })
    await expect(gate).toHaveTextContent('Waiting 2h 14m')
    await expect(canvas.getByText('2 / 1 over limit')).toBeVisible()

    await userEvent.click(canvas.getByRole('button', { name: /^Add idempotency keys/ }))
    await expect(args.onOpen).toHaveBeenCalledWith('PROJ-142')

    // Unfolding the child runs must not open the card.
    await userEvent.click(canvas.getByRole('button', { name: '3 sub' }))
    await expect(canvas.getByText('Ledger lookup')).toBeVisible()
    await expect(args.onOpen).toHaveBeenCalledOnce()

    const strip = canvas.getByRole('button', { name: /^Needs attention/ })
    await userEvent.click(strip)
    await waitFor(() => expect(canvas.queryByText('Budget cap hit')).toBeNull())
    await userEvent.click(strip)
    await expect(canvas.getByText('Budget cap hit')).toBeVisible()
  },
}

export const Filtered: Story = {
  play: async ({ canvas }) => {
    const gate = canvas.getByRole('button', { name: /^Gate/ })
    await userEvent.click(gate)
    await expect(gate).toBePressed()
    await expect(canvas.getByRole('group', { name: 'Gate' })).not.toHaveAttribute('inert')
    await expect(
      canvas.getByText('Export a VAT breakdown for finance').closest('[inert]'),
    ).not.toBe(null)
    await userEvent.click(gate)
    await expect(gate).not.toBePressed()
    await userEvent.click(gate)
  },
}

export const Lanes: Story = {
  args: { zoom: 'lanes' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('group', { name: 'core-platform, Gate' })).toHaveTextContent(
      'PLAT-398',
    )
  },
}

/** One factory: the columns are the stages of its blueprint. */
export const BlueprintStages: Story = { args: { zoom: 'stages' } }

/** Columns that grow show their first items, then a button. Empty ones say so. */
export const LongColumn: StoryObj = {
  render: () => (
    <FlowBoard
      label="Finished runs"
      columns={[
        { id: 'done', label: 'Done', maxItems: 2 },
        { id: 'stopped', label: 'Stopped' },
      ]}
      items={['PROJ-1', 'PROJ-2', 'PROJ-3', 'PROJ-4', 'PROJ-5']}
      getKey={(reference) => reference}
      getColumn={() => 'done'}
      renderItem={(reference) => (
        <RunCard
          reference={reference}
          title="Update dependencies"
          href={`#${reference}`}
          status={{ tone: 'success', label: 'Merged' }}
        />
      )}
    />
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('article')).toHaveLength(2)
    await userEvent.click(canvas.getByRole('button', { name: 'Show 3 more' }))
    await expect(canvas.getAllByRole('article')).toHaveLength(5)
    await expect(canvas.getByText('No runs')).toBeVisible()
  },
}

/** A lane counts what it shows, so not an item in a column that the board does not have. */
export const UnknownColumn: StoryObj = {
  render: () => (
    <FlowBoard
      label="Tickets"
      columns={[{ id: 'open', label: 'Open' }]}
      lanes={[{ id: 'web', label: 'Web' }]}
      items={['open', 'archived']}
      getKey={(item) => item}
      getColumn={(item) => item}
      getLane={() => 'web'}
      formatCount={(count) => `${count} ticket`}
      renderItem={(item) => <span>{item}</span>}
    />
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText('1 ticket')).toBeVisible()
  },
}

/** Text wraps inside a narrow card, and a bar without buttons can be scrolled with the keyboard. */
export const Narrow: StoryObj = {
  render: () => (
    <div className="grid w-52 gap-4">
      <RunCard
        reference="PROJ-7"
        title="Update dependencies"
        status={{ tone: 'warn', label: 'Waiting for the security team 2h 14m' }}
      />
      <FlowBar
        stations={[
          { id: 'build', label: 'Build', count: 2, bottleneck: true },
          { id: 'done', label: 'Done', count: 9 },
        ]}
      />
    </div>
  ),
  play: async ({ canvas }) => {
    const card = canvas.getByRole('article')
    await expect(card.scrollWidth).toBeLessThanOrEqual(card.clientWidth)
    const bar = canvas.getByRole('region', { name: 'Flow' })
    await userEvent.tab()
    await expect(bar).toHaveFocus()
  },
}

export const StageStates: StoryObj = {
  render: () => (
    <div className="grid max-w-3xs gap-4">
      <StageStepper label="Active" stages={stagesAt(3, 'active')} />
      <StageStepper label="Waiting" stages={stagesAt(2, 'waiting')} />
      <StageStepper label="Failed" stages={stagesAt(3, 'failed')} />
      <StageStepper label="Skipped" stages={stagesAt(1, 'skipped')} />
      <StageStepper label="Shepherding" stages={stagesAt(5, 'active')} />
      <StageStepper label="Done" stages={stagesAt(6, 'done')} />
    </div>
  ),
}

export const Timers: StoryObj = {
  render: () => (
    <div className="grid gap-1 text-small text-fg-2">
      <span data-testid="running">
        <Elapsed since={Date.now() - 5000} />
      </span>
      <span data-testid="stopped">
        <Elapsed since={0} until={26 * 60 * minute} />
      </span>
      <span data-testid="expired">
        <Remaining until={0} />
      </span>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByTestId('stopped')).toHaveTextContent('1d 2h')
    await expect(canvas.getByTestId('expired')).toHaveTextContent('Expired')
    const first = canvas.getByTestId('running').textContent
    await waitFor(() => expect(canvas.getByTestId('running').textContent).not.toBe(first), {
      timeout: 3000,
    })
    await expect(formatDuration(59_999)).toBe('59s')
    await expect(formatDuration(60 * minute)).toBe('1h')
    await expect(formatDuration(-5)).toBe('0s')
  },
}
