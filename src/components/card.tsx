import { cva, type VariantProps } from 'class-variance-authority'
import type { ComponentProps, ReactNode } from 'react'

import { cn } from '../lib/cn'
import { type RenderLink, type RenderLinkProps, renderAnchor } from '../lib/render-link'

const cardVariants = cva(
  'block border border-border bg-card font-body text-muted no-underline shadow-edge',
  {
    variants: {
      size: {
        standard: 'rounded-md p-6',
        featured: 'rounded-lg p-6',
        panel: 'rounded-panel p-8',
      },
      subtle: { true: 'border-border-soft', false: '' },
      interactive: {
        true: 'focus-ring transition-colors hover:bg-tint/5 motion-reduce:transition-none',
        false: '',
      },
    },
    defaultVariants: { size: 'standard', subtle: false, interactive: false },
  },
)

export interface CardProps extends Omit<ComponentProps<'div'>, 'title' | 'ref'> {
  /** Corner radius: standard 8px, featured 12px, panel 22px. Default "standard". */
  size?: NonNullable<VariantProps<typeof cardVariants>['size']>
  title?: ReactNode
  /** Heading level for the title. Default 3. */
  headingLevel?: 2 | 3 | 4 | 5 | 6
  /** Uses the fainter border-soft edge. */
  subtle?: boolean
  /** Makes the whole card a link. Do not put other links or buttons inside it. */
  href?: string
  /** Renders the link, for a router's Link. Spread the props it receives. Needs `href`. */
  renderLink?: RenderLink
}

/** Groups related content on a translucent surface. */
export function Card({
  size,
  title,
  headingLevel = 3,
  subtle,
  href,
  renderLink = renderAnchor,
  className,
  children,
  ...props
}: CardProps) {
  const Heading = `h${headingLevel}` as const
  const classes = cn(cardVariants({ size, subtle, interactive: href !== undefined }), className)
  const content = (
    <>
      {title ? (
        <Heading className="mb-2 text-title font-strong text-fg last:mb-0">{title}</Heading>
      ) : null}
      {children ? <div className="text-small font-normal">{children}</div> : null}
    </>
  )

  if (href !== undefined) {
    return renderLink({
      ...(props as Omit<RenderLinkProps, 'href' | 'className'>),
      href,
      className: classes,
      children: content,
    })
  }
  return (
    <div {...props} className={classes}>
      {content}
    </div>
  )
}
