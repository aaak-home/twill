import type { ComponentProps } from 'react'

import { cn } from '../lib/cn'

export type KbdProps = ComponentProps<'kbd'>

/** One key, drawn as a keycap. Use one per key. The consumer binds the key. */
export function Kbd({ className, ...props }: KbdProps) {
  return (
    <kbd
      {...props}
      className={cn(
        'inline-flex h-[18px] min-w-[18px] shrink-0 items-center justify-center rounded-[4px] px-1',
        'border border-pill-border bg-tint/5 font-mono text-[11px] leading-none font-normal text-muted',
        className,
      )}
    />
  )
}
