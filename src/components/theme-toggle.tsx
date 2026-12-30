import { Glyph } from '../lib/glyph'
import { IconButton, type IconButtonProps } from './icon-button'

export interface ThemeToggleProps extends Omit<IconButtonProps, 'label' | 'children' | 'onClick'> {
  /** The theme in use. With `data-theme="system"`, pass what it resolves to. */
  theme: 'dark' | 'light'
  /** Set `data-theme` on the html element here, and save the choice. */
  onThemeChange: (theme: 'dark' | 'light') => void
}

/** Switches between the dark and the light theme. It does not change the page by itself. */
export function ThemeToggle({ theme, onThemeChange, ...props }: ThemeToggleProps) {
  const next = theme === 'dark' ? 'light' : 'dark'
  return (
    <IconButton {...props} label={`Use ${next} theme`} onClick={() => onThemeChange(next)}>
      <Glyph name={next === 'light' ? 'sun' : 'moon'} />
    </IconButton>
  )
}
