import type { ComponentProps, ReactNode } from 'react'

import { cn } from '../lib/cn'

export interface EmptyStateProps extends Omit<ComponentProps<'div'>, 'title'> {
  /** What is empty, such as "Inbox zero". */
  title: ReactNode
  description?: ReactNode
  /** Decorative icon above the title. */
  icon?: ReactNode
  /** One way forward, such as a Button. */
  action?: ReactNode
}

/** Stands in for a list or panel that has nothing to show. */
export function EmptyState({
  title,
  description,
  icon,
  action,
  className,
  ...props
}: EmptyStateProps) {
  return (
    <div
      {...props}
      className={cn('grid justify-items-center px-6 py-10 text-center font-body', className)}
    >
      {icon ? (
        <span className="mb-3 inline-flex text-muted" aria-hidden="true">
          {icon}
        </span>
      ) : null}
      <p className="m-0 text-small font-strong text-fg">{title}</p>
      {description ? (
        <p className="m-0 mt-1 max-w-xs text-caption text-muted">{description}</p>
      ) : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  )
}
