import type { ComponentProps, ReactNode } from 'react'

import { StatusMark } from '../components/status'
import { cn } from '../lib/cn'

export interface AnswerComparisonProps extends Omit<ComponentProps<'dl'>, 'children'> {
  chosen: ReactNode
  correct: ReactNode
  /** Default "Your answer". */
  chosenLabel?: string
  /** Default "Correct answer". */
  correctLabel?: string
}

/** A wrong answer beside the right one. */
export function AnswerComparison({
  chosen,
  correct,
  chosenLabel = 'Your answer',
  correctLabel = 'Correct answer',
  className,
  ...props
}: AnswerComparisonProps) {
  return (
    <dl {...props} className={cn('m-0 grid gap-3 font-body sm:grid-cols-2', className)}>
      <div className="rounded-md border border-danger/30 bg-danger/12 p-3">
        <dt className="flex items-center gap-1.5 text-label font-ui text-fg-2">
          <StatusMark tone="danger" />
          {chosenLabel}
        </dt>
        <dd className="m-0 mt-1 text-sm text-fg">{chosen}</dd>
      </div>
      <div className="rounded-md border border-success/30 bg-success/12 p-3">
        <dt className="flex items-center gap-1.5 text-label font-ui text-fg-2">
          <StatusMark tone="success" />
          {correctLabel}
        </dt>
        <dd className="m-0 mt-1 text-sm text-fg">{correct}</dd>
      </div>
    </dl>
  )
}
