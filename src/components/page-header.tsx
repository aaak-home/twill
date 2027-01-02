import type { ComponentProps, ReactNode } from 'react'

import { cn } from '../lib/cn'

export interface PageHeaderProps extends Omit<ComponentProps<'div'>, 'children' | 'title'> {
  title: ReactNode
  description?: ReactNode
  /** Short facts on the right, such as "3 drafts waiting". */
  meta?: ReactNode
  /** Buttons for the whole page. */
  actions?: ReactNode
}

/** The title of a page in an app, as its only h1. */
export function PageHeader({
  title,
  description,
  meta,
  actions,
  className,
  ...props
}: PageHeaderProps) {
  return (
    <div
      {...props}
      className={cn(
        'flex flex-wrap items-end justify-between gap-x-6 gap-y-3 font-body',
        className,
      )}
    >
      <div className="min-w-0">
        <h1 className="m-0 text-xl font-strong text-fg">{title}</h1>
        {description ? (
          <p className="mt-2 mb-0 max-w-2xl text-caption text-muted">{description}</p>
        ) : null}
      </div>
      {meta || actions ? (
        <div className="flex flex-wrap items-center gap-3 text-caption text-muted">
          {meta ? <span>{meta}</span> : null}
          {actions}
        </div>
      ) : null}
    </div>
  )
}
