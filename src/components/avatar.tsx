import type { ComponentProps } from 'react'

import { cn } from '../lib/cn'

export interface AvatarProps extends Omit<ComponentProps<'span'>, 'children'> {
  /** Its first letter is shown. */
  name: string
  /** Standard is 20px, large 32px. Default "standard". "sm" and "md" are the old names of these. */
  size?: 'standard' | 'large' | 'sm' | 'md'
}

/** The initial of a person or workspace. Decorative: put the name beside it. */
export function Avatar({ name, size = 'standard', className, ...props }: AvatarProps) {
  return (
    <span
      {...props}
      aria-hidden="true"
      className={cn(
        'inline-flex shrink-0 items-center justify-center bg-accent font-body font-strong text-accent-on uppercase select-none',
        size === 'large' || size === 'md'
          ? 'size-8 rounded-sm text-sm'
          : 'size-5 rounded-xs text-mini',
        className,
      )}
    >
      {Array.from(name.trim())[0]}
    </span>
  )
}
