import type { Meta, StoryObj } from '@storybook/react-vite'
import { type ReactNode, useState } from 'react'
import { expect, screen, userEvent, waitFor } from 'storybook/test'

import { LineChart, QuadrantChart, StatTile } from '../charts'
import {
  Badge,
  Breadcrumbs,
  Button,
  Callout,
  Card,
  Dialog,
  DialogContent,
  DialogTrigger,
  EmptyState,
  ItemList,
  Kbd,
  Popover,
  PopoverContent,
  PopoverTrigger,
  ProfileSwitcher,
  SearchTrigger,
  SegmentedControl,
  Sidebar,
  SidebarToggle,
  SplitView,
  SyncStatus,
} from '../index'
import { Glyph } from '../lib/glyph'
import {
  AnswerComparison,
  ChoiceList,
  FigureSteps,
  HintPanel,
  LineReader,
  PaperFigure,
  PracticeTimer,
  QuestionMap,
  Scratchpad,
  SkillList,
  type Stroke,
  WeekStrip,
} from './index'

/** Whole screens of a practice app, to show the parts together. Sample data. */
const meta = { title: 'Practice/Screens', parameters: { layout: 'fullscreen' } } satisfies Meta
export default meta
type Story = StoryObj<typeof meta>

const views = [
  { label: 'Overview', icon: <Glyph name="menu" /> },
  { label: 'Practice', icon: <Glyph name="play" />, count: 4, countLabel: '4 questions' },
  { label: 'Review', icon: <Glyph name="undo" />, count: 2, countLabel: '2 mistakes' },
  {
    label: 'Triage',
    icon: <Glyph name="flag" />,
    count: 2,
    countLabel: '2 drafts to review',
    highlight: true,
  },
]

function Page({
  name,
  actions,
  children,
}: {
  name: string
  actions?: ReactNode
  children: ReactNode
}) {
  const [open, setOpen] = useState(false)
  const [profile, setProfile] = useState('alex')
  return (
    <div className="flex min-h-screen bg-bg font-body text-fg-2">
      <Sidebar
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
        footer={<SyncStatus state="synced" />}
        sections={[
          {
            label: 'Workspace',
            links: views.map((view) =>
              Object.assign({}, view, { href: `#${view.label}`, current: view.label === name }),
            ),
          },
        ]}
      />
      <div className="min-w-0 flex-1">
        <header className="flex min-h-12 flex-wrap items-center gap-3 border-b border-border px-4 py-2">
          <SidebarToggle onClick={() => setOpen(true)} />
          <Breadcrumbs
            items={[{ label: 'Testra', href: '#home' }, { label: 'Alex' }, { label: name }]}
          />
          <div className="ml-auto flex items-center gap-2">{actions}</div>
        </header>
        <main className="mx-auto grid max-w-page gap-4 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  )
}

const estimated = (
  <Badge variant="soft" tone="warn">
    Estimated
  </Badge>
)
const percent = (value: number) => `${value}%`
const week = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

export const Overview: Story = {
  render: function Render() {
    const [range, setRange] = useState('30D')
    return (
      <Page
        name="Overview"
        actions={
          <Button variant="primary" icon={<Glyph name="play" className="size-3" />}>
            Start weak-skill set
          </Button>
        }
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatTile
            label="CogAT composite"
            value="124"
            tag={estimated}
            hint="Range 119–129"
            delta={{ amount: 4, text: '+4 pts', period: 'in 30 days' }}
          />
          <StatTile
            label="NGAT percentile"
            value="91st"
            tag={estimated}
            hint="Range 88th–94th"
            delta={{ amount: 3, text: '+3', period: 'in 30 days' }}
          />
          <StatTile
            label="MAP Growth RIT"
            value="213"
            tag={estimated}
            hint="Range 210–216"
            delta={{ amount: 5, text: '+5', period: 'in 30 days' }}
          />
          <StatTile
            label="Accuracy"
            value="79.4%"
            hint="142 questions"
            delta={{ amount: 6.2, text: '+6.2%', period: 'in 30 days' }}
          />
        </div>
        <Card className="px-4 py-3">
          <WeekStrip
            label="Weekly rhythm"
            summary="3 of 4 short sets"
            days={week.map((name, position) => ({ name, done: [0, 2, 3].includes(position) }))}
          />
        </Card>
        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <SegmentedControl
              label="Range"
              value={range}
              onValueChange={setRange}
              options={['7D', '30D', '90D'].map((value) => ({ value, label: value }))}
              className="mb-4"
            />
            <LineChart
              title="Skill mastery"
              description="Accuracy per skill"
              index="week"
              formatValue={percent}
              data={[
                { week: 'Week 1', folding: 54, series: 64, analogies: 74 },
                { week: 'Week 2', folding: 60, series: 69, analogies: 78 },
                { week: 'Week 3', folding: 67, series: 74, analogies: 82 },
                { week: 'Week 4', folding: 72, series: 78, analogies: 86 },
              ]}
              series={[
                { key: 'folding', label: 'Paper folding' },
                { key: 'series', label: 'Number series' },
                { key: 'analogies', label: 'Verbal analogies' },
              ]}
            />
          </Card>
          <Card>
            <QuadrantChart
              title="Speed and accuracy"
              description="One mark per question"
              x={{
                label: 'Seconds per question',
                max: 110,
                split: 50,
                format: (value) => `${value} s`,
              }}
              y={{ label: 'Accuracy', max: 100, split: 50, format: percent }}
              quadrants={{
                topLeft: { label: 'Fluent', tone: 'success' },
                topRight: { label: 'Careful', tone: 'info' },
                bottomLeft: { label: 'Fast guess', tone: 'danger' },
                bottomRight: { label: 'Slow struggle', tone: 'warn' },
              }}
              points={[
                { id: 'Q-104', label: 'Paper folding', x: 4, y: 16 },
                { id: 'Q-112', label: 'Number series', x: 4.5, y: 24 },
                { id: 'Q-108', label: 'Paper folding', x: 96, y: 20 },
                { id: 'Q-119', label: 'Figure matrices', x: 105, y: 28 },
                { id: 'Q-101', label: 'Verbal analogies', x: 18, y: 88 },
                { id: 'Q-114', label: 'Number puzzles', x: 32, y: 78 },
                { id: 'Q-121', label: 'Number series', x: 82, y: 74 },
              ]}
            />
          </Card>
        </div>
        <SkillList
          label="Weak skills"
          practiceLabel="Start 5-minute set"
          onPractice={() => undefined}
          skills={[
            {
              id: '1',
              reference: 'SKL-01',
              name: 'Paper folding, mirror crease',
              exam: 'CogAT',
              priority: 'high',
              mastery: 58,
              lastPracticed: '2d ago',
            },
            {
              id: '2',
              reference: 'SKL-02',
              name: 'Number series, 2n + 1 patterns',
              exam: 'NGAT',
              priority: 'medium',
              mastery: 66,
              lastPracticed: '1d ago',
            },
            {
              id: '3',
              reference: 'SKL-03',
              name: 'Verbal analogies, tool to function',
              exam: 'CogAT',
              priority: 'low',
              mastery: 74,
              lastPracticed: '4d ago',
            },
          ]}
        />
      </Page>
    )
  },
}

const holes = {
  A: { label: 'One hole on the left', at: [[26, 20]] },
  B: {
    label: 'Two holes near the crease',
    at: [
      [38, 20],
      [62, 20],
    ],
  },
  C: {
    label: 'Two holes at the outer edges',
    at: [
      [16, 20],
      [84, 20],
    ],
  },
  D: {
    label: 'Four holes, one in each corner',
    at: [
      [18, 18],
      [82, 18],
      [18, 82],
      [82, 82],
    ],
  },
}

export const Runner: Story = {
  render: function Render() {
    const [answer, setAnswer] = useState<string | null>(null)
    const [eliminated, setEliminated] = useState<string[]>([])
    const [hidden, setHidden] = useState(false)
    const [flagged, setFlagged] = useState(false)
    const [reading, setReading] = useState(false)
    const [hinting, setHinting] = useState(true)
    const [revealed, setRevealed] = useState(1)
    const [strokes, setStrokes] = useState<Stroke[]>([])
    return (
      <Page
        name="Practice"
        actions={<PracticeTimer seconds={582} hidden={hidden} onHiddenChange={setHidden} />}
      >
        <div className="mx-auto grid w-full max-w-3xl gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="pill" pressed={reading} onClick={() => setReading(!reading)}>
              Line reader
            </Button>
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="pill">Scratchpad</Button>
              </DialogTrigger>
              <DialogContent title="Scratchpad" className="max-w-2xl">
                <Scratchpad strokes={strokes} onStrokesChange={setStrokes} />
              </DialogContent>
            </Dialog>
            <Button variant="pill" pressed={hinting} onClick={() => setHinting(!hinting)}>
              Guided hints
            </Button>
            <Button
              variant="pill"
              icon={<Glyph name="flag" />}
              pressed={flagged}
              onClick={() => setFlagged(!flagged)}
              className="ml-auto"
            >
              Mark for review
            </Button>
          </div>
          <LineReader active={reading}>
            <Card size="featured">
              <div className="grid gap-5">
                <p className="m-0 text-base text-fg">
                  A square sheet of paper is folded in half from right to left, and a round hole is
                  punched near the crease. Which figure shows the unfolded paper?
                </p>
                <FigureSteps
                  steps={[
                    {
                      id: 'fold',
                      caption: 'Fold right to left',
                      figure: (
                        <PaperFigure label="A sheet folding" crease="vertical" state="folding" />
                      ),
                    },
                    {
                      id: 'punch',
                      caption: 'Punch',
                      figure: (
                        <PaperFigure
                          label="A folded sheet with a hole near the crease"
                          crease="vertical"
                          state="folded"
                          holes={[{ x: 38, y: 20 }]}
                        />
                      ),
                    },
                  ]}
                />
                <ChoiceList
                  label="Unfolded paper"
                  columns={2}
                  numberKeys
                  value={answer}
                  onValueChange={setAnswer}
                  eliminated={eliminated}
                  onEliminatedChange={setEliminated}
                  choices={Object.entries(holes).map(([id, { label, at }]) => ({
                    id,
                    content: (
                      <PaperFigure
                        label={label}
                        crease="vertical"
                        holes={at.map(([x = 0, y = 0]) => ({ x, y }))}
                        className="size-16"
                      />
                    ),
                  }))}
                />
                {hinting ? (
                  <HintPanel
                    hints={[
                      'Unfolding mirrors the hole across the crease.',
                      'One fold and one punch make exactly two holes.',
                    ]}
                    revealed={revealed}
                    onRevealedChange={setRevealed}
                  />
                ) : null}
              </div>
            </Card>
          </LineReader>
          <div className="flex items-center justify-between gap-2">
            <Button icon={<Glyph name="pause" />}>Pause and save</Button>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="subtle">Question 1 of 4</Button>
              </PopoverTrigger>
              <PopoverContent label="Question map">
                <QuestionMap
                  current="1"
                  onSelect={() => undefined}
                  columns={4}
                  questions={[
                    { id: '1', answered: answer !== null, flagged },
                    { id: '2', answered: true },
                    { id: '3' },
                    { id: '4' },
                  ]}
                />
              </PopoverContent>
            </Popover>
            <Button variant="primary">Next</Button>
          </div>
        </div>
      </Page>
    )
  },
  play: async ({ canvas }) => {
    const checked = () => canvas.queryByRole('radio', { checked: true })
    await userEvent.click(canvas.getByRole('button', { name: 'Scratchpad' }))
    await screen.findByRole('dialog')
    // Keys pressed in the scratchpad must not answer the question behind it.
    await userEvent.keyboard('3{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    await expect(checked()).toBeNull()
    await userEvent.keyboard('2')
    await expect(checked()).toHaveAccessibleName('Two holes near the crease')
    await userEvent.click(canvas.getByRole('button', { name: 'Eliminate choice 4' }))
  },
}

const reviews = [
  {
    id: 'SRS-01',
    exam: 'CogAT figural',
    skill: 'Paper folding',
    due: 'today',
    stem: 'One vertical fold, punched near the crease.',
    chosen: 'Two holes at the outer edges',
    correct: 'Two holes near the crease',
    flag: 'Fast guess',
    why: 'You saw that one fold makes two holes. The punch is right beside the crease, so both holes stay close to the middle.',
  },
  {
    id: 'SRS-02',
    exam: 'NGAT quantitative',
    skill: 'Number series',
    due: '3 days',
    stem: '3, 7, 15, 31, 63, ?',
    chosen: '128',
    correct: '127',
    flag: 'Slow struggle',
    why: 'You found the doubling. Each term is one less than a power of two, so take 1 away at the end.',
  },
]

export const Review: Story = {
  render: function Render() {
    const [due, setDue] = useState('all')
    const [selected, setSelected] = useState<string>('SRS-01')
    const shown = reviews.filter((item) => due === 'all' || item.due === due)
    const active = shown.find((item) => item.id === selected) ?? shown[0]
    return (
      <Page name="Review">
        <SegmentedControl
          label="Due"
          value={due}
          onValueChange={setDue}
          options={[
            { value: 'all', label: 'All' },
            { value: 'today', label: 'Due today' },
            { value: '3 days', label: '3 days' },
            { value: '7 days', label: '7 days' },
          ]}
          className="justify-self-start"
        />
        <SplitView
          className="h-140"
          listLabel="Mistakes"
          list={
            <ItemList
              label="Mistakes"
              selected={active?.id}
              onSelect={setSelected}
              items={shown.map((item) => ({
                id: item.id,
                reference: `${item.id} · ${item.exam}`,
                title: item.skill,
                description: item.stem,
                meta: (
                  <Badge variant="soft" tone={item.due === 'today' ? 'warn' : 'neutral'}>
                    {item.due}
                  </Badge>
                ),
              }))}
              empty={<EmptyState title="Nothing due" />}
            />
          }
          detailLabel="Mistake"
          detail={
            active ? (
              <div className="grid gap-4 p-6">
                <div className="flex items-center justify-between gap-2 text-label text-muted">
                  {active.id} · {active.skill}
                  <Badge variant="soft" tone="danger">
                    {active.flag}
                  </Badge>
                </div>
                <p className="m-0 text-base text-fg">{active.stem}</p>
                <AnswerComparison
                  chosenLabel="Alex chose"
                  chosen={active.chosen}
                  correct={active.correct}
                />
                <Callout tone="ai" title="Why this was a trap">
                  {active.why}
                </Callout>
                <Button variant="primary" className="justify-self-end">
                  Mark reviewed
                </Button>
              </div>
            ) : null
          }
        />
      </Page>
    )
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('radio', { name: '7 days' }))
    await expect(canvas.getByText('Nothing due')).toBeVisible()
    await userEvent.click(canvas.getByRole('radio', { name: 'All' }))
    await userEvent.click(canvas.getByRole('button', { name: /Number series/ }))
    await expect(canvas.getByText('128')).toBeVisible()
  },
}

export const Triage: Story = {
  render: function Render() {
    const [drafts, setDrafts] = useState([
      {
        id: 'TST-204',
        skill: 'Verbal classification',
        exam: 'CogAT verbal',
        prompt: 'Which word belongs with the group? Oak, maple, birch',
        answers: ['Acorn', 'Pine', 'Forest', 'Leaf'],
        rationale: 'Oak, maple and birch are kinds of tree, and so is pine.',
      },
      {
        id: 'TST-206',
        skill: 'Number puzzles',
        exam: 'NGAT quantitative',
        prompt: 'If ▲ + ▲ + 4 = 18, what is ▲ + 3?',
        answers: ['7', '10', '11', '14'],
        rationale: 'Two ▲ make 14, so ▲ is 7, and 7 + 3 is 10.',
      },
    ])
    const [selected, setSelected] = useState('TST-204')
    const active = drafts.find((draft) => draft.id === selected) ?? drafts[0]
    const decide = () => setDrafts(drafts.filter((draft) => draft !== active))
    return (
      <Page name="Triage">
        <SplitView
          className="h-140"
          listLabel="Drafts"
          list={
            <ItemList
              label="Drafts"
              selected={active?.id}
              onSelect={setSelected}
              items={drafts.map(({ id, skill, exam }) => ({
                id,
                reference: id,
                title: skill,
                meta: exam,
              }))}
              empty={<EmptyState title="Inbox zero" description="Every draft has a decision." />}
            />
          }
          detailLabel="Draft"
          detail={
            active ? (
              <div className="grid gap-4 p-6">
                <div className="flex flex-wrap items-center gap-2 text-label text-muted">
                  {active.id}
                  <Badge
                    variant="soft"
                    tone="ai"
                    icon={<Glyph name="sparkle" className="size-3" />}
                  >
                    AI draft
                  </Badge>
                  <div className="ml-auto flex gap-2">
                    <Button variant="primary" onClick={decide}>
                      Approve{' '}
                      <Kbd aria-hidden="true" className="border-accent-on/40 text-current">
                        A
                      </Kbd>
                    </Button>
                    <Button variant="danger" onClick={decide}>
                      Reject <Kbd aria-hidden="true">R</Kbd>
                    </Button>
                    <Button>
                      Edit <Kbd aria-hidden="true">E</Kbd>
                    </Button>
                  </div>
                </div>
                <p className="m-0 text-base text-fg">{active.prompt}</p>
                <ChoiceList
                  label="Choices"
                  value={null}
                  correct="B"
                  columns={2}
                  choices={active.answers.map((content, position) => ({
                    id: 'ABCD'[position] ?? '',
                    content,
                  }))}
                />
                <Callout title="Rationale">{active.rationale}</Callout>
                <Callout tone="ai" title="Regenerate with feedback">
                  <div className="flex flex-wrap gap-2">
                    {['Too hard for grade 3', 'Make the wrong answers closer', 'Simplify'].map(
                      (note) => (
                        <Button key={note} variant="pill">
                          {note}
                        </Button>
                      ),
                    )}
                  </div>
                </Callout>
              </div>
            ) : null
          }
        />
      </Page>
    )
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Approve' }))
    await expect(canvas.queryByText('Verbal classification')).toBeNull()
    await expect(canvas.getByRole('button', { name: /Number puzzles/ })).toHaveAttribute(
      'aria-current',
      'true',
    )
  },
}
