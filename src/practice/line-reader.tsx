import {
  type ComponentProps,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  useRef,
  useState,
} from 'react'

import { cn } from '../lib/cn'
import { Glyph } from '../lib/glyph'

export interface LineReaderProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** Shows the band over the content. */
  active: boolean
  children: ReactNode
  /** Height of the band in pixels. Default 48. */
  bandHeight?: number
  /** Accessible name of the handle. Default "Line reader". */
  label?: string
}

const clamp = (value: number) => Math.min(1, Math.max(0, value))

/**
 * A band that helps to keep the place in a text. It moves by its handle, with a pointer or the
 * arrow keys. The content under the band stays clickable. The handle hangs 12px over the right edge.
 */
export function LineReader({
  active,
  children,
  bandHeight = 48,
  label = 'Line reader',
  className,
  ...props
}: LineReaderProps) {
  const band = useRef<HTMLDivElement>(null)
  // Distance from the pointer to the top of the band while it is dragged.
  const grab = useRef<number | null>(null)
  const [share, setShare] = useState(0)
  const range = () => Math.max(1, (band.current?.parentElement?.offsetHeight ?? 0) - bandHeight)

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    event.currentTarget.setPointerCapture(event.pointerId)
    grab.current = event.clientY - share * range()
  }

  function handlePointerMove(event: PointerEvent) {
    if (grab.current !== null) setShare(clamp((event.clientY - grab.current) / range()))
  }

  function handlePointerEnd() {
    grab.current = null
  }

  function handleKeyDown(event: KeyboardEvent) {
    const step = 12 / range()
    const next = {
      ArrowDown: share + step,
      ArrowUp: share - step,
      PageDown: share + bandHeight / range(),
      PageUp: share - bandHeight / range(),
      Home: 0,
      End: 1,
    }[event.key]
    if (next === undefined) return
    event.preventDefault()
    setShare(clamp(next))
  }

  return (
    <div {...props} className={cn('relative', className)}>
      {children}
      {active ? (
        <div
          ref={band}
          className="pointer-events-none absolute inset-x-0 z-1 flex items-center justify-end border-y border-accent-text bg-accent/12"
          style={{ height: bandHeight, top: `calc((100% - ${bandHeight}px) * ${share})` }}
        >
          <div
            role="slider"
            tabIndex={0}
            aria-label={label}
            aria-orientation="vertical"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(share * 100)}
            aria-valuetext={`${Math.round(share * 100)}% down`}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
            onKeyDown={handleKeyDown}
            className="focus-ring pointer-events-auto -mr-3 flex h-8 w-6 cursor-ns-resize touch-none items-center justify-center rounded-sm bg-accent text-accent-on select-none"
          >
            <Glyph name="grip" />
          </div>
        </div>
      ) : null}
    </div>
  )
}
