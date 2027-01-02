import { Tabs as Primitive } from 'radix-ui'
import type { ComponentProps } from 'react'

import { cn } from '../lib/cn'

export type TabsProps = ComponentProps<typeof Primitive.Root>

/** Switches between views of the same content. */
export function Tabs({ className, ...props }: TabsProps) {
  return <Primitive.Root {...props} className={cn('font-body', className)} />
}

export interface TabsListProps extends ComponentProps<typeof Primitive.List> {
  /** Accessible name of the tab list. */
  label: string
}

export function TabsList({ label, className, ...props }: TabsListProps) {
  return (
    <Primitive.List
      {...props}
      aria-label={label}
      className={cn('flex flex-wrap gap-x-5 border-b border-border', className)}
    />
  )
}

export type TabsTriggerProps = ComponentProps<typeof Primitive.Trigger>

export function TabsTrigger({ className, ...props }: TabsTriggerProps) {
  return (
    <Primitive.Trigger
      {...props}
      className={cn(
        '-mb-px cursor-pointer rounded-t-xs border-b border-transparent py-2 text-caption font-ui text-muted',
        'focus-ring transition-colors not-disabled:hover:text-fg motion-reduce:transition-none',
        'data-[state=active]:border-fg data-[state=active]:text-fg',
        'disabled:cursor-not-allowed disabled:text-meta',
        className,
      )}
    />
  )
}

export type TabsContentProps = ComponentProps<typeof Primitive.Content>

export function TabsContent({ className, ...props }: TabsContentProps) {
  return (
    <Primitive.Content
      {...props}
      className={cn('focus-ring rounded-sm pt-4 text-small text-fg-2', className)}
    />
  )
}
