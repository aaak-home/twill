import type { ComponentProps } from 'react'

import { cn } from '../lib/cn'

export type SkeletonProps = Omit<ComponentProps<'span'>, 'children'>

/**
 * Holds the place of content that is loading. Give it the size of that content. Decorative: say in
 * words that it loads, or set `aria-busy` on the part around it.
 */
export function Skeleton({ className, ...props }: SkeletonProps) {
  return (
    <span
      {...props}
      aria-hidden="true"
      className={cn(
        'block h-4 animate-live rounded-sm bg-tint/8 motion-reduce:animate-none',
        className,
      )}
    />
  )
}
