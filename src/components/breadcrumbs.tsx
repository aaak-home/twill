import type { ComponentProps } from 'react'

import { cn } from '../lib/cn'
import { type RenderLink, renderAnchor } from '../lib/render-link'

export interface Crumb {
  label: string
  /** Leave out for a level without a page of its own. */
  href?: string
}

export interface BreadcrumbsProps extends Omit<ComponentProps<'nav'>, 'children'> {
  /** From the top level to the current page, which comes last. */
  items: readonly Crumb[]
  /** Accessible name of the navigation. Default "Breadcrumb". */
  label?: string
  /** Renders each link, for a router's Link. Spread the props it receives. */
  renderLink?: RenderLink
}

/** Where the current page is. Only the last two levels show on narrow screens. */
export function Breadcrumbs({
  items,
  label = 'Breadcrumb',
  renderLink = renderAnchor,
  className,
  ...props
}: BreadcrumbsProps) {
  return (
    <nav {...props} aria-label={label} className={cn('min-w-0 font-body text-caption', className)}>
      <ol className="m-0 flex list-none items-center gap-1.5 p-0">
        {items.map((item, position) => {
          const last = position === items.length - 1
          return (
            <li
              key={`${item.href ?? ''} ${item.label}`}
              className={cn(
                'group flex min-w-0 items-center gap-1.5 text-muted',
                // The parents shorten first, so that the current page stays readable.
                last ? 'font-ui' : 'min-w-6',
                last && items.length > 1 && 'max-w-3/4 shrink-0',
                position < items.length - 2 && 'max-sm:hidden',
              )}
            >
              {last ? (
                <span aria-current="page" className="truncate text-fg">
                  {item.label}
                </span>
              ) : item.href === undefined ? (
                <span className="truncate">{item.label}</span>
              ) : (
                renderLink({
                  href: item.href,
                  className:
                    'focus-ring truncate rounded-xs text-muted no-underline transition-colors hover:text-fg motion-reduce:transition-none',
                  children: item.label,
                })
              )}
              {last ? null : (
                <span aria-hidden="true" className="text-meta">
                  /
                </span>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
