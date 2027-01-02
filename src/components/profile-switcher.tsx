import type { ComponentProps } from 'react'

import { cn } from '../lib/cn'
import { Glyph } from '../lib/glyph'
import { Avatar } from './avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from './dropdown-menu'

export interface Profile {
  id: string
  name: string
  /** Such as "Grade 3". */
  detail?: string
}

/** Other props go to the button that opens the list. */
export interface ProfileSwitcherProps extends Omit<
  ComponentProps<typeof DropdownMenuTrigger>,
  'children' | 'asChild'
> {
  /** Heading of the list, such as "Family profiles". */
  label: string
  profiles: readonly Profile[]
  /** Id of the profile in use. */
  value: string
  onValueChange: (id: string) => void
}

/** Shows whose data is on screen, and switches to another person or workspace. */
export function ProfileSwitcher({
  label,
  profiles,
  value,
  onValueChange,
  className,
  ...props
}: ProfileSwitcherProps) {
  const current = profiles.find((profile) => profile.id === value)
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        {...props}
        className={cn(
          'focus-ring flex min-h-9 w-full cursor-pointer items-center gap-2 rounded-sm border-0 bg-transparent px-2 text-left',
          'font-body text-caption font-ui text-fg transition-colors hover:bg-tint/5 motion-reduce:transition-none',
          className,
        )}
      >
        {current ? <Avatar name={current.name} /> : null}
        <span className="min-w-0 flex-1 truncate">
          {current?.name ?? label}
          {current?.detail ? <span className="text-muted"> · {current.detail}</span> : null}
        </span>
        <Glyph name="chevronDown" className="shrink-0 text-muted" />
      </DropdownMenuTrigger>
      <DropdownMenuContent className="min-w-(--radix-dropdown-menu-trigger-width)">
        <DropdownMenuLabel>{label}</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={value} onValueChange={onValueChange}>
          {profiles.map((profile) => (
            <DropdownMenuRadioItem key={profile.id} value={profile.id}>
              {profile.name}
              {profile.detail ? <span className="text-muted">{profile.detail}</span> : null}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
