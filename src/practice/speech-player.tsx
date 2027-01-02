import type { ComponentProps } from 'react'

import { IconButton } from '../components/icon-button'
import { SegmentedControl } from '../components/segmented-control'
import { cn } from '../lib/cn'
import { Glyph } from '../lib/glyph'

export interface SpeechPlayerProps extends Omit<
  ComponentProps<'div'>,
  'children' | 'onRateChange'
> {
  /** Visible name. Default "Read aloud". */
  label?: string
  playing: boolean
  /** Start or stop the sound here. Also set `playing` to false when it ends. */
  onPlayingChange: (playing: boolean) => void
  /** Speed, 1 is normal. */
  rate?: number
  /** Shows the speeds. */
  onRateChange?: (rate: number) => void
  /** Default 0.85, 1 and 1.15. */
  rates?: readonly number[]
  /** Use "large" for young children and touch screens. Default "standard". */
  size?: 'standard' | 'large'
}

const defaultRates = [0.85, 1, 1.15] as const
const bars = ['', '[animation-delay:140ms]', '[animation-delay:280ms]', '[animation-delay:420ms]']

/** Controls for hearing a question. It only draws: your app makes the sound. */
export function SpeechPlayer({
  label = 'Read aloud',
  playing,
  onPlayingChange,
  rate = 1,
  onRateChange,
  rates = defaultRates,
  size = 'standard',
  className,
  ...props
}: SpeechPlayerProps) {
  return (
    <div
      {...props}
      role="group"
      aria-label={label}
      className={cn(
        'flex flex-wrap items-center gap-3 rounded-md border border-border-soft bg-tint/3 px-3 py-2 font-body',
        className,
      )}
    >
      <IconButton
        label={playing ? 'Pause' : 'Play'}
        size={size}
        onClick={() => onPlayingChange(!playing)}
        className="border-transparent bg-accent text-accent-on not-disabled:hover:bg-accent-hover not-disabled:hover:text-accent-hover-on"
      >
        <Glyph name={playing ? 'pause' : 'speaker'} />
      </IconButton>
      <span className={cn('font-ui text-fg', size === 'large' ? 'text-base' : 'text-caption')}>
        {label}
      </span>
      <span aria-hidden="true" className="flex h-4 items-center gap-1">
        {bars.map((delay) => (
          <span
            key={delay}
            className={cn(
              'h-full w-0.5 rounded-pill',
              playing
                ? ['animate-wave bg-accent-text motion-reduce:animate-none', delay]
                : 'scale-y-30 bg-muted',
            )}
          />
        ))}
      </span>
      {onRateChange ? (
        <SegmentedControl
          label="Speed"
          options={rates.map((item) => ({ value: String(item), label: `${item}×` }))}
          value={String(rate)}
          onValueChange={(next) => onRateChange(Number(next))}
          className="ml-auto"
        />
      ) : null}
    </div>
  )
}
