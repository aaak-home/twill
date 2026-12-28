import { Tooltip as Primitive } from 'radix-ui'
import type { ComponentProps, ReactElement, ReactNode } from 'react'

import { cn } from '../lib/cn'

export interface TooltipProps extends Pick<
  ComponentProps<typeof Primitive.Root>,
  'open' | 'defaultOpen' | 'onOpenChange' | 'delayDuration'
> {
  /** Short plain text. Never the only place for information people need. */
  content: ReactNode
  /** Default "top". */
  side?: 'top' | 'right' | 'bottom' | 'left'
  /** One focusable element, such as a Button or IconButton. */
  children: ReactElement
  className?: string
}

/** Names or explains a control on hover and keyboard focus. */
export function Tooltip({
  content,
  side = 'top',
  delayDuration = 400,
  children,
  className,
  ...props
}: TooltipProps) {
  return (
    <Primitive.Provider delayDuration={delayDuration}>
      <Primitive.Root {...props}>
        <Primitive.Trigger asChild>{children}</Primitive.Trigger>
        <Primitive.Portal>
          <Primitive.Content
            side={side}
            sideOffset={6}
            collisionPadding={8}
            className={cn(
              'z-50 max-w-60 rounded-sm border border-border bg-surface px-2 py-1 font-body text-label text-fg shadow-raised',
              'animate-fade-in motion-reduce:animate-none',
              className,
            )}
          >
            {content}
          </Primitive.Content>
        </Primitive.Portal>
      </Primitive.Root>
    </Primitive.Provider>
  )
}
