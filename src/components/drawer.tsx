import { Dialog as Primitive } from 'radix-ui'
import type { ComponentProps, ReactNode } from 'react'

import { cn } from '../lib/cn'
import { Glyph } from '../lib/glyph'
import { IconButton } from './icon-button'

export const Drawer = Primitive.Root
export const DrawerTrigger = Primitive.Trigger
export const DrawerClose = Primitive.Close

export interface DrawerContentProps extends Omit<
  ComponentProps<typeof Primitive.Content>,
  'title'
> {
  /** Heading of the drawer, and its accessible name. */
  title: ReactNode
  /** A line above the title, such as an identifier and a status. */
  eyebrow?: ReactNode
  description?: ReactNode
  /** Actions that stay in view at the bottom while the content scrolls. */
  footer?: ReactNode
  /** Accessible name of the close button. Default "Close". */
  closeLabel?: string
}

/** A modal panel at the right edge, to inspect one item without leaving the page. */
export function DrawerContent({
  title,
  eyebrow,
  description,
  footer,
  closeLabel = 'Close',
  className,
  children,
  ...props
}: DrawerContentProps) {
  return (
    <Primitive.Portal>
      <Primitive.Overlay className="fixed inset-0 z-50 bg-overlay data-[state=closed]:animate-fade-out data-[state=open]:animate-fade-in motion-reduce:animate-none!" />
      <Primitive.Content
        // Radix warns when a dialog has neither a description nor this explicit opt-out.
        {...(description ? {} : { 'aria-describedby': undefined })}
        {...props}
        className={cn(
          'fixed inset-y-0 right-0 z-50 flex w-full max-w-120 flex-col border-l border-border bg-surface',
          'font-body text-small text-fg-2 shadow-dialog outline-none',
          'data-[state=closed]:animate-slide-out data-[state=open]:animate-slide-in motion-reduce:animate-none!',
          className,
        )}
      >
        <div className="flex items-start justify-between gap-4 border-b border-border p-6">
          <div className="min-w-0">
            {eyebrow ? (
              <div className="mb-2 flex flex-wrap items-center gap-2 text-label text-muted">
                {eyebrow}
              </div>
            ) : null}
            <Primitive.Title className="m-0 text-title font-strong text-fg">
              {title}
            </Primitive.Title>
            {description ? (
              <Primitive.Description className="mt-2 mb-0 text-small text-muted">
                {description}
              </Primitive.Description>
            ) : null}
          </div>
          <Primitive.Close asChild>
            <IconButton label={closeLabel} className="-mt-0.5">
              <Glyph name="close" />
            </IconButton>
          </Primitive.Close>
        </div>
        <div className="flex-1 overflow-y-auto p-6">{children}</div>
        {footer ? (
          <div className="flex flex-wrap gap-2 border-t border-border px-6 py-4">{footer}</div>
        ) : null}
      </Primitive.Content>
    </Primitive.Portal>
  )
}
