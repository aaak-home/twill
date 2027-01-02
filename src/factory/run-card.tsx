import { Collapsible } from 'radix-ui'
import type { ComponentProps, MouseEvent, ReactNode } from 'react'

import { Badge } from '../components/badge'
import { Meter } from '../components/meter'
import { Status, type Tone } from '../components/status'
import { cn } from '../lib/cn'
import { Glyph } from '../lib/glyph'
import { type RenderLink, renderAnchor } from '../lib/render-link'
import { type Stage, StageStepper } from './stage-stepper'

export interface RunStatus {
  tone: Tone
  /** The state in words. Can hold a timer: `<>Waiting <Elapsed since={openedAt} /></>`. */
  label: ReactNode
  /** Set while an agent is working. */
  live?: boolean
}

export interface SubRun {
  id: string
  title: string
  status: RunStatus
  href?: string
}

export interface RunBudget {
  used: number
  limit: number
  /** Default: US dollars. */
  format?: (amount: number) => string
}

export interface RunCardProps extends Omit<ComponentProps<'article'>, 'children'> {
  /** Ticket or run number, such as "PROJ-142". */
  reference: string
  /** Where it runs, such as the factory's name. Leave out when the board shows only one. */
  source?: string
  title: string
  status: RunStatus
  stages?: readonly Stage[]
  /** The bar warns from 75% and turns to danger from 90%. */
  budget?: RunBudget
  /** Child runs. They stay folded until asked for. */
  subRuns?: readonly SubRun[]
  /** One extra line, such as a pull request link or "CI repair 1 of 3". */
  note?: ReactNode
  /** Page of the run. Makes the whole card a link. */
  href?: string
  /** Called on click, for a drawer or a router. With `href`, call preventDefault to stay here. */
  onOpen?: (event: MouseEvent) => void
  /** Renders the links of the card and of its child runs, for a router's Link. */
  renderLink?: RenderLink
}

const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
const formatDollars = (amount: number) => dollars.format(amount)
const noSubRuns: readonly SubRun[] = []
const budgetThresholds = { warn: 0.75, danger: 0.9 }

/** One piece of work on the floor: what it is, how far it is, and what it has cost. */
export function RunCard({
  reference,
  source,
  title,
  status,
  stages,
  budget,
  subRuns = noSubRuns,
  note,
  href,
  onOpen,
  renderLink = renderAnchor,
  className,
  ...props
}: RunCardProps) {
  const current = stages?.find(
    (stage) => stage.state === 'active' || stage.state === 'waiting' || stage.state === 'failed',
  )
  const format = budget?.format ?? formatDollars
  // The title's hit area covers the card, so the card holds one main link and stays valid HTML.
  const openClasses =
    'line-clamp-2 text-left text-caption font-ui text-fg no-underline outline-none after:absolute after:inset-0 after:rounded-md focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-accent-hover'

  return (
    <Collapsible.Root asChild>
      <article
        {...props}
        aria-label={`${reference}: ${title}`}
        className={cn(
          'relative rounded-md border border-border bg-card p-3 font-body text-label text-fg-2 shadow-edge',
          (href !== undefined || onOpen) &&
            'transition-colors hover:border-muted motion-reduce:transition-none',
          className,
        )}
      >
        {status.live ? (
          <span
            aria-hidden="true"
            className="absolute inset-x-3 -top-px h-0.5 animate-live rounded-pill bg-accent motion-reduce:animate-none"
          />
        ) : null}
        <div className="mb-1.5 flex items-center gap-2">
          <span className="shrink-0 font-mono text-muted">{reference}</span>
          {source ? (
            <Badge className="min-h-5 min-w-0 px-2" title={source}>
              <span className="truncate">{source}</span>
            </Badge>
          ) : null}
          {subRuns.length > 0 ? (
            <Collapsible.Trigger className="group focus-ring relative z-1 ml-auto inline-flex min-h-6 shrink-0 cursor-pointer items-center gap-0.5 rounded-sm border-0 bg-tint/5 pr-1 pl-2 text-label font-ui text-fg-2 hover:text-fg">
              {subRuns.length} sub
              <Glyph name="chevronDown" className="size-3.5 group-data-[state=open]:rotate-180" />
            </Collapsible.Trigger>
          ) : null}
        </div>
        {href !== undefined ? (
          renderLink({ href, title, onClick: onOpen, className: openClasses, children: title })
        ) : onOpen ? (
          <button
            type="button"
            title={title}
            onClick={onOpen}
            className={cn(openClasses, 'w-full cursor-pointer border-0 bg-transparent p-0')}
          >
            {title}
          </button>
        ) : (
          <span title={title} className="line-clamp-2 text-caption font-ui text-fg">
            {title}
          </span>
        )}
        {stages ? <StageStepper stages={stages} className="mt-3" /> : null}
        <div className="mt-2 flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5">
          <Status tone={status.tone} live={status.live} className="whitespace-normal tabular-nums">
            <span>{status.label}</span>
          </Status>
          {current ? <span className="truncate text-muted">{current.label}</span> : null}
        </div>
        {note ? <div className="relative z-1 mt-1 w-fit text-muted">{note}</div> : null}
        {budget ? (
          <Meter
            label="Budget"
            value={budget.used}
            max={budget.limit}
            valueText={`${format(budget.used)} / ${format(budget.limit)}`}
            thresholds={budgetThresholds}
            className="mt-2.5"
          />
        ) : null}
        <Collapsible.Content asChild>
          <ul className="relative z-1 m-0 mt-3 list-none border-l border-border p-0 pl-3">
            {subRuns.map((run) => (
              <li key={run.id} className="flex items-center justify-between gap-2 py-1">
                {run.href === undefined ? (
                  <span className="truncate">{run.title}</span>
                ) : (
                  renderLink({
                    href: run.href,
                    className:
                      'focus-ring truncate rounded-micro text-fg-2 no-underline hover:text-fg',
                    children: run.title,
                  })
                )}
                <Status tone={run.status.tone} live={run.status.live} className="text-muted">
                  <span>{run.status.label}</span>
                </Status>
              </li>
            ))}
          </ul>
        </Collapsible.Content>
      </article>
    </Collapsible.Root>
  )
}
