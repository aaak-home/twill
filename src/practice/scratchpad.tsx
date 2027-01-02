import { ToggleGroup as Primitive } from 'radix-ui'
import { type ComponentProps, type PointerEvent, useRef, useState } from 'react'

import { Button } from '../components/button'
import { cn } from '../lib/cn'

export type InkColor = 'ink' | 'indigo' | 'green' | 'amber'

export interface Stroke {
  id: string
  color: InkColor
  /** Pixels from the top left corner of the pad. */
  points: readonly (readonly [x: number, y: number])[]
}

export interface ScratchpadProps extends Omit<ComponentProps<'div'>, 'children'> {
  strokes: readonly Stroke[]
  /** Keep the strokes in your app, so that they are still there when the pad opens again. */
  onStrokesChange: (strokes: Stroke[]) => void
  /** Accessible name of the drawing. Default "Scratchpad". */
  label?: string
  /** Height of the drawing area in pixels. Default 320. */
  height?: number
}

const inks: Record<InkColor, { name: string; stroke: string; swatch: string }> = {
  ink: { name: 'Ink', stroke: 'stroke-fg', swatch: 'bg-fg' },
  indigo: { name: 'Indigo', stroke: 'stroke-accent-text', swatch: 'bg-accent-text' },
  green: { name: 'Green', stroke: 'stroke-success-text', swatch: 'bg-success-text' },
  amber: { name: 'Amber', stroke: 'stroke-warn-text', swatch: 'bg-warn-text' },
}
const inkColors = Object.keys(inks) as InkColor[]
const eraserReach = 10

/** Distance from a point to the line between two others. */
function distance(
  [px, py]: readonly [number, number],
  [ax, ay]: readonly [number, number],
  [bx, by]: readonly [number, number],
) {
  const length = (bx - ax) ** 2 + (by - ay) ** 2
  const along = length
    ? Math.min(1, Math.max(0, ((px - ax) * (bx - ax) + (py - ay) * (by - ay)) / length))
    : 0
  return Math.hypot(px - ax - along * (bx - ax), py - ay - along * (by - ay))
}

const touches = (stroke: Stroke, point: readonly [number, number]) =>
  stroke.points.some((end, at) => distance(point, stroke.points[at - 1] ?? end, end) <= eraserReach)

// A line back to the start draws a dot for a single tap.
const toPath = ({ points }: Stroke) =>
  `M${points.map(([x, y]) => `${x} ${y}`).join('L')}${points.length === 1 ? 'Z' : ''}`

function position(event: PointerEvent<HTMLElement>): readonly [number, number] {
  const box = event.currentTarget.getBoundingClientRect()
  return [Math.round(event.clientX - box.left), Math.round(event.clientY - box.top)]
}

/**
 * A pad for working things out by hand. The colours follow the theme, and the eraser removes whole
 * strokes. Put it in a DialogContent or a Drawer.
 */
export function Scratchpad({
  strokes,
  onStrokesChange,
  label = 'Scratchpad',
  height = 320,
  className,
  ...props
}: ScratchpadProps) {
  const [tool, setTool] = useState<InkColor | 'eraser'>('ink')
  // Pointer events can arrive faster than React renders, so the refs hold the truth and `draft` only
  // draws it.
  const drawing = useRef<Stroke | null>(null)
  const erasing = useRef(false)
  const [draft, setDraft] = useState<Stroke | null>(null)

  // Moves can arrive before `strokes` is updated, which must not bring back an erased stroke.
  const erased = useRef(new Set<string>())

  function erase(point: readonly [number, number]) {
    for (const stroke of strokes) if (touches(stroke, point)) erased.current.add(stroke.id)
    const kept = strokes.filter((stroke) => !erased.current.has(stroke.id))
    if (kept.length < strokes.length) onStrokesChange(kept)
  }

  function handlePointerDown(event: PointerEvent<HTMLElement>) {
    if (event.button !== 0 || !event.isPrimary) return
    event.currentTarget.setPointerCapture(event.pointerId)
    const point = position(event)
    if (tool === 'eraser') {
      erasing.current = true
      erased.current.clear()
      erase(point)
    } else {
      const id = `${Date.now()}-${strokes.length}`
      drawing.current = { id, color: tool, points: [point] }
      setDraft(drawing.current)
    }
  }

  function handlePointerMove(event: PointerEvent<HTMLElement>) {
    if (!event.isPrimary) return
    const point = position(event)
    if (erasing.current) erase(point)
    if (drawing.current) {
      const { id, color, points } = drawing.current
      drawing.current = { id, color, points: [...points, point] }
      setDraft(drawing.current)
    }
  }

  function handlePointerEnd() {
    if (drawing.current) onStrokesChange([...strokes, drawing.current])
    drawing.current = null
    erasing.current = false
    setDraft(null)
  }

  return (
    <div {...props} className={cn('font-body', className)}>
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <Primitive.Root
          type="single"
          aria-label="Tool"
          value={tool}
          onValueChange={(next) => {
            if (next) setTool(next as InkColor | 'eraser')
          }}
          className="flex items-center gap-1"
        >
          {inkColors.map((color) => (
            <Primitive.Item
              key={color}
              value={color}
              aria-label={inks[color].name}
              className="focus-ring inline-flex size-7 cursor-pointer items-center justify-center rounded-full border border-transparent bg-transparent p-0 hover:bg-tint/5 data-[state=on]:border-fg"
            >
              <span aria-hidden="true" className={cn('size-4 rounded-full', inks[color].swatch)} />
            </Primitive.Item>
          ))}
          <Primitive.Item
            value="eraser"
            className="focus-ring ml-1 min-h-7 cursor-pointer rounded-sm border border-transparent bg-transparent px-2 text-label font-ui text-muted hover:text-fg data-[state=on]:border-fg data-[state=on]:text-fg"
          >
            Eraser
          </Primitive.Item>
        </Primitive.Root>
        <Button
          variant="subtle"
          disabled={strokes.length === 0}
          focusableWhenDisabled
          onClick={() => onStrokesChange(strokes.slice(0, -1))}
          className="ml-auto"
        >
          Undo
        </Button>
        <Button
          variant="subtle"
          disabled={strokes.length === 0}
          focusableWhenDisabled
          onClick={() => onStrokesChange([])}
        >
          Clear
        </Button>
      </div>
      <div
        role="img"
        aria-label={`${label}, ${strokes.length} ${strokes.length === 1 ? 'stroke' : 'strokes'}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        className="cursor-crosshair touch-none overflow-hidden rounded-md bg-bg bg-[radial-gradient(var(--color-pill-border)_1px,transparent_1px)] bg-size-[20px_20px] shadow-ring select-none"
        style={{ height }}
      >
        <svg
          aria-hidden="true"
          className="pointer-events-none size-full"
          fill="none"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {(draft ? [...strokes, draft] : strokes).map((stroke) => (
            <path key={stroke.id} d={toPath(stroke)} className={inks[stroke.color].stroke} />
          ))}
        </svg>
      </div>
    </div>
  )
}
