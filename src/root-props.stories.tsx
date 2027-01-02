import type { Meta, StoryObj } from '@storybook/react-vite'
import type { ReactElement } from 'react'
import { expect, fn } from 'storybook/test'

import { AreaChart, QuadrantChart, WaffleChart } from './charts'
import * as factory from './factory'
import * as twill from './index'
import * as practice from './practice'

const noop = fn()
const run = { tone: 'info', label: 'Running' } as const
const quadrant = { label: 'Group' }

/** What every component has to hand on, besides `className`. */
const shared = (name: string) => ({
  'data-testid': name,
  ref: (node: Element | null) => {
    if (node) refs.set(name, node)
  },
})
const refs = new Map<string, Element>()

const parts: Record<string, (props: ReturnType<typeof shared>) => ReactElement> = {
  Breadcrumbs: (props) => <twill.Breadcrumbs {...props} items={[{ label: 'Home' }]} />,
  Combobox: (props) => <twill.Combobox {...props} label="Repository" options={[]} />,
  DiffBlock: (props) => <twill.DiffBlock {...props} label="a.ts" code="+ one" />,
  Icon: (props) => <twill.Icon {...props} name="check" />,
  ItemList: (props) => (
    <twill.ItemList {...props} label="Items" items={[{ id: '1', title: 'One' }]} onSelect={noop} />
  ),
  Meter: (props) => <twill.Meter {...props} label="Budget" value={4} />,
  NavBar: (props) => <twill.NavBar {...props} />,
  PageHeader: (props) => <twill.PageHeader {...props} title="Page" />,
  ProfileSwitcher: (props) => (
    <twill.ProfileSwitcher
      {...props}
      label="Profiles"
      profiles={[]}
      value=""
      onValueChange={noop}
    />
  ),
  Scorecard: (props) => <twill.Scorecard {...props} label="Score" rows={[]} />,
  SegmentedControl: (props) => (
    <twill.SegmentedControl
      {...props}
      label="View"
      value="a"
      options={[{ value: 'a', label: 'A' }]}
      onValueChange={noop}
    />
  ),
  Select: (props) => <twill.Select {...props} label="Priority" options={[]} />,
  Slider: (props) => <twill.Slider {...props} label="Level" value={1} onValueChange={noop} />,
  SplitView: (props) => (
    <twill.SplitView {...props} listLabel="List" list="List" detailLabel="Detail" detail="Detail" />
  ),
  StatusMark: (props) => <twill.StatusMark {...props} tone="info" />,
  Table: (props) => <twill.Table {...props} label="Rows" columns={[{ id: 'a', label: 'A' }]} />,
  Timeline: (props) => <twill.Timeline {...props} label="History" items={[]} />,
  AreaChart: (props) => <AreaChart {...props} title="Area" data={[]} index="x" series={[]} />,
  QuadrantChart: (props) => (
    <QuadrantChart
      {...props}
      title="Quadrants"
      points={[]}
      x={{ label: 'X', max: 1, split: 0.5 }}
      y={{ label: 'Y', max: 1, split: 0.5 }}
      quadrants={{
        topLeft: quadrant,
        topRight: quadrant,
        bottomLeft: quadrant,
        bottomRight: quadrant,
      }}
    />
  ),
  WaffleChart: (props) => (
    <WaffleChart {...props} title="Waffle" items={[]} includedLabel="In" excludedLabel="Out" />
  ),
  Elapsed: (props) => <factory.Elapsed {...props} since={0} until={1000} />,
  ExceptionStrip: (props) => (
    <factory.ExceptionStrip
      {...props}
      items={[{ id: '1', reference: 'A-1', title: 'Stopped', reason: 'Failed' }]}
    />
  ),
  FlowBar: (props) => <factory.FlowBar {...props} stations={[]} />,
  FlowBoard: (props) => (
    <factory.FlowBoard
      {...props}
      label="Board"
      columns={[]}
      items={[]}
      getKey={String}
      getColumn={String}
      renderItem={String}
    />
  ),
  RunCard: (props) => <factory.RunCard {...props} reference="A-2" title="Run" status={run} />,
  StageStepper: (props) => <factory.StageStepper {...props} stages={[]} />,
  AnswerComparison: (props) => <practice.AnswerComparison {...props} chosen="1" correct="2" />,
  ChoiceList: (props) => (
    <practice.ChoiceList {...props} label="Answers" choices={[]} value={null} />
  ),
  DifficultyGauge: (props) => (
    <practice.DifficultyGauge {...props} value={5} min={0} max={10} target={[4, 6]} />
  ),
  HintPanel: (props) => (
    <practice.HintPanel {...props} hints={['One']} revealed={0} onRevealedChange={noop} />
  ),
  LineReader: (props) => (
    <practice.LineReader {...props} active={false}>
      Text
    </practice.LineReader>
  ),
  NumberSequence: (props) => <practice.NumberSequence {...props} terms={['1', null]} />,
  PaperFigure: (props) => <practice.PaperFigure {...props} label="Sheet" />,
  PracticeTimer: (props) => (
    <practice.PracticeTimer {...props} seconds={900} hidden={false} onHiddenChange={noop} />
  ),
  QuestionMap: (props) => (
    <practice.QuestionMap {...props} questions={[{ id: '1' }]} current="1" onSelect={noop} />
  ),
  ResponseField: (props) => (
    <practice.ResponseField {...props} label="Answer" value="" onValueChange={noop} />
  ),
  ScoreEstimate: (props) => (
    <practice.ScoreEstimate {...props} label="Test" value={5} range={[4, 6]} scale={[0, 10]} />
  ),
  Scratchpad: (props) => (
    <practice.Scratchpad {...props} strokes={[]} onStrokesChange={noop} height={60} />
  ),
  SkillList: (props) => <practice.SkillList {...props} label="Skills" skills={[]} />,
  SpeechPlayer: (props) => (
    <practice.SpeechPlayer {...props} playing={false} onPlayingChange={noop} />
  ),
  WeekStrip: (props) => (
    <practice.WeekStrip {...props} label="Week" days={[{ name: 'Monday', done: true }]} />
  ),
}

/** Every component hands `ref`, `id`, `style`, `data-*` and events on to an element of its own. */
const meta = {
  title: 'Foundations/Root props',
  tags: ['!autodocs', '!dev'],
  // Empty parts side by side are not a page, and each has its own stories for accessibility.
  parameters: { a11y: { test: 'off' } },
} satisfies Meta
export default meta

export const Forwarded: StoryObj = {
  render: () => (
    <div className="grid gap-4">
      {Object.entries(parts).map(([name, render]) => (
        <div key={name}>{render(shared(name))}</div>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    for (const name of Object.keys(parts)) {
      const element = canvas.getByTestId(name)
      // oxlint-disable-next-line no-await-in-loop
      await expect(refs.get(name), name).toBe(element)
    }
  },
}
