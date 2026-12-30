import type { ReactNode } from 'react'

import { cn } from '../lib/cn'
import { Glyph } from '../lib/glyph'

export interface PaperHole {
  /** From the left edge of the sheet, 0 to 100. */
  x: number
  /** From the top edge of the sheet, 0 to 100. */
  y: number
}

export interface PaperFigureProps {
  /** What the figure shows, for people who cannot see it. Do not give the answer away. */
  label: string
  /** Where the fold is. */
  crease?: 'vertical' | 'horizontal'
  /**
   * "folding" draws the arrow and "folded" the covered half. The right half goes over the left
   * one, or with a horizontal crease the bottom half over the top one. Default "open".
   */
  state?: 'open' | 'folding' | 'folded'
  holes?: readonly PaperHole[]
  /** Default size 80px. */
  className?: string
}

const noHoles: readonly PaperHole[] = []

/** A square sheet of paper, for paper folding questions. */
export function PaperFigure({
  label,
  crease,
  state = 'open',
  holes = noHoles,
  className,
}: PaperFigureProps) {
  const folded = crease !== undefined && state === 'folded'
  return (
    <svg
      viewBox="0 0 112 112"
      role="img"
      aria-label={label}
      fill="none"
      strokeWidth={1.75}
      className={cn('size-20 shrink-0', className)}
    >
      <g transform="translate(6 6)">
        <g transform={crease === 'horizontal' ? 'rotate(90 50 50)' : undefined}>
          {folded ? (
            <>
              <path
                d="M50 0h46a4 4 0 0 1 4 4v92a4 4 0 0 1-4 4H50"
                strokeDasharray="4 3"
                className="stroke-muted"
              />
              <path
                d="M50 0H4a4 4 0 0 0-4 4v92a4 4 0 0 0 4 4h46Z"
                className="fill-accent/15 stroke-accent-text"
              />
            </>
          ) : (
            <rect width="100" height="100" rx="4" className="fill-surface-warm stroke-muted" />
          )}
          {crease && !folded ? (
            <path
              d="M50 0v100"
              strokeDasharray="4 3"
              className={state === 'folding' ? 'stroke-accent-text' : 'stroke-muted'}
            />
          ) : null}
          {crease && state === 'folding' ? (
            <path
              d="M78 50C72 34 40 32 28 46m0-10v10h10"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="stroke-accent-text"
            />
          ) : null}
        </g>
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

export interface FigureStepsProps {
  steps: readonly FigureStep[]
  /** Accessible name of the list. Default "Steps". */
  label?: string
  className?: string
}

/** Figures in the order things happen. */
export function FigureSteps({ steps, label = 'Steps', className }: FigureStepsProps) {
  return (
    <ol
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
