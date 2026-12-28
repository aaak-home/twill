import { type KeyboardEvent, type ReactNode, useId, useRef, useState } from 'react'

import { cn } from '../lib/cn'
import { Glyph } from '../lib/glyph'
import { IconButton } from './icon-button'

export interface NavLink {
  label: string
  href: string
  /** Marks the page the reader is on. */
  current?: boolean
}

export interface NavBarProps {
  /** Logo or name. Default: the name twill in plain type. */
  brand?: ReactNode
  /** Default "/". */
  brandHref?: string
  links?: NavLink[]
  /** Right-hand slot: SearchTrigger and Buttons. */
  actions?: ReactNode
  /** Accessible name of the navigation. Default "Main". */
  label?: string
  /** Renders each link, for a router's Link. Spread the props it receives. */
  renderLink?: (props: {
    href: string
    className: string
    'aria-current': 'page' | undefined
    children: ReactNode
  }) => ReactNode
  className?: string
}

const linkClasses =
  'focus-ring rounded-[4px] text-caption font-ui text-fg-2 no-underline transition-colors hover:text-fg aria-[current=page]:text-fg motion-reduce:transition-none max-[769px]:block max-[769px]:py-3 max-[769px]:text-sm'

const noLinks: NavLink[] = []

const renderAnchor: NonNullable<NavBarProps['renderLink']> = ({ children, ...props }) => (
  <a {...props}>{children}</a>
)

/** The sticky page header. Links and actions move behind a menu button at 768px and narrower. */
export function NavBar({
  brand = 'twill',
  brandHref = '/',
  links = noLinks,
  actions,
  label = 'Main',
  renderLink = renderAnchor,
  className,
}: NavBarProps) {
  const [open, setOpen] = useState(false)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const menuId = useId()

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape' && open) {
      setOpen(false)
      toggleRef.current?.focus()
    }
  }

  return (
    // Only listens for Escape bubbling up from the menu's own controls.
    // oxlint-disable-next-line jsx-a11y/no-static-element-interactions
    <header
      className={cn('sticky top-0 z-10 border-b border-border-soft bg-panel font-body', className)}
      onKeyDown={handleKeyDown}
    >
      <div className="mx-auto flex min-h-14 max-w-page items-center gap-6 px-6 max-[769px]:flex-wrap max-[769px]:gap-0 max-[769px]:px-4 max-[769px]:py-3">
        <a
          href={brandHref}
          className="focus-ring rounded-[4px] text-base font-strong text-fg no-underline"
        >
          {brand}
        </a>
        <IconButton
          ref={toggleRef}
          label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls={menuId}
          onClick={() => setOpen(!open)}
          className="ml-auto min-[769px]:hidden"
        >
          <Glyph name={open ? 'close' : 'menu'} />
        </IconButton>
        <div
          id={menuId}
          className={cn(
            'flex flex-1 items-center justify-between gap-6 max-[769px]:basis-full',
            open ? 'max-[769px]:block max-[769px]:pt-3' : 'max-[769px]:hidden',
          )}
        >
          <nav aria-label={label}>
            <ul className="m-0 flex list-none gap-5 p-0 max-[769px]:block">
              {links.map((link) => (
                <li key={`${link.href} ${link.label}`}>
                  {renderLink({
                    href: link.href,
                    className: linkClasses,
                    'aria-current': link.current ? 'page' : undefined,
                    children: link.label,
                  })}
                </li>
              ))}
            </ul>
          </nav>
          {actions ? (
            <div className="flex items-center gap-2 max-[769px]:flex-wrap max-[769px]:py-3">
              {actions}
            </div>
          ) : null}
        </div>
      </div>
    </header>
  )
}
