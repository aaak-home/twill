import { Toast as Primitive } from 'radix-ui'
import { createContext, type ReactNode, useCallback, useContext, useRef, useState } from 'react'

import { Glyph } from '../lib/glyph'
import { Button } from './button'
import { IconButton } from './icon-button'
import { StatusMark, type Tone } from './status'

export interface ToastOptions {
  title: string
  description?: ReactNode
  /** Default "success". "danger" is announced at once. */
  tone?: Tone
  /** One quick follow-up. It must also be possible elsewhere, because the toast goes away. */
  action?: { label: string; onClick: () => void }
  /** Milliseconds on screen. Default 5000. Waits while hovered or focused. */
  duration?: number
}

interface ToastEntry extends ToastOptions {
  id: number
  open: boolean
}

const ToastContext = createContext<((options: ToastOptions) => void) | null>(null)

/** Returns a function that shows a short confirmation. Needs a ToastProvider above it. */
export function useToast(): (options: ToastOptions) => void {
  const toast = useContext(ToastContext)
  if (!toast) throw new Error('useToast must be used inside a ToastProvider')
  return toast
}

export interface ToastProviderProps {
  children: ReactNode
  /** Accessible name of the list of toasts. Default "Notifications". */
  label?: string
  /** Accessible name of the button that closes a toast. Default "Dismiss". */
  dismissLabel?: string
}

/** Place it once, around the app. */
export function ToastProvider({
  children,
  label = 'Notifications',
  dismissLabel = 'Dismiss',
}: ToastProviderProps) {
  const [entries, setEntries] = useState<ToastEntry[]>([])
  const nextId = useRef(0)

  const toast = useCallback((options: ToastOptions) => {
    nextId.current += 1
    const entry = { ...options, id: nextId.current, open: true }
    // Closed ones have finished their exit animation by now.
    setEntries((current) => [...current.filter((item) => item.open), entry])
  }, [])

  const close = (id: number) =>
    setEntries((current) =>
      current.map((item) => (item.id === id ? Object.assign({}, item, { open: false }) : item)),
    )

  return (
    <ToastContext value={toast}>
      <Primitive.Provider swipeDirection="right">
        {children}
        {entries.map(({ id, open, title, description, tone = 'success', action, duration }) => (
          <Primitive.Root
            key={id}
            open={open}
            onOpenChange={(next) => {
              if (!next) close(id)
            }}
            type={tone === 'danger' ? 'foreground' : 'background'}
            duration={duration ?? 5000}
            className="flex items-start gap-3 rounded-md border border-border bg-surface p-3 font-body text-caption shadow-raised motion-safe:data-[state=closed]:animate-exit motion-safe:data-[state=open]:animate-enter"
          >
            <StatusMark tone={tone} className="mt-[5px]" />
            <div className="min-w-0 flex-1">
              <Primitive.Title className="font-ui text-fg">{title}</Primitive.Title>
              {description ? (
                <Primitive.Description className="text-muted">{description}</Primitive.Description>
              ) : null}
            </div>
            {action ? (
              <Primitive.Action altText={action.label} asChild onClick={action.onClick}>
                <Button variant="subtle">{action.label}</Button>
              </Primitive.Action>
            ) : null}
            <Primitive.Close asChild>
              <IconButton label={dismissLabel} className="size-6">
                <Glyph name="close" className="size-3" />
              </IconButton>
            </Primitive.Close>
          </Primitive.Root>
        ))}
        <Primitive.Viewport
          label={label}
          className="fixed right-4 bottom-4 z-60 m-0 flex w-[calc(100vw-2rem)] max-w-90 list-none flex-col gap-2 p-0 outline-none"
        />
      </Primitive.Provider>
    </ToastContext>
  )
}
