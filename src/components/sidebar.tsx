import { Dialog as Primitive } from 'radix-ui'
import { type ComponentProps, type ReactNode, useEffect, useRef } from 'react'

import { cn } from '../lib/cn'
import { Glyph } from '../lib/glyph'
import { renderAnchor, type RenderLinkProps } from '../lib/render-link'
import { overlayClasses } from './floating'
import { IconButton, type IconButtonProps } from './icon-button'
import { softTone } from './soft-tone'

export interface SidebarLink {
  label: string
  href: string
  /** Decorative 16px icon. */
  icon?: ReactNode
  /** Marks the page the reader is on. */
  current?: boolean
  /** At the end of the row, such as the number of items inside. */
  count?: number | string
  /** The count in words for screen readers, such as "4 drafts to review". */
  countLabel?: string
  /** Gives the count a warm fill, for work that waits for the reader. */
  highlight?: boolean
}

export interface SidebarSection {
  /** Heading of the group. Leave out for a group without one. */
  label?: string
  links: readonly SidebarLink[]
}

/** Other props go to the sidebar of wide screens, not to the one that slides in. */
export interface SidebarProps extends Omit<ComponentProps<'aside'>, 'children'> {
  sections: readonly SidebarSection[]
  /** On top, such as a ProfileSwitcher or a logo. */
  header?: ReactNode
  /** Under the header, such as a SearchTrigger. */
  search?: ReactNode
  /** Stays at the bottom, such as a Switch, a ThemeToggle and a SyncStatus. */
  footer?: ReactNode
  /** Shows the sidebar over the page on narrow screens. Wide screens always show it. */
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Accessible name of the navigation. Default "Main". */
  label?: string
  /** Renders each link, for a router's Link. Spread the props it receives. */
  renderLink?: (props: RenderLinkProps & { onClick: () => void }) => ReactNode
}

const linkClasses = [
  'focus-ring flex min-h-8 items-center gap-2.5 rounded-sm px-2.5 text-caption font-ui text-muted no-underline',
  'transition-colors hover:bg-tint/4 hover:text-fg motion-reduce:transition-none',
  'aria-[current=page]:bg-tint/8 aria-[current=page]:text-fg',
].join(' ')

type ContentProps = Pick<
  SidebarProps,
  'sections' | 'header' | 'search' | 'footer' | 'label' | 'renderLink'
> & {
  onNavigate: () => void
  close?: ReactNode
}

function Content({
  sections,
  header,
  search,
  footer,
  label = 'Main',
  renderLink = renderAnchor,
  onNavigate,
  close,
}: ContentProps) {
  return (
    <>
      {header || close ? (
        <div className="flex items-center gap-2 px-3 pt-2">
          <div className="min-w-0 flex-1">{header}</div>
          {close}
        </div>
      ) : null}
      {search ? <div className="px-3 pt-2">{search}</div> : null}
      <nav aria-label={label} className="flex-1 overflow-y-auto px-2 py-3">
        {sections.map((section) => (
          <div key={section.links[0]?.href ?? section.label} className="mb-4 last:mb-0">
            {section.label ? (
              <h2 className="m-0 px-2.5 pb-1 text-label font-ui text-muted">{section.label}</h2>
            ) : null}
            <ul className="m-0 grid list-none gap-0.5 p-0">
              {section.links.map((link) => (
                <li key={`${link.href} ${link.label}`}>
                  {renderLink({
                    href: link.href,
                    className: linkClasses,
                    'aria-current': link.current ? 'page' : undefined,
                    onClick: onNavigate,
                    children: (
                      <>
                        {link.icon ? (
                          <span className="inline-flex shrink-0" aria-hidden="true">
                            {link.icon}
                          </span>
                        ) : null}
                        <span className="min-w-0 flex-1 truncate">{link.label}</span>
                        {link.count === undefined ? null : (
                          <span
                            className={cn(
                              'shrink-0 text-label tabular-nums',
                              link.highlight && ['rounded-xs border px-1.5', softTone.warn],
                            )}
                          >
                            <span aria-hidden={link.countLabel ? true : undefined}>
                              {link.count}
                            </span>
                            {link.countLabel ? (
                              <span className="sr-only">, {link.countLabel}</span>
                            ) : null}
                          </span>
                        )}
                      </>
                    ),
                  })}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      {footer ? <div className="border-t border-border px-3 py-3">{footer}</div> : null}
    </>
  )
}

const panelClasses = 'flex-col border-r border-border bg-panel font-body text-fg-2'

/**
 * Navigation down the left side of an app. Put it first in a flex row, before the page. Below
 * 1024px it leaves the page and slides in from the left; open it there with a SidebarToggle.
 */
export function Sidebar({
  sections,
  header,
  search,
  footer,
  label = 'Main',
  renderLink,
  open,
  onOpenChange,
  className,
  ...props
}: SidebarProps) {
  const content = { sections, header, search, footer, label, renderLink }
  const previousFocus = useRef<Element | null>(null)
  const close = () => onOpenChange(false)

  // On a wide screen the sidebar is part of the page, so nothing may stay modal.
  useEffect(() => {
    if (!open) return undefined
    const wide = matchMedia('(min-width: 64rem)')
    const handleChange = () => {
      if (wide.matches) onOpenChange(false)
    }
    handleChange()
    wide.addEventListener('change', handleChange)
    return () => wide.removeEventListener('change', handleChange)
  }, [open, onOpenChange])

  return (
    <>
      <aside
        {...props}
        className={cn('sticky top-0 hidden h-dvh w-58 shrink-0 lg:flex', panelClasses, className)}
      >
        <Content {...content} onNavigate={close} />
      </aside>
      <Primitive.Root open={open} onOpenChange={onOpenChange}>
        <Primitive.Portal>
          <Primitive.Overlay className={cn(overlayClasses, 'lg:hidden')} />
          <Primitive.Content
            aria-describedby={undefined}
            // The toggle is not a Radix trigger, so the focus is returned by hand.
            onOpenAutoFocus={() => {
              previousFocus.current = document.activeElement
            }}
            onCloseAutoFocus={(event) => {
              event.preventDefault()
              if (previousFocus.current instanceof HTMLElement) previousFocus.current.focus()
            }}
            className={cn(
              'fixed inset-y-0 left-0 z-50 flex w-70 max-w-[calc(100vw-3rem)] shadow-dialog outline-none lg:hidden',
              'motion-safe:data-[state=closed]:animate-slide-out-left motion-safe:data-[state=open]:animate-slide-in-left',
              panelClasses,
              className,
            )}
          >
            <Primitive.Title className="sr-only">{label}</Primitive.Title>
            <Content
              {...content}
              onNavigate={close}
              close={
                <Primitive.Close asChild>
                  <IconButton label="Close menu">
                    <Glyph name="close" />
                  </IconButton>
                </Primitive.Close>
              }
            />
          </Primitive.Content>
        </Primitive.Portal>
      </Primitive.Root>
    </>
  )
}

export interface SidebarToggleProps extends Omit<IconButtonProps, 'label' | 'children'> {
  /** Accessible name. Default "Open menu". */
  label?: string
}

/** Opens the Sidebar on narrow screens. It hides itself where the sidebar is always there. */
export function SidebarToggle({ label = 'Open menu', className, ...props }: SidebarToggleProps) {
  return (
    <IconButton
      aria-haspopup="dialog"
      {...props}
      label={label}
      className={cn('lg:hidden', className)}
    >
      <Glyph name="menu" />
    </IconButton>
  )
}
