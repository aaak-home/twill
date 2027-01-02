import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { expect, fireEvent, fn, screen, userEvent, waitFor } from 'storybook/test'

import { Button } from '../components/button'
import { Popover, PopoverContent, PopoverTrigger } from '../components/popover'
import {
  AnswerComparison,
  ChoiceList,
  type ChoiceListProps,
  DifficultyGauge,
  FigureSteps,
  formatClock,
  HintPanel,
  LineReader,
  NumberSequence,
  PaperFigure,
  PracticeTimer,
  QuestionMap,
  ResponseField,
  ScoreEstimate,
  Scratchpad,
  SkillList,
  SpeechPlayer,
  type Stroke,
  WeekStrip,
} from './index'

const words = ['Summer', 'Temperature', 'Mercury', 'Doctor'].map((content, position) => ({
  id: 'ABCD'[position] ?? '',
  content,
}))

function Choices(props: Partial<ChoiceListProps>) {
  const [value, setValue] = useState(props.value ?? null)
  const [eliminated, setEliminated] = useState(props.eliminated ?? [])
  return (
    <ChoiceList
      label="Compass is to navigation as thermometer is to…"
      choices={words}
      onEliminatedChange={setEliminated}
      {...props}
      value={value}
      onValueChange={setValue}
      eliminated={eliminated}
    />
  )
}

/** Parts for a test practice app. They only draw: your app keeps the answers and grades them. */
const meta = {
  title: 'Practice/Parts',
  decorators: [
    (Story) => (
      <div className="max-w-xl">
        <Story />
      </div>
    ),
  ],
} satisfies Meta
export default meta
type Story = StoryObj<typeof meta>

const onSpeak = fn()

export const MultipleChoice: Story = {
  render: () => <Choices numberKeys onSpeak={onSpeak} />,
  play: async ({ canvas }) => {
    await userEvent.keyboard('2')
    const second = canvas.getByRole('radio', { name: 'Temperature' })
    await expect(second).toBeChecked()

    // Crossing out the chosen answer also clears it, and its key stops working.
    await userEvent.click(canvas.getByRole('button', { name: 'Eliminate choice 2' }))
    await expect(second).not.toBeChecked()
    await expect(second).toBeDisabled()
    await userEvent.keyboard('2')
    await expect(second).not.toBeChecked()

    await userEvent.click(canvas.getByRole('button', { name: 'Restore choice 2' }))
    await userEvent.click(second)
    await expect(second).toBeChecked()
    await userEvent.click(canvas.getByRole('button', { name: 'Eliminate choice 4' }))
    await userEvent.click(canvas.getByRole('button', { name: 'Read choice 3 aloud' }))
    await expect(onSpeak).toHaveBeenCalledWith('C')
  },
}

/** For questions where choosing sends the answer: an arrow key must not choose. */
export const ManualChoice: Story = {
  render: () => <Choices activation="manual" size="large" columns={4} />,
  play: async ({ canvas }) => {
    const [first, second, third] = canvas.getAllByRole('radio')
    first?.focus()
    await userEvent.keyboard('{ArrowDown}')
    await waitFor(() => expect(second).toHaveFocus())
    await userEvent.keyboard('{ArrowRight}')
    await waitFor(() => expect(third).toHaveFocus())
    await expect(canvas.queryByRole('radio', { checked: true })).toBeNull()
    await userEvent.keyboard(' ')
    await expect(third).toBeChecked()
    await userEvent.keyboard('{ArrowUp}')
    await waitFor(() => expect(second).toHaveFocus())
    await expect(third).toBeChecked()
    if (!first) return
    await userEvent.click(first)
    await expect(first).toBeChecked()

    // Both keys come before the list has moved.
    await fireEvent.keyDown(first, { key: 'ArrowDown' })
    await fireEvent.keyDown(first, { key: 'ArrowDown' })
    await waitFor(() => expect(first).not.toHaveFocus())
    await new Promise((resolve) => setTimeout(resolve, 100))
    await expect(first).toBeChecked()
  },
}

export const ArrowsChoose: Story = {
  render: () => <Choices />,
  play: async ({ canvas }) => {
    const [first, second] = canvas.getAllByRole('radio')
    first?.focus()
    await userEvent.keyboard('{ArrowDown}')
    await waitFor(() => expect(second).toBeChecked())
  },
}

export const GradedChoice: Story = {
  render: () => <Choices value="C" correct="B" />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('radio', { name: /^Temperature/ })).toHaveTextContent('Correct')
    await expect(canvas.getByRole('radio', { name: /^Mercury/ })).toHaveTextContent('Chosen')
    await expect(canvas.queryByRole('button')).toBeNull()
  },
}

/** The answer is marked at once. The focus stays on it, and the verdict is announced. */
export const GradedAtOnce: Story = {
  render: function Render() {
    const [value, setValue] = useState<string | null>(null)
    return (
      <ChoiceList
        label="Question"
        choices={words}
        value={value}
        onValueChange={setValue}
        correct={value === null ? undefined : 'B'}
        activation="manual"
      />
    )
  },
  play: async ({ canvas }) => {
    const [first] = canvas.getAllByRole('radio')
    first?.focus()
    await userEvent.keyboard(' ')
    await expect(canvas.getByRole('status')).toHaveTextContent(
      'Not correct. The answer is choice 2.',
    )
    await expect(first).toHaveFocus()
    // Locked: neither keys nor clicks change the answer.
    await userEvent.keyboard('{ArrowDown} ')
    await userEvent.click(canvas.getByRole('radio', { name: /^Mercury/ }))
    await expect(first).toBeChecked()
  },
}

export const FigureChoice: Story = {
  render: () => (
    <Choices
      columns={2}
      choices={[
        { id: 'A', holes: [{ x: 26, y: 20 }], label: 'One hole on the left' },
        {
          id: 'B',
          holes: [
            { x: 38, y: 20 },
            { x: 62, y: 20 },
          ],
          label: 'Two holes near the crease',
        },
      ].map(({ id, holes, label }) => ({
        id,
        content: <PaperFigure label={label} crease="vertical" holes={holes} className="size-16" />,
      }))}
    />
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('radio', { name: 'Two holes near the crease' }))
    await expect(canvas.getByRole('radio', { checked: true })).toBeVisible()
  },
}

export const PaperFolding: Story = {
  render: () => (
    <div className="grid gap-4">
      <FigureSteps
        steps={[
          {
            id: 'fold',
            caption: 'Fold right to left',
            figure: <PaperFigure label="A sheet folding" crease="vertical" state="folding" />,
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
      <FigureSteps
        label="Horizontal"
        steps={[
          {
            id: 'fold',
            caption: 'Fold bottom to top',
            figure: <PaperFigure label="A sheet folding up" crease="horizontal" state="folding" />,
          },
          {
            id: 'folded',
            caption: 'Folded',
            figure: <PaperFigure label="A folded sheet" crease="horizontal" state="folded" />,
          },
        ]}
      />
    </div>
  ),
}

export const SeveralFolds: Story = {
  render: () => (
    <FigureSteps
      steps={[
        {
          id: '1',
          caption: 'Fold right to left',
          figure: <PaperFigure label="Fold 1" crease="vertical" state="folding" />,
        },
        {
          id: '2',
          caption: 'Fold bottom to top',
          figure: (
            <PaperFigure label="Fold 2" folds={['vertical']} crease="horizontal" state="folding" />
          ),
        },
        {
          id: '3',
          caption: 'Fold right to left',
          figure: (
            <PaperFigure
              label="Fold 3"
              folds={['vertical', 'horizontal']}
              crease="vertical"
              state="folding"
            />
          ),
        },
        {
          id: '4',
          caption: 'Punch',
          figure: (
            <PaperFigure
              label="A sheet folded three times, with one hole"
              folds={['vertical', 'horizontal', 'vertical']}
              holes={[{ x: 12.5, y: 12.5 }]}
            />
          ),
        },
      ]}
    />
  ),
  play: async ({ canvas }) => {
    // What is left: a quarter of the width and half of the height.
    const part = canvas.getByRole('img', { name: /three times/ }).querySelector('path')
    await expect(part?.getBBox()).toMatchObject({ width: 25, height: 50 })
  },
}

const Dots = ({ count }: { count: number }) => (
  <svg viewBox="0 0 40 12" role="img" aria-label={`${count} dots`} className="w-14 fill-fg">
    {Array.from({ length: count }, (_, position) => (
      <circle key={position} cx={6 + position * 9} cy={6} r={3.5} />
    ))}
  </svg>
)

export const FigureSequence: Story = {
  render: () => (
    <NumberSequence
      size="large"
      terms={[<Dots key="1" count={1} />, <Dots key="2" count={2} />, null]}
    />
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('img', { name: '2 dots' })).toBeVisible()
    await expect(canvas.getByText('missing number')).toBeInTheDocument()
  },
}

export const Sequence: Story = {
  render: () => <NumberSequence terms={[3, 7, 15, 31, 63, null]} />,
}

export const Speech: Story = {
  render: function Render() {
    const [playing, setPlaying] = useState(false)
    const [rate, setRate] = useState(1)
    return (
      <SpeechPlayer
        playing={playing}
        onPlayingChange={setPlaying}
        rate={rate}
        onRateChange={setRate}
      />
    )
  },
  play: async ({ canvas, canvasElement }) => {
    await userEvent.click(canvas.getByRole('radio', { name: '0.85×' }))
    await expect(canvas.getByRole('radio', { name: '0.85×' })).toBeChecked()
    await userEvent.click(canvas.getByRole('button', { name: 'Play' }))
    await expect(canvas.getByRole('button', { name: 'Pause' })).toBeVisible()
    const bar = canvasElement.querySelector('.animate-wave')
    const height = () => bar?.getBoundingClientRect().height ?? 0
    const start = height()
    await waitFor(() => expect(Math.abs(height() - start)).toBeGreaterThan(3))
  },
}

export const LargeSpeech: Story = {
  render: () => <SpeechPlayer size="large" playing={false} onPlayingChange={fn()} />,
}

export const WrittenResponse: Story = {
  render: function Render() {
    const [value, setValue] = useState('')
    const [result, setResult] = useState<'correct' | 'incorrect' | null>(null)
    return (
      <ResponseField
        label="Fraction or decimal"
        placeholder="1/4 or 0.25"
        value={value}
        onValueChange={(next) => {
          setValue(next)
          setResult(null)
        }}
        onCheck={() => setResult(value === '1/4' ? 'correct' : 'incorrect')}
        result={result}
      />
    )
  },
  play: async ({ canvas }) => {
    const field = canvas.getByRole('textbox')
    await expect(canvas.getByRole('button', { name: 'Check answer' })).toBeDisabled()
    await userEvent.type(field, '3/4{Enter}')
    await expect(canvas.getByRole('status')).toHaveTextContent('Not correct yet')
    await userEvent.clear(field)
    await expect(canvas.getByRole('status')).toBeEmptyDOMElement()
    await userEvent.type(field, '1/4{Enter}')
    await expect(canvas.getByRole('status')).toHaveTextContent('Correct')
  },
}

/** The button keeps the focus while the server grades. */
export const Checking: Story = {
  render: function Render() {
    const [checking, setChecking] = useState(false)
    return (
      <ResponseField
        label="Fraction or decimal"
        value="1/4"
        onValueChange={fn()}
        checking={checking}
        onCheck={() => setChecking(true)}
      />
    )
  },
  play: async ({ canvas }) => {
    canvas.getByRole('button').focus()
    await userEvent.keyboard('{Enter}')
    const button = canvas.getByRole('button', { name: 'Checking…' })
    await expect(button).toHaveFocus()
    await expect(button).toHaveAttribute('aria-busy', 'true')
  },
}

export const Hints: Story = {
  render: function Render() {
    const [revealed, setRevealed] = useState(0)
    return (
      <HintPanel
        hints={['Look at the differences: +4, +8, +16.', 'The next jump is +64.']}
        revealed={revealed}
        onRevealedChange={setRevealed}
      />
    )
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Show hint 1 of 2' }))
    await expect(canvas.queryByText('The next jump is +64.')).toBeNull()
    await userEvent.click(canvas.getByRole('button', { name: 'Show hint 2 of 2' }))
    await expect(canvas.getByText('The next jump is +64.')).toBeVisible()
    await expect(canvas.getByRole('button', { name: 'All 2 shown' })).toHaveFocus()
  },
}

const onUnderBand = fn()

export const ReadingBand: Story = {
  render: () => (
    <LineReader active className="mr-3">
      <button
        type="button"
        onClick={onUnderBand}
        className="block w-full border-0 bg-transparent p-3 text-left text-sm text-fg"
      >
        The band covers this line, and it can still be clicked.
      </button>
      <p className="m-0 p-3 text-sm text-fg">
        A square sheet of paper is folded in half vertically from right to left. A round hole is
        punched near the top right crease. Which figure shows the unfolded paper?
      </p>
    </LineReader>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button'))
    await expect(onUnderBand).toHaveBeenCalledOnce()

    const handle = canvas.getByRole('slider', { name: 'Line reader' })
    handle.focus()
    await userEvent.keyboard('{End}')
    await expect(handle).toHaveAttribute('aria-valuenow', '100')
    await userEvent.keyboard('{Home}{ArrowDown}')
    await expect(Number(handle.getAttribute('aria-valuenow'))).toBeGreaterThan(0)

    const box = handle.getBoundingClientRect()
    await userEvent.keyboard('{Home}')
    await userEvent.pointer([
      { keys: '[MouseLeft>]', target: handle, coords: { clientX: box.x, clientY: box.y } },
      { target: handle, coords: { clientX: box.x, clientY: box.y + 40 } },
      { keys: '[/MouseLeft]', target: handle },
    ])
    await expect(Number(handle.getAttribute('aria-valuenow'))).toBeGreaterThan(20)
  },
}

function draw(pad: Element, points: readonly (readonly [number, number])[]) {
  const box = pad.getBoundingClientRect()
  const at = ([x, y]: readonly [number, number]) => ({
    pointerId: 1,
    isPrimary: true,
    button: 0,
    clientX: box.x + x,
    clientY: box.y + y,
  })
  const [first = [0, 0], ...rest] = points
  // The pointer is made up, so the browser cannot capture it.
  pad.setPointerCapture = () => undefined
  void fireEvent.pointerDown(pad, at(first))
  for (const point of rest) void fireEvent.pointerMove(pad, at(point))
  void fireEvent.pointerUp(pad, at(points.at(-1) ?? first))
}

export const Drawing: Story = {
  render: function Render() {
    const [strokes, setStrokes] = useState<Stroke[]>([])
    return <Scratchpad strokes={strokes} onStrokesChange={setStrokes} height={200} />
  },
  play: async ({ canvas }) => {
    const pad = canvas.getByRole('img', { name: 'Scratchpad, 0 strokes' })
    draw(pad, [
      [20, 20],
      [120, 120],
    ])
    await userEvent.click(canvas.getByRole('radio', { name: 'Green' }))
    draw(pad, [
      [200, 20],
      [300, 120],
    ])
    await userEvent.click(canvas.getByRole('radio', { name: 'Amber' }))
    draw(pad, [[160, 60]])
    await waitFor(() => expect(pad).toHaveAccessibleName('Scratchpad, 3 strokes'))

    // The eraser crosses the first line between its two points.
    await userEvent.click(canvas.getByRole('radio', { name: 'Eraser' }))
    draw(pad, [
      [40, 100],
      [70, 70],
    ])
    await waitFor(() => expect(pad).toHaveAccessibleName('Scratchpad, 2 strokes'))
    await userEvent.click(canvas.getByRole('button', { name: 'Undo' }))
    await waitFor(() => expect(pad).toHaveAccessibleName('Scratchpad, 1 stroke'))
    await userEvent.click(canvas.getByRole('button', { name: 'Clear' }))
    await waitFor(() => expect(pad).toHaveAccessibleName('Scratchpad, 0 strokes'))
    await expect(canvas.getByRole('button', { name: 'Clear' })).toHaveFocus()
  },
}

export const Timer: Story = {
  render: function Render() {
    const [hidden, setHidden] = useState(false)
    return (
      <div className="grid gap-3">
        <PracticeTimer seconds={582} hidden={hidden} onHiddenChange={setHidden} />
        <PracticeTimer seconds={299} hidden onHiddenChange={setHidden} />
        <PracticeTimer seconds={0} hidden onHiddenChange={setHidden} />
      </div>
    )
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Hide timer' }))
    await expect(canvas.queryByText('09:42')).toBeNull()
    await userEvent.click(canvas.getByRole('button', { name: 'Show timer' }))
    // The last minutes show even when the timer is hidden.
    await expect(canvas.getByText('04:59')).toBeVisible()
    await expect(canvas.getByText('Last 5 minutes')).toBeVisible()
    await expect(canvas.getByText('Time is up')).toBeVisible()
    await expect(formatClock(3899)).toBe('1:04:59')
  },
}

const onSelectQuestion = fn()

export const Questions: Story = {
  render: () => (
    <Popover>
      <PopoverTrigger asChild>
        <Button>Question 2 of 6</Button>
      </PopoverTrigger>
      <PopoverContent label="Question map">
        <QuestionMap
          current="2"
          onSelect={onSelectQuestion}
          questions={[
            { id: '1', answered: true },
            { id: '2' },
            { id: '3', answered: true, flagged: true },
            { id: '4', flagged: true },
            { id: '5' },
            { id: '6' },
          ]}
        />
      </PopoverContent>
    </Popover>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Question 2 of 6' }))
    await userEvent.click(
      await screen.findByRole('button', { name: 'Question 3, answered, marked for review' }),
    )
    await expect(onSelectQuestion).toHaveBeenCalledWith('3')
  },
}

export const Comparison: Story = {
  render: () => <AnswerComparison chosenLabel="Alex chose" chosen="128" correct="127" />,
}

export const Scores: Story = {
  render: () => (
    <div className="grid gap-6">
      <ScoreEstimate label="CogAT" value={124} range={[119, 129]} scale={[50, 160]} />
      <ScoreEstimate
        label="Verbal"
        value={112}
        range={[106, 118]}
        scale={[50, 160]}
        average={100}
        note="Estimated stanine 7"
      />
      <DifficultyGauge
        value={214}
        min={180}
        max={250}
        target={[208, 220]}
        formatValue={(value) => `RIT ${value}`}
      />
      <DifficultyGauge value={240} min={180} max={250} target={[208, 220]} />
    </div>
  ),
  play: async ({ canvas }) => {
    const [onTarget, above] = canvas.getAllByRole('meter')
    await expect(onTarget).toHaveAttribute('aria-valuetext', 'RIT 214, on target')
    await expect(above).toHaveAttribute('aria-valuetext', '240, above target')
  },
}

const week = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

export const Week: Story = {
  render: () => (
    <WeekStrip
      label="Weekly rhythm"
      summary="3 of 4 short sets"
      days={week.map((name, position) => ({ name, done: [0, 2, 3].includes(position) }))}
    />
  ),
}

const onPractice = fn()

export const WeakSkills: Story = {
  render: () => (
    <SkillList
      label="Weak skills"
      practiceLabel="Start 5-minute set"
      onPractice={onPractice}
      skills={[
        {
          id: '1',
          reference: 'SKL-01',
          name: 'Paper folding',
          exam: 'CogAT',
          priority: 'high',
          mastery: 58,
          lastPracticed: '2d ago',
        },
        {
          id: '2',
          name: 'Number series',
          priority: 'medium',
          mastery: 66,
          note: '6 of 9 correct',
        },
        { id: '3', name: 'Verbal analogies', priority: 'low', mastery: 74 },
      ]}
    />
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Start 5-minute set: Paper folding' }))
    await expect(onPractice).toHaveBeenCalledWith('1')
  },
}

export const SkillStarting: Story = {
  render: () => (
    <SkillList
      label="Weak skills"
      busyId="1"
      onPractice={onPractice}
      skills={[
        { id: '1', name: 'Paper folding', priority: 'high', mastery: 58 },
        { id: '2', name: 'Number series', priority: 'medium', mastery: 66 },
      ]}
    />
  ),
  play: async ({ canvas }) => {
    onPractice.mockClear()
    await userEvent.click(canvas.getByRole('button', { name: 'Practice: Paper folding' }))
    await expect(onPractice).not.toHaveBeenCalled()
    await expect(canvas.getByRole('button', { name: 'Practice: Number series' })).toBeDisabled()
  },
}
