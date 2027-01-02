import type { ComponentProps, ReactNode } from 'react'

import { Badge } from '../components/badge'
import { Button } from '../components/button'
import { Meter } from '../components/meter'
import { cn } from '../lib/cn'

export type Priority = 'high' | 'medium' | 'low'

export interface Skill {
  id: string
  name: string
  priority: Priority
  /** Share of recent answers that were right, 0 to 100. */
  mastery: number
  /** Such as "SKL-01". */
  reference?: string
  /** The test it belongs to, such as "CogAT". */
  exam?: string
  /** Such as "2d ago". */
  lastPracticed?: ReactNode
  /** A short fact below the name, such as "4 of 9 correct". */
  note?: ReactNode
}

export interface SkillListProps extends Omit<ComponentProps<'section'>, 'children'> {
  /** Heading of the list. */
  label: string
  skills: readonly Skill[]
  /** Shows a button on each row. */
  onPractice?: (id: string) => void
  /** Text of that button. Default "Practice". */
  practiceLabel?: string
  /** Id of the skill whose set is starting. No other set can start until it is cleared. */
  busyId?: string | null
  /** The old name of `busyId`. */
  busy?: string | null
}

const priorities: Record<Priority, { bars: number; text: string }> = {
  high: { bars: 3, text: 'High priority' },
  medium: { bars: 2, text: 'Medium priority' },
  low: { bars: 1, text: 'Low priority' },
}

/** Signal bars, so that priority does not depend on colour. */
function PriorityMark({ priority }: { priority: Priority }) {
  const { bars, text } = priorities[priority]
  return (
    <svg viewBox="0 0 12 12" role="img" aria-label={text} className="size-3 shrink-0 fill-fg-2">
      <title>{text}</title>
      {[1, 2, 3].map((bar) => (
        <rect
          key={bar}
          x={bar * 4 - 4}
          y={12 - bar * 4}
          width="3"
          height={bar * 4}
          rx="1"
          opacity={bar <= bars ? 1 : 0.25}
        />
      ))}
    </svg>
  )
}

/** Skills to work on, with how well each one goes. Shown in the order given. */
export function SkillList({
  label,
  skills,
  onPractice,
  practiceLabel = 'Practice',
  busy = null,
  busyId = busy,
  className,
  ...props
}: SkillListProps) {
  return (
    <section
      {...props}
      aria-label={label}
      className={cn(
        'overflow-hidden rounded-md border border-border bg-card font-body text-caption',
        className,
      )}
    >
      <div className="flex justify-between gap-2 border-b border-border bg-tint/3 px-4 py-2.5">
        <span className="font-strong text-fg">{label}</span>
        <span className="text-muted tabular-nums">
          {skills.length} {skills.length === 1 ? 'skill' : 'skills'}
        </span>
      </div>
      <ul className="m-0 list-none p-0">
        {skills.map((skill) => (
          <li
            key={skill.id}
            className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-border-soft px-4 py-2.5 last:border-0"
          >
            <div className="flex min-w-60 flex-1 items-center gap-2.5">
              <PriorityMark priority={skill.priority} />
              {skill.reference ? (
                <span className="shrink-0 font-mono text-label text-muted">{skill.reference}</span>
              ) : null}
              <span className="min-w-0">
                <span className="block truncate font-ui text-fg" title={skill.name}>
                  {skill.name}
                </span>
                {skill.note ? (
                  <span className="block text-label text-muted tabular-nums">{skill.note}</span>
                ) : null}
              </span>
              {skill.exam ? <Badge variant="soft">{skill.exam}</Badge> : null}
            </div>
            <div className="flex items-center gap-2">
              <Meter
                label={`Mastery of ${skill.name}`}
                value={skill.mastery}
                hideText
                className="w-16"
              />
              <span className="w-9 text-right text-fg-2 tabular-nums" aria-hidden="true">
                {Math.round(skill.mastery)}%
              </span>
            </div>
            {skill.lastPracticed ? (
              <span className="w-14 text-label text-muted">{skill.lastPracticed}</span>
            ) : null}
            {onPractice ? (
              <Button
                variant="subtle"
                busy={busyId === skill.id}
                disabled={busyId !== null && busyId !== skill.id}
                aria-label={`${practiceLabel}: ${skill.name}`}
                onClick={() => onPractice(skill.id)}
              >
                {practiceLabel}
              </Button>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  )
}
