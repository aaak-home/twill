import type { ComponentProps, ReactNode } from 'react'

import { cn } from '../lib/cn'
import { Glyph } from '../lib/glyph'
import { type SoftTone, softTone } from './soft-tone'

export interface CalloutProps extends Omit<ComponentProps<'div'>, 'title'> {
  /** Default "neutral". "ai" marks what a model wrote. */
  tone?: SoftTone
  title: ReactNode
  /** Decorative 16px icon. Default: a sparkle for "ai", otherwise none. */
  icon?: ReactNode
  /** Beside the title, such as a small Button. */
  action?: ReactNode
}

/** A tinted panel that sets an explanation or a warning apart from the text around it. */
export function Callout({
  tone = 'neutral',
  title,
  icon = tone === 'ai' ? <Glyph name="sparkle" /> : null,
  action,
  className,
  children,
  ...props
}: CalloutProps) {
  return (
    <div
      {...props}
      className={cn('rounded-md border p-4 font-body text-caption', softTone[tone], className)}
    >
      <div className="flex min-h-6 items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 font-strong">
          {icon ? (
            <span className="inline-flex" aria-hidden="true">
              {icon}
            </span>
          ) : null}
          {title}
        </div>
        {action}
      </div>
      {children ? <div className="mt-1.5 text-sm text-fg">{children}</div> : null}
    </div>
  )
}
