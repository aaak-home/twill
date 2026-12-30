import type { ComponentProps, ReactNode } from 'react'

import { cn } from '../lib/cn'
import { Glyph } from '../lib/glyph'
import { type SoftTone, softTone } from './soft-tone'

export interface BadgeProps extends ComponentProps<'span'> {
  /** Default "neutral". */
  variant?: 'neutral' | 'subtle' | 'soft' | 'success'
  /** Colour of the soft variant. Default "neutral". The text must carry the meaning. */
  tone?: SoftTone
  /** Decorative icon before the text (all but success). */
  icon?: ReactNode
  /** Accessible name for the success badge. Default "Complete". */
  label?: string
}

const base = 'inline-flex items-center justify-center whitespace-nowrap font-body font-ui'

/** A small label that shows status or category and cannot be clicked. */
export function Badge({
  variant = 'neutral',
  tone = 'neutral',
  icon,
  label = 'Complete',
  className,
  children,
  ...props
}: BadgeProps) {
  if (variant === 'success') {
    return (
      <span
        {...props}
        role="img"
        aria-label={label}
        className={cn(
          base,
          'size-4 rounded-full bg-emerald text-[10px] leading-none text-success-on',
          className,
        )}
      >
        {children ?? <Glyph name="check" className="size-3" />}
      </span>
    )
  }
  return (
    <span
      {...props}
      className={cn(
        base,
        variant === 'neutral' &&
          'min-h-[22px] gap-[5px] rounded-pill border border-pill-border px-2.5 text-label text-fg-2',
        variant === 'neutral' && icon && 'pl-[5px]',
        variant === 'subtle' &&
          'gap-1 rounded-micro border border-border-soft bg-tint/5 px-2 text-tiny text-fg',
        variant === 'subtle' && icon && 'pl-0.5',
        variant === 'soft' && ['min-h-5 gap-1 rounded-sm border px-1.5 text-label', softTone[tone]],
        className,
      )}
    >
      {icon ? (
        <span className="inline-flex" aria-hidden="true">
          {icon}
        </span>
      ) : null}
      {children}
    </span>
  )
}
