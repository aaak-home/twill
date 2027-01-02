import type { ComponentProps, ReactNode } from 'react'

export interface RenderLinkProps extends Omit<ComponentProps<'a'>, 'href' | 'className' | 'ref'> {
  href: string
  className: string
}

/** Renders a link, for a router's Link. Spread the props it receives. */
export type RenderLink = (props: RenderLinkProps) => ReactNode

export const renderAnchor: RenderLink = ({ children, ...props }) => <a {...props}>{children}</a>
