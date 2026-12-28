import type { ComponentProps, ReactNode } from 'react'

import { cn } from '../lib/cn'

export interface IconButtonProps extends ComponentProps<'button'> {
  /** Accessible name. Required: the button has no visible text. */
  label: string
  /** A 16px icon that uses currentColor. */
  children: ReactNode
}

/** A circular button for close, menu and other icon-only actions. */
export function IconButton({ label, className, children, ...props }: IconButtonProps) {
  return (
    <button
      type="button"
      {...props}
      aria-label={label}
      className={cn(
        'inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full',
        'border border-border bg-white/3 text-fg not-disabled:hover:bg-white/5',
        'focus-ring transition-colors motion-reduce:transition-none',
        'disabled:cursor-not-allowed disabled:text-meta',
        className,
      )}
    >
      {children}
    </button>
  )
}
