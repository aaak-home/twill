import type { ComponentProps, ReactNode } from 'react'

import { cn } from '../lib/cn'

export interface IconButtonProps extends ComponentProps<'button'> {
  /** Accessible name. Required: the button has no visible text. */
  label: string
  /** Use "large" (48px) for young children and touch screens. Default "standard" (32px). */
  size?: 'standard' | 'large'
  /** A 16px icon that uses currentColor. */
  children: ReactNode
}

/** A circular button for close, menu and other icon-only actions. */
export function IconButton({
  label,
  size = 'standard',
  className,
  children,
  ...props
}: IconButtonProps) {
  return (
    <button
      type="button"
      {...props}
      aria-label={label}
      className={cn(
        'inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full',
        'border border-border bg-tint/3 text-fg not-disabled:hover:bg-tint/5',
        'focus-ring transition-colors motion-reduce:transition-none',
        'disabled:cursor-not-allowed disabled:text-meta',
        size === 'large' ? 'size-12 [&_svg]:size-5' : 'size-8',
        className,
      )}
    >
      {children}
    </button>
  )
}
