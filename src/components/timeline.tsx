import type { ComponentProps, ReactNode } from 'react'

import { cn } from '../lib/cn'
import { StatusMark, type Tone } from './status'

export interface TimelineItem {
  id: string
  /** When it happened, such as "14:02" or an Elapsed. */
  time: ReactNode
  title: ReactNode
  detail?: ReactNode
  /** Default "neutral". */
  tone?: Tone
  /** Pulses the mark, for a step that is still going on. */
  live?: boolean
}

export interface TimelineProps extends Omit<ComponentProps<'ol'>, 'children'> {
  /** Accessible name of the list. */
  label: string
  items: readonly TimelineItem[]
}

/** What happened, in order. */
export function Timeline({ label, items, className, ...props }: TimelineProps) {
  return (
    <ol
      {...props}
      aria-label={label}
      className={cn('m-0 list-none p-0 font-body text-caption', className)}
    >
      {items.map((item) => (
        <li key={item.id} className="group relative flex gap-3 pb-4 last:pb-0">
          <span
            aria-hidden="true"
            className="absolute top-5 bottom-0 left-[4.5px] w-px bg-border group-last:hidden"
          />
          <StatusMark tone={item.tone ?? 'neutral'} live={item.live} className="mt-[5px]" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap justify-between gap-x-3">
              <span className="text-fg">{item.title}</span>
              <span className="text-muted tabular-nums">{item.time}</span>
            </div>
            {item.detail ? <div className="text-muted">{item.detail}</div> : null}
          </div>
        </li>
      ))}
    </ol>
  )
}
