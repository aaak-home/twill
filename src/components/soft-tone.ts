export type SoftTone = 'neutral' | 'info' | 'success' | 'warn' | 'danger' | 'ai'

/**
 * A translucent fill with an edge and text of the same colour. The text is mixed with the theme's
 * foreground, because the plain text colours are below 4.5:1 on their own tint.
 */
export const softTone: Record<SoftTone, string> = {
  neutral: 'border-border bg-tint/5 text-fg-2',
  info: 'border-accent/30 bg-accent/12 text-[color-mix(in_oklab,var(--color-accent-text)_70%,var(--color-fg))]',
  success:
    'border-success/30 bg-success/12 text-[color-mix(in_oklab,var(--color-success-text)_70%,var(--color-fg))]',
  warn: 'border-warn/30 bg-warn/12 text-[color-mix(in_oklab,var(--color-warn-text)_70%,var(--color-fg))]',
  danger:
    'border-danger/30 bg-danger/12 text-[color-mix(in_oklab,var(--color-danger-text)_70%,var(--color-fg))]',
  ai: 'border-ai/30 bg-ai/12 text-[color-mix(in_oklab,var(--color-ai-text)_70%,var(--color-fg))]',
}
