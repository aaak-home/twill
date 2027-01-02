import type { ComponentProps } from 'react'

import { cn } from '../lib/cn'
import { Glyph } from '../lib/glyph'

export interface QuestionMapItem {
  id: string
  answered?: boolean
  /** Marked for review. */
  flagged?: boolean
}

export interface QuestionMapProps extends Omit<ComponentProps<'div'>, 'children' | 'onSelect'> {
  questions: readonly QuestionMapItem[]
  /** Id of the question on screen. */
  current: string
  onSelect: (id: string) => void
  /** Accessible name of the list. Default "Questions". */
  label?: string
  /** Default 5. */
  columns?: number
}

/** Every question of a set, to see what is left and jump to it. Put it in a PopoverContent. */
export function QuestionMap({
  questions,
  current,
  onSelect,
  label = 'Questions',
  columns = 5,
  className,
  ...props
}: QuestionMapProps) {
  return (
    <div {...props} className={cn('font-body', className)}>
      <ol
        aria-label={label}
        className="m-0 grid list-none gap-2 p-0"
        style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
      >
        {questions.map((question, position) => (
          <li key={question.id}>
            <button
              type="button"
              aria-current={question.id === current ? 'step' : undefined}
              aria-label={[
                `Question ${position + 1}`,
                question.answered ? 'answered' : 'not answered',
                question.flagged && 'marked for review',
              ]
                .filter(Boolean)
                .join(', ')}
              onClick={() => onSelect(question.id)}
              className={cn(
                'focus-ring relative h-9 w-full cursor-pointer rounded-sm border p-0 font-mono text-label text-fg',
                'transition-colors hover:border-fg motion-reduce:transition-none',
                question.answered
                  ? 'border-accent-text bg-accent/20'
                  : 'border-dashed border-muted bg-transparent',
                'aria-[current=step]:ring-2 aria-[current=step]:ring-fg',
              )}
            >
              {position + 1}
              {question.flagged ? (
                <span className="absolute -top-1.5 -right-1.5 flex size-4 items-center justify-center rounded-full bg-warn text-warn-on">
                  <Glyph name="flag" className="size-2.5" />
                </span>
              ) : null}
            </button>
          </li>
        ))}
      </ol>
      <ul
        aria-hidden="true"
        className="m-0 mt-3 flex list-none flex-wrap gap-x-3 gap-y-1 p-0 text-label text-muted"
      >
        <li className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-micro border border-accent-text bg-accent/20" />
          Answered
        </li>
        <li className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-micro border border-dashed border-muted" />
          Not answered
        </li>
        <li className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-warn" />
          For review
        </li>
      </ul>
    </div>
  )
}
