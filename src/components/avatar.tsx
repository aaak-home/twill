import type { ComponentProps } from 'react'

import { cn } from '../lib/cn'

export interface AvatarProps extends Omit<ComponentProps<'span'>, 'children'> {
  /** Its first letter is shown. */
  name: string
  /** Small is 20px, medium 32px. Default "sm". */
  size?: 'sm' | 'md'
}

/** The initial of a person or workspace. Decorative: put the name beside it. */
export function Avatar({ name, size = 'sm', className, ...props }: AvatarProps) {
  return (
    <span
      {...props}
      aria-hidden="true"
      className={cn(
        'inline-flex shrink-0 items-center justify-center bg-accent font-body font-strong text-accent-on uppercase select-none',
        size === 'sm' ? 'size-5 rounded-[4px] text-[11px]' : 'size-8 rounded-sm text-sm',
        className,
      )}
    >
      {Array.from(name.trim())[0]}
    </span>
  )
}
