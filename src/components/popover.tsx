import { Popover as Primitive } from 'radix-ui'
import type { ComponentProps } from 'react'

import { cn } from '../lib/cn'
import { floatingClasses } from './floating'

export const Popover = Primitive.Root
export const PopoverTrigger = Primitive.Trigger
export const PopoverAnchor = Primitive.Anchor
export const PopoverClose = Primitive.Close

export interface PopoverContentProps extends ComponentProps<typeof Primitive.Content> {
  /** Accessible name of the panel. */
  label: string
}

/** A small non-modal panel attached to its trigger. */
export function PopoverContent({
  label,
  sideOffset = 6,
  className,
  ...props
}: PopoverContentProps) {
  return (
    <Primitive.Portal>
      <Primitive.Content
        collisionPadding={8}
        {...props}
        aria-label={label}
        sideOffset={sideOffset}
        className={cn(
          floatingClasses,
          'w-72 origin-(--radix-popover-content-transform-origin) p-4 text-small text-fg-2',
          className,
        )}
      />
    </Primitive.Portal>
  )
}
