import type { ComponentProps, ReactNode } from 'react'

import { cn } from '../lib/cn'

export type StageState = 'done' | 'active' | 'waiting' | 'failed' | 'upcoming' | 'skipped'

export interface Stage {
  id: string
  label: string
  /** "gate" waits for a person and is a diamond. "loop" repeats and is a dashed ring. */
  kind?: 'work' | 'gate' | 'loop'
  state: StageState
}

export interface StageStepperProps extends Omit<ComponentProps<'ol'>, 'children'> {
  stages: readonly Stage[]
  /** Accessible name of the list. Default "Stages". */
  label?: string
}

const stateText: Record<StageState, string> = {
  done: 'done',
  active: 'in progress',
  waiting: 'waiting for a person',
  failed: 'failed',
  upcoming: 'not started',
  skipped: 'skipped',
}

const stateColor: Record<StageState, string> = {
  done: 'text-success-text',
  active: 'text-accent-text',
  waiting: 'text-warn-text',
  failed: 'text-danger-text',
  upcoming: 'text-muted',
  skipped: 'text-meta',
}

function shape({ kind = 'work', state }: Stage): ReactNode {
  if (state === 'failed') {
    return <path d="m2.5 2.5 7 7M9.5 2.5l-7 7" stroke="currentColor" strokeWidth="2" />
  }
  if (state === 'skipped') return <path d="M2.5 6h7" stroke="currentColor" strokeWidth="1.5" />
  const filled = state !== 'upcoming'
  const paint = {
    fill: filled ? 'currentColor' : 'none',
    stroke: 'currentColor',
    strokeWidth: 1.25,
  }
  if (kind === 'gate') return <path d="M6 1.25 10.75 6 6 10.75 1.25 6Z" {...paint} />
  if (kind === 'loop' && state !== 'done') {
    return (
      <>
        <circle cx="6" cy="6" r="4.5" {...paint} fill="none" strokeDasharray="2.6 2.1" />
        {filled ? <circle cx="6" cy="6" r="1.75" fill="currentColor" /> : null}
      </>
    )
  }
  return <circle cx="6" cy="6" r="3.5" {...paint} />
}

/** Every stage of a blueprint as one small mark, to show how far a run has come. */
export function StageStepper({ stages, label = 'Stages', className, ...props }: StageStepperProps) {
  return (
    <ol
      {...props}
      aria-label={label}
      className={cn('m-0 flex list-none items-center p-0', className)}
    >
      {stages.map((stage) => (
        <li
          key={stage.id}
          title={`${stage.label}: ${stateText[stage.state]}`}
          aria-current={
            stage.state === 'active' || stage.state === 'waiting' || stage.state === 'failed'
              ? 'step'
              : undefined
          }
          className="group flex min-w-3 flex-1 items-center last:flex-none"
        >
          <svg
            viewBox="0 0 12 12"
            aria-hidden="true"
            className={cn(
              'size-3 shrink-0',
              stateColor[stage.state],
              stage.state === 'active' && 'animate-live motion-reduce:animate-none',
            )}
          >
            {shape(stage)}
          </svg>
          <span className="sr-only">
            {stage.label}: {stateText[stage.state]}
          </span>
          <span
            aria-hidden="true"
            className={cn(
              'mx-0.5 h-px flex-1 group-last:hidden',
              stage.state === 'done' ? 'bg-success-text' : 'bg-tint/15',
            )}
          />
        </li>
      ))}
    </ol>
  )
}
