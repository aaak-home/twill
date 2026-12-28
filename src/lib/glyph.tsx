const paths = {
  search: 'M7 12A5 5 0 1 0 7 2a5 5 0 0 0 0 10ZM10.6 10.6 14 14',
  menu: 'M2.5 5h11M2.5 11h11',
  close: 'M4 4l8 8M12 4l-8 8',
  check: 'M4 8.5l2.7 2.7L12 5.5',
  chevronDown: 'M4.5 6.5 8 10l3.5-3.5',
  minus: 'M4 8h8',
  up: 'M8 12.5v-9M4.5 7 8 3.5 11.5 7',
  down: 'M8 3.5v9M4.5 9 8 12.5 11.5 9',
} as const

export function Glyph({ name, className }: { name: keyof typeof paths; className?: string }) {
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
      className={className}
    >
      <path d={paths[name]} />
    </svg>
  )
}
