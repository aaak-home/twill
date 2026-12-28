import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'

const colors = [
  ['bg', 'bg-bg'],
  ['surface', 'bg-surface'],
  ['card', 'bg-card'],
  ['panel', 'bg-panel'],
  ['tint/5', 'bg-tint/5'],
  ['border', 'bg-border'],
  ['accent', 'bg-accent'],
  ['accent-hover', 'bg-accent-hover'],
  ['success', 'bg-success'],
  ['warn', 'bg-warn'],
  ['danger', 'bg-danger'],
] as const

function Theme() {
  return (
    <div className="grid max-w-2xl gap-6 font-body">
      <ul className="m-0 grid list-none grid-cols-4 gap-4 p-0 text-caption">
        {colors.map(([name, className]) => (
          <li key={name}>
            <div className={`mb-1 h-10 rounded-sm border border-border ${className}`} />
            {name}
          </li>
        ))}
      </ul>
      <div className="grid gap-1 rounded-md border border-border bg-card p-4 text-small">
        <span className="text-fg">fg: primary text</span>
        <span className="text-fg-2">fg-2: secondary text</span>
        <span className="text-muted">muted: captions</span>
        <span className="text-accent-text">accent-text: links</span>
        <span className="text-success-text">success-text</span>
        <span className="text-warn-text">warn-text</span>
        <span className="text-danger-text">danger-text</span>
      </div>
      <div className="grid grid-cols-2 gap-2 text-caption">
        <span className="rounded-sm bg-accent p-2 text-accent-on">accent</span>
        <span className="rounded-sm bg-accent-hover p-2 text-accent-hover-on">accent-hover</span>
        <span className="rounded-sm bg-accent-active p-2 text-accent-on">accent-active</span>
        <span className="rounded-sm bg-success p-2 text-success-on">success</span>
        <span className="rounded-sm bg-warn p-2 text-warn-on">warn</span>
        <span className="rounded-sm bg-danger p-2 text-danger-on">danger</span>
      </div>
    </div>
  )
}

/** Switch the theme in the toolbar. */
const meta = { title: 'Foundations/Colours', component: Theme } satisfies Meta<typeof Theme>
export default meta

const pageColor = { dark: 'rgb(8, 9, 10)', light: 'rgb(247, 248, 248)' }

export const Default: StoryObj<typeof meta> = {
  play: async ({ globals }) => {
    // Guards the test setup: each run must really use its own theme.
    const expected: unknown = import.meta.env.VITE_TWILL_THEME
    if (expected) await expect(globals.theme).toBe(expected)
    const prefersLight = matchMedia('(prefers-color-scheme: light)').matches
    const theme =
      globals.theme === 'light' || (globals.theme === 'system' && prefersLight) ? 'light' : 'dark'
    const style = getComputedStyle(document.body)
    await expect(style.backgroundColor).toBe(pageColor[theme])
    await expect(style.colorScheme).toBe(theme)
  },
}
