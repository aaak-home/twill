import { type ComponentProps, useCallback, useSyncExternalStore } from 'react'

export type Instant = Date | string | number

const toMs = (instant: Instant) => new Date(instant).getTime()

/** "45s", "6m", "2h 14m" or "3d 4h". */
export function formatDuration(ms: number): string {
  if (!Number.isFinite(ms)) return '–'
  const seconds = Math.max(0, Math.floor(ms / 1000))
  if (seconds < 60) return `${seconds}s`
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return minutes % 60 ? `${hours}h ${minutes % 60}m` : `${hours}h`
  const days = Math.floor(hours / 24)
  return hours % 24 ? `${days}d ${hours % 24}h` : `${days}d`
}

// One interval serves every timer on the page.
const listeners = new Set<() => void>()
let interval: ReturnType<typeof setInterval> | undefined

function subscribe(listener: () => void) {
  listeners.add(listener)
  interval ??= setInterval(() => {
    for (const notify of listeners) notify()
  }, 1000)
  return () => {
    listeners.delete(listener)
    if (listeners.size === 0) {
      clearInterval(interval)
      interval = undefined
    }
  }
}

/** React compares the text, so a timer only renders again when what it shows changes. */
function useTicking(read: () => string): string {
  return useSyncExternalStore(subscribe, read, read)
}

export interface ElapsedProps extends Omit<ComponentProps<'span'>, 'children'> {
  since: Instant
  /** Stops the clock, for work that has ended. */
  until?: Instant
}

/** Time since a moment. Keeps counting until `until` is set. */
export function Elapsed({ since, until, className, ...props }: ElapsedProps) {
  const start = toMs(since)
  const end = until === undefined ? undefined : toMs(until)
  const text = useTicking(
    useCallback(() => formatDuration((end ?? Date.now()) - start), [start, end]),
  )
  return (
    // The server's clock can differ from the browser's by a tick.
    <span {...props} suppressHydrationWarning className={className}>
      {text}
    </span>
  )
}

export interface RemainingProps extends Omit<ComponentProps<'span'>, 'children'> {
  until: Instant
  /** Shown once the moment has passed. Default "Expired". */
  expiredLabel?: string
}

/** Time left until a deadline. */
export function Remaining({
  until,
  expiredLabel = 'Expired',
  className,
  ...props
}: RemainingProps) {
  const end = toMs(until)
  const text = useTicking(
    useCallback(() => {
      const left = end - Date.now()
      return left <= 0 ? expiredLabel : formatDuration(left)
    }, [end, expiredLabel]),
  )
  return (
    <span {...props} suppressHydrationWarning className={className}>
      {text}
    </span>
  )
}
