import type { ComponentProps } from 'react'

const paths = {
  search: 'M7 12A5 5 0 1 0 7 2a5 5 0 0 0 0 10ZM10.6 10.6 14 14',
  menu: 'M2.5 5h11M2.5 11h11',
  close: 'M4 4l8 8M12 4l-8 8',
  check: 'M4 8.5l2.7 2.7L12 5.5',
  chevronDown: 'M4.5 6.5 8 10l3.5-3.5',
  minus: 'M4 8h8',
  up: 'M8 12.5v-9M4.5 7 8 3.5 11.5 7',
  down: 'M8 3.5v9M4.5 9 8 12.5 11.5 9',
  right: 'M3 8h10M9.5 4.5 13 8l-3.5 3.5',
  grip: 'M4 6h8M4 10h8',
  flag: 'M4 14V2.5M4 3h7.5L10 5.75l1.5 2.75H4',
  strike:
    'M2.5 8h11M11 4.7C10.6 3.4 9.5 2.8 8 2.8c-1.8 0-3 .9-3 2.4M5 11c.4 1.4 1.6 2.2 3.1 2.2 1.8 0 3-.9 3-2.5',
  undo: 'M5.5 3 2.5 6l3 3M2.5 6h7a3.75 3.75 0 0 1 0 7.5H6',
  speaker: 'M2.5 6v4H5l3.5 3V3L5 6ZM11 6a3 3 0 0 1 0 4M12.8 4a5.8 5.8 0 0 1 0 8',
  play: 'M5 3v10l8-5Z',
  pause: 'M5.5 3.5v9M10.5 3.5v9',
  sun: 'M8 10.75a2.75 2.75 0 1 0 0-5.5 2.75 2.75 0 0 0 0 5.5ZM8 1.5v1M8 13.5v1M1.5 8h1M13.5 8h1M3.4 3.4l.7.7M11.9 11.9l.7.7M12.6 3.4l-.7.7M4.1 11.9l-.7.7',
  moon: 'M13.5 9.5a6 6 0 0 1-7-7 6 6 0 1 0 7 7Z',
  sparkle: 'M8 2l1.5 4.5L14 8 9.5 9.5 8 14 6.5 9.5 2 8l4.5-1.5Z',
} as const

export type GlyphName = keyof typeof paths

export interface GlyphProps extends Omit<ComponentProps<'svg'>, 'name' | 'children'> {
  name: GlyphName
}

export function Glyph({ name, ...props }: GlyphProps) {
  return (
    <svg
      width={16}
      height={16}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path d={paths[name]} />
    </svg>
  )
}
