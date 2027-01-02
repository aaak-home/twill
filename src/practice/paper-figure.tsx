import type { ComponentProps, ReactNode } from 'react'

import { cn } from '../lib/cn'
import { Glyph } from '../lib/glyph'

export interface PaperHole {
  /** From the left edge of the sheet, 0 to 100. */
  x: number
  /** From the top edge of the sheet, 0 to 100. */
  y: number
}

export type PaperFold = 'vertical' | 'horizontal'

export interface PaperFigureProps extends Omit<ComponentProps<'svg'>, 'children'> {
  /** What the figure shows, for people who cannot see it. Do not give the answer away. */
  label: string
  /** Folds that are already made, in order. `crease` is the one after them. */
  folds?: readonly PaperFold[]
  /** Where the fold is. */
  crease?: PaperFold
  /**
   * "folding" draws the arrow and "folded" the covered half. The right half goes over the left
   * one, or with a horizontal crease the bottom half over the top one. Default "open".
   */
  state?: 'open' | 'folding' | 'folded'
  /** Positions are on the whole sheet, so a folded one only has holes in the part that is left. */
  holes?: readonly PaperHole[]
  /** Default size 80px. */
}

const noHoles: readonly PaperHole[] = []
const noFolds: readonly PaperFold[] = []

/** What is left of the sheet, always at its top left. Only the corners of the sheet are round. */
function outline(width: number, height: number) {
  const right = width === 100
  const bottom = height === 100
  return [
    `M4 0H${right ? 96 : width}`,
    right ? 'a4 4 0 0 1 4 4' : '',
    `V${right && bottom ? 96 : height}`,
    right && bottom ? 'a4 4 0 0 1-4 4' : '',
    `H${bottom ? 4 : 0}`,
    bottom ? 'a4 4 0 0 1-4-4' : '',
    'V4a4 4 0 0 1 4-4Z',
  ].join('')
}

/** A square sheet of paper, for paper folding questions. */
export function PaperFigure({
  label,
  folds = noFolds,
  crease,
  state = 'open',
  holes = noHoles,
  className,
  ...props
}: PaperFigureProps) {
  const made = crease && state === 'folded' ? [...folds, crease] : folds
  const width = 100 / 2 ** made.filter((fold) => fold === 'vertical').length
  const height = 100 / 2 ** made.filter((fold) => fold === 'horizontal').length
  const next = state === 'folded' ? undefined : crease
  const arrow = Math.min(width, height) / 100
  return (
    <svg
      {...props}
      viewBox="0 0 112 112"
      role="img"
      aria-label={label}
      fill="none"
      strokeWidth={1.75}
      className={cn('size-20 shrink-0', className)}
    >
      <g transform="translate(6 6)">
        {made.length > 0 ? (
          <rect width="100" height="100" rx="4" strokeDasharray="4 3" className="stroke-muted" />
        ) : null}
        <path
          d={outline(width, height)}
          className={
            made.length > 0 ? 'fill-accent/15 stroke-accent-text' : 'fill-surface-warm stroke-muted'
          }
        />
        {next ? (
          <path
            d={next === 'vertical' ? `M${width / 2} 0V${height}` : `M0 ${height / 2}H${width}`}
            strokeDasharray="4 3"
            className={state === 'folding' ? 'stroke-accent-text' : 'stroke-muted'}
          />
        ) : null}
        {next && state === 'folding' ? (
          <path
            d="M78 50C72 34 40 32 28 46m0-10v10h10"
            transform={`translate(${width / 2} ${height / 2}) scale(${arrow}) ${next === 'horizontal' ? 'rotate(90)' : ''} translate(-50 -50)`}
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
            className="stroke-accent-text"
          />
        ) : null}
        {holes.map((hole) => (
          <circle key={`${hole.x} ${hole.y}`} cx={hole.x} cy={hole.y} r="6" className="fill-fg" />
        ))}
      </g>
    </svg>
  )
}

export interface FigureStep {
  id: string
  /** Such as "Fold right to left". */
  caption: string
  figure: ReactNode
}

export interface FigureStepsProps extends Omit<ComponentProps<'ol'>, 'children'> {
  steps: readonly FigureStep[]
  /** Accessible name of the list. Default "Steps". */
  label?: string
}

/** Figures in the order things happen. */
export function FigureSteps({ steps, label = 'Steps', className, ...props }: FigureStepsProps) {
  return (
    <ol
      {...props}
      aria-label={label}
      className={cn(
        'm-0 flex list-none flex-wrap items-center justify-center gap-5 rounded-md border border-border-soft bg-tint/3 p-4 font-body text-label text-muted',
        className,
      )}
    >
      {steps.map((step, position) => (
        <li key={step.id} className="flex items-center gap-5">
          {position > 0 ? <Glyph name="right" /> : null}
          <figure className="m-0 grid justify-items-center gap-1.5">
            {step.figure}
            <figcaption>
              {position + 1}. {step.caption}
            </figcaption>
          </figure>
        </li>
      ))}
    </ol>
  )
}
