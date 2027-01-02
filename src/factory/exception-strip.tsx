import { Collapsible } from 'radix-ui'
import type { ComponentProps, ReactNode } from 'react'

import { StatusMark } from '../components/status'
import { cn } from '../lib/cn'
import { Glyph } from '../lib/glyph'

export interface ExceptionItem {
  id: string
  /** Ticket or run number, such as "PLAT-388". */
  reference: string
  /** Where it runs, such as the factory's name. */
  source?: string
  title: string
  /** Default "danger". Use "warn" for what will fail soon, such as a gate about to expire. */
  tone?: 'warn' | 'danger'
  /** Why it stopped, in a few words. Can hold a timer: `<>Expires in <Remaining … /></>`. */
  reason: ReactNode
  /** Buttons for this item, such as Inspect and Run again. */
  actions?: ReactNode
}

export interface ExceptionStripProps extends Omit<ComponentProps<'section'>, 'children'> {
  /** Heading of the strip. Default "Needs attention". */
  label?: string
  items: readonly ExceptionItem[]
  /** Default true. */
  defaultOpen?: boolean
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

/** What has stopped and needs a person, above everything else. Renders nothing when empty. */
export function ExceptionStrip({
  label = 'Needs attention',
  items,
  defaultOpen = true,
  open,
  onOpenChange,
  className,
  ...props
}: ExceptionStripProps) {
  if (items.length === 0) return null
  const tone = items.some((item) => item.tone !== 'warn') ? 'danger' : 'warn'
  return (
    <Collapsible.Root asChild defaultOpen={defaultOpen} open={open} onOpenChange={onOpenChange}>
      <section
        {...props}
        aria-label={label}
        className={cn(
          'rounded-md border bg-card font-body text-caption text-fg-2',
          tone === 'danger' ? 'border-danger-text' : 'border-warn-text',
          className,
        )}
      >
        <Collapsible.Trigger className="group focus-ring flex w-full cursor-pointer items-center gap-2 rounded-md border-0 bg-transparent px-4 py-2.5 text-left font-strong text-fg">
          <StatusMark tone={tone} />
          {label}
          <span className="font-normal text-muted tabular-nums">{items.length}</span>
          <Glyph
            name="chevronDown"
            className="ml-auto size-4 text-muted group-data-[state=open]:rotate-180"
          />
        </Collapsible.Trigger>
        <Collapsible.Content asChild>
          <ul className="m-0 list-none p-0">
            {items.map((item) => (
              <li
                key={item.id}
                className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border px-4 py-2.5"
              >
                <div className="min-w-60 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-label text-muted">
                    <span className="font-mono">{item.reference}</span>
                    {item.source ? <span>{item.source}</span> : null}
                    <span
                      className={cn(
                        'inline-flex min-h-5 items-center rounded-pill px-2 font-ui',
                        item.tone === 'warn' ? 'bg-warn text-warn-on' : 'bg-danger text-danger-on',
                      )}
                    >
                      <span>{item.reason}</span>
                    </span>
                  </div>
                  <div className="mt-1 truncate text-fg" title={item.title}>
                    {item.title}
                  </div>
                </div>
                {item.actions ? <div className="flex gap-2">{item.actions}</div> : null}
              </li>
            ))}
          </ul>
        </Collapsible.Content>
      </section>
    </Collapsible.Root>
  )
}
