import { DropdownMenu as Primitive } from 'radix-ui'
import type { ComponentProps, ReactNode } from 'react'

import { cn } from '../lib/cn'
import { Glyph } from '../lib/glyph'
import { floatingClasses, menuItemClasses } from './floating'

export const DropdownMenu = Primitive.Root
export const DropdownMenuTrigger = Primitive.Trigger
export const DropdownMenuGroup = Primitive.Group
export const DropdownMenuRadioGroup = Primitive.RadioGroup

export type DropdownMenuContentProps = ComponentProps<typeof Primitive.Content>

/** The list of actions that opens from a DropdownMenuTrigger. */
export function DropdownMenuContent({
  sideOffset = 6,
  align = 'start',
  className,
  ...props
}: DropdownMenuContentProps) {
  return (
    <Primitive.Portal>
      <Primitive.Content
        collisionPadding={8}
        {...props}
        align={align}
        sideOffset={sideOffset}
        className={cn(
          floatingClasses,
          'max-h-(--radix-dropdown-menu-content-available-height) min-w-44 overflow-y-auto p-1',
          'origin-(--radix-dropdown-menu-content-transform-origin)',
          className,
        )}
      />
    </Primitive.Portal>
  )
}

export interface DropdownMenuItemProps extends ComponentProps<typeof Primitive.Item> {
  /** Decorative 16px icon. */
  icon?: ReactNode
  /** Shortcut to display. The consumer binds the key. */
  shortcut?: string
  /** Marks an action that deletes or cannot be undone. */
  danger?: boolean
  /** The old name of `danger`. */
  destructive?: boolean
}

export function DropdownMenuItem({
  icon,
  shortcut,
  destructive = false,
  danger = destructive,
  className,
  children,
  ...props
}: DropdownMenuItemProps) {
  return (
    <Primitive.Item
      {...props}
      className={cn(
        menuItemClasses,
        danger && 'text-danger-text data-highlighted:text-danger-text',
        className,
      )}
    >
      {icon ? (
        <span className="inline-flex" aria-hidden="true">
          {icon}
        </span>
      ) : null}
      <span className="flex-1">{children}</span>
      {shortcut ? (
        <kbd className="ml-4 font-mono text-label font-normal text-muted">{shortcut}</kbd>
      ) : null}
    </Primitive.Item>
  )
}

function Indicator() {
  return (
    <Primitive.ItemIndicator className="absolute left-1.5 inline-flex text-fg">
      <Glyph name="check" />
    </Primitive.ItemIndicator>
  )
}

export type DropdownMenuCheckboxItemProps = ComponentProps<typeof Primitive.CheckboxItem>

export function DropdownMenuCheckboxItem({
  className,
  children,
  ...props
}: DropdownMenuCheckboxItemProps) {
  return (
    <Primitive.CheckboxItem {...props} className={cn(menuItemClasses, 'pl-7', className)}>
      <Indicator />
      {children}
    </Primitive.CheckboxItem>
  )
}

export type DropdownMenuRadioItemProps = ComponentProps<typeof Primitive.RadioItem>

export function DropdownMenuRadioItem({
  className,
  children,
  ...props
}: DropdownMenuRadioItemProps) {
  return (
    <Primitive.RadioItem {...props} className={cn(menuItemClasses, 'pl-7', className)}>
      <Indicator />
      {children}
    </Primitive.RadioItem>
  )
}

export type DropdownMenuLabelProps = ComponentProps<typeof Primitive.Label>

export function DropdownMenuLabel({ className, ...props }: DropdownMenuLabelProps) {
  return (
    <Primitive.Label
      {...props}
      className={cn('px-2 py-1 text-label font-ui text-muted', className)}
    />
  )
}

export type DropdownMenuSeparatorProps = ComponentProps<typeof Primitive.Separator>

export function DropdownMenuSeparator({ className, ...props }: DropdownMenuSeparatorProps) {
  return (
    <Primitive.Separator {...props} className={cn('-mx-1 my-1 h-px bg-border-soft', className)} />
  )
}
