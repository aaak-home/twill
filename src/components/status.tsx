import type { ComponentProps, ReactNode } from 'react'

import { cn } from '../lib/cn'

export type Tone = 'neutral' | 'info' | 'success' | 'warn' | 'danger'

export interface StatusMarkProps extends Omit<ComponentProps<'svg'>, 'children'> {
  tone: Tone
  /** Pulses gently, to show that work is going on now. */
  live?: boolean
}

const markColor: Record<Tone, string> = {
  neutral: 'text-muted',
  info: 'text-accent-text',
  success: 'text-success-text',
  warn: 'text-warn-text',
  danger: 'text-danger-text',
}

/** Each tone has its own shape, so status never depends on colour alone. */
const markShape: Record<Tone, ReactNode> = {
  neutral: <circle cx="5" cy="5" r="3.25" fill="none" stroke="currentColor" strokeWidth="1.5" />,
  info: <circle cx="5" cy="5" r="4" fill="currentColor" />,
  success: (
    <path
      d="M1.5 5.5 4 8l4.5-6"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),
  warn: <path d="M5 .5 9.5 5 5 9.5.5 5Z" fill="currentColor" />,
  danger: (
    <path
      d="m2 2 6 6M8 2 2 8"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
    />
  ),
}

/** The bare mark, without text. Decorative: put the status in words beside it. */
export function StatusMark({ tone, live = false, className, ...props }: StatusMarkProps) {
  return (
    <svg
      {...props}
      viewBox="0 0 10 10"
      aria-hidden="true"
      className={cn(
        'size-2.5 shrink-0',
        markColor[tone],
        live && 'animate-live motion-reduce:animate-none',
        className,
      )}
    >
      {markShape[tone]}
    </svg>
  )
}

export interface StatusProps extends ComponentProps<'span'> {
  /** Default "neutral". "info" is for work in progress. */
  tone?: Tone
  /** Pulses gently, to show that work is going on now. */
  live?: boolean
  /** Draws a pill around the status. */
  pill?: boolean
}

/** A state in words, with a mark whose shape and colour show its kind. */
export function Status({
  tone = 'neutral',
  live = false,
  pill = false,
  className,
  children,
  ...props
}: StatusProps) {
  return (
    <span
      {...props}
      className={cn(
        'inline-flex items-center gap-1.5 font-body text-label font-ui whitespace-nowrap text-fg-2',
        pill && 'min-h-[22px] rounded-pill border border-pill-border px-2',
        className,
      )}
    >
      <StatusMark tone={tone} live={live} />
      {children}
    </span>
  )
}
