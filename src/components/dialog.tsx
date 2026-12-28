import { Dialog as Primitive } from 'radix-ui'
import type { ComponentProps, ReactNode } from 'react'

import { cn } from '../lib/cn'
import { Glyph } from '../lib/glyph'
import { IconButton } from './icon-button'

export const Dialog = Primitive.Root
export const DialogTrigger = Primitive.Trigger
export const DialogClose = Primitive.Close

export interface DialogContentProps extends Omit<
  ComponentProps<typeof Primitive.Content>,
  'title'
> {
  /** Heading of the dialog, and its accessible name. */
  title: ReactNode
  /** One or two sentences under the title. */
  description?: ReactNode
  /** Actions at the bottom right. Wrap dismissing ones in DialogClose. */
  footer?: ReactNode
  /** Accessible name of the close button. Default "Close". */
  closeLabel?: string
}

/** A modal panel over a dimmed page. Traps focus and closes on Escape. */
export function DialogContent({
  title,
  description,
  footer,
  closeLabel = 'Close',
  className,
  children,
  ...props
}: DialogContentProps) {
  return (
    <Primitive.Portal>
      <Primitive.Overlay className="fixed inset-0 z-50 bg-overlay data-[state=closed]:animate-fade-out data-[state=open]:animate-fade-in motion-reduce:animate-none!" />
      <Primitive.Content
        // Radix warns when a dialog has neither a description nor this explicit opt-out.
        {...(description ? {} : { 'aria-describedby': undefined })}
        {...props}
        className={cn(
          'fixed top-1/2 left-1/2 z-50 w-[calc(100vw-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2',
          'max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-lg border border-border bg-surface p-6',
          'font-body text-small text-fg-2 shadow-dialog outline-none',
          'data-[state=closed]:animate-exit data-[state=open]:animate-enter motion-reduce:animate-none!',
          className,
        )}
      >
        <div className="flex items-start justify-between gap-4">
          <Primitive.Title className="m-0 text-title font-strong text-fg">{title}</Primitive.Title>
          <Primitive.Close asChild>
            <IconButton label={closeLabel} className="-mt-0.5">
              <Glyph name="close" />
            </IconButton>
          </Primitive.Close>
        </div>
        {description ? (
          <Primitive.Description className="mt-2 mb-0 text-small text-muted">
            {description}
          </Primitive.Description>
        ) : null}
        {children ? <div className="mt-4">{children}</div> : null}
        {footer ? <div className="mt-6 flex flex-wrap justify-end gap-2">{footer}</div> : null}
      </Primitive.Content>
    </Primitive.Portal>
  )
}
