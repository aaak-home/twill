import { Glyph, type GlyphName, type GlyphProps } from '../lib/glyph'

export type IconName = GlyphName

export interface IconProps extends Omit<GlyphProps, 'name'> {
  name: IconName
  /** Default size 16px. */
  className?: string
}

/** The icons that the components use. Decorative: put the meaning in text or an accessible name. */
export function Icon(props: IconProps) {
  return <Glyph {...props} />
}
