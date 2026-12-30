import type { ReactNode } from 'react'

import { cn } from '../lib/cn'

export interface Crumb {
  label: string
  /** Leave out for a level without a page of its own. */
  href?: string
}

export interface BreadcrumbsProps {
  /** From the top level to the current page, which comes last. */
  items: readonly Crumb[]
  /** Accessible name of the navigation. Default "Breadcrumb". */
  label?: string
  /** Renders each link, for a router's Link. Spread the props it receives. */
  renderLink?: (props: { href: string; className: string; children: ReactNode }) => ReactNode
  className?: string
}

const renderAnchor: NonNullable<BreadcrumbsProps['renderLink']> = ({ children, ...props }) => (
  <a {...props}>{children}</a>
)

/** Where the current page is. Only the last two levels show on narrow screens. */
export function Breadcrumbs({
  items,
  label = 'Breadcrumb',
  renderLink = renderAnchor,
  className,
}: BreadcrumbsProps) {
  return (
    <nav aria-label={label} className={cn('min-w-0 font-body text-caption', className)}>
      <ol className="m-0 flex list-none items-center gap-1.5 p-0">
        {items.map((item, position) => {
          const last = position === items.length - 1
          return (
            <li
              key={`${item.href ?? ''} ${item.label}`}
              className={cn(
                'group flex min-w-0 items-center gap-1.5 text-muted',
                last ? 'font-ui' : 'shrink-0',
                position < items.length - 2 && 'max-sm:hidden',
              )}
            >
              {last ? (
                <span aria-current="page" className="truncate text-fg">
                  {item.label}
                </span>
              ) : item.href === undefined ? (
                item.label
              ) : (
                renderLink({
                  href: item.href,
                  className:
                    'focus-ring rounded-[4px] text-muted no-underline transition-colors hover:text-fg motion-reduce:transition-none',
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
