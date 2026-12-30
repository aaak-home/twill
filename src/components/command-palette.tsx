import { Dialog as Primitive } from 'radix-ui'
import { type KeyboardEvent, type ReactNode, useEffect, useId, useRef, useState } from 'react'

import { cn } from '../lib/cn'
import { Glyph } from '../lib/glyph'
import { Kbd } from './kbd'

export interface Command {
  id: string
  label: string
  /** Decorative 16px icon. */
  icon?: ReactNode
  /** Keys to display, one keycap each, such as `['G', 'O']`. The consumer binds them. */
  shortcut?: readonly string[]
  /** Other words that should find it. */
  keywords?: string
  onSelect: () => void
}

export interface CommandPaletteProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  commands: readonly Command[]
  /** Accessible name. Default "Command palette". */
  label?: string
  /** Default "Type a command or search…". */
  placeholder?: string
  /** Default "No matching commands". */
  emptyLabel?: string
}

const words = (text: string) => text.toLowerCase().split(/\s+/).filter(Boolean)

function Commands({
  commands,
  label = 'Command palette',
  placeholder = 'Type a command or search…',
  emptyLabel = 'No matching commands',
  onOpenChange,
}: Omit<CommandPaletteProps, 'open'>) {
  const [query, setQuery] = useState('')
  const [position, setPosition] = useState(0)
  const listId = useId()

  const matches = commands.filter((command) => {
    const text = `${command.label} ${command.keywords ?? ''}`.toLowerCase()
    return words(query).every((word) => text.includes(word))
  })
  // The commands can change while the palette is open.
  const active = Math.min(position, matches.length - 1)
  const optionId = (at: number) => `${listId}-${at}`
  const activeId = active >= 0 ? optionId(active) : undefined

  useEffect(() => {
    if (activeId) document.getElementById(activeId)?.scrollIntoView({ block: 'nearest' })
  }, [activeId])

  function run(command: Command) {
    onOpenChange(false)
    command.onSelect()
  }

  function handleKeyDown(event: KeyboardEvent) {
    // Enter also confirms a word in Japanese, Chinese and Korean input.
    if (event.nativeEvent.isComposing || matches.length === 0) return
    if (event.key === 'ArrowDown') setPosition((active + 1) % matches.length)
    else if (event.key === 'ArrowUp') setPosition((active - 1 + matches.length) % matches.length)
    else if (event.key === 'Enter' && matches[active]) run(matches[active])
    else return
    event.preventDefault()
  }

  return (
    <>
      <div className="flex items-center gap-2.5 border-b border-border px-4 text-muted">
        <Glyph name="search" className="shrink-0" />
        <input
          type="text"
          role="combobox"
          aria-label={label}
          aria-autocomplete="list"
          aria-expanded={matches.length > 0}
          aria-controls={listId}
          aria-activedescendant={activeId}
          autoComplete="off"
          spellCheck={false}
          placeholder={placeholder}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setPosition(0)
          }}
          onKeyDown={handleKeyDown}
          // The only control of the dialog, and always focused, so it needs no ring.
          className="min-h-12 min-w-0 flex-1 border-0 bg-transparent p-0 text-base text-fg outline-none placeholder:text-muted placeholder:opacity-100"
        />
        <Primitive.Close
          aria-label="Esc, close"
          className="focus-ring cursor-pointer rounded-[4px] border-0 bg-transparent p-0"
        >
          <Kbd>Esc</Kbd>
        </Primitive.Close>
      </div>
      <div
        id={listId}
        role="listbox"
        aria-label={label}
        hidden={matches.length === 0}
        className="max-h-72 overflow-y-auto p-1.5"
      >
        {matches.map((command, at) => (
          // The input keeps the focus and handles the keys.
          // oxlint-disable-next-line jsx-a11y/click-events-have-key-events
          <div
            key={command.id}
            id={optionId(at)}
            role="option"
            tabIndex={-1}
            aria-selected={at === active}
            onMouseMove={() => {
              if (at !== active) setPosition(at)
            }}
            onClick={() => run(command)}
            className="flex min-h-9 cursor-pointer items-center gap-2.5 rounded-sm px-2.5 text-caption font-ui text-fg-2 select-none aria-selected:bg-tint/8 aria-selected:text-fg"
          >
            {command.icon ? (
              <span className="inline-flex text-muted" aria-hidden="true">
                {command.icon}
              </span>
            ) : null}
            <span className="min-w-0 flex-1 truncate">{command.label}</span>
            {command.shortcut ? (
              <span className="flex gap-1">
                {command.shortcut.map((key) => (
                  <Kbd key={key}>{key}</Kbd>
                ))}
              </span>
            ) : null}
          </div>
        ))}
      </div>
      <p
        role="status"
        className={cn(
          'm-0 text-center text-caption text-muted',
          matches.length === 0 && 'px-3 py-8',
        )}
      >
        {matches.length === 0 ? emptyLabel : null}
      </p>
      <div
        aria-hidden="true"
        className="flex justify-between border-t border-border px-4 py-2 text-label text-muted"
      >
        <span className="flex items-center gap-1.5">
          <Kbd>↑</Kbd>
          <Kbd>↓</Kbd> Navigate
        </span>
        <span className="flex items-center gap-1.5">
          <Kbd>↵</Kbd> Run
        </span>
      </div>
    </>
  )
}

/**
 * Finds and runs a command from the keyboard. Open it from a SearchTrigger and from a shortcut
 * that you bind, usually Ctrl K and ⌘K.
 */
export function CommandPalette({ open, onOpenChange, ...props }: CommandPaletteProps) {
  const previousFocus = useRef<Element | null>(null)
  return (
    <Primitive.Root open={open} onOpenChange={onOpenChange}>
      <Primitive.Portal>
        <Primitive.Overlay className="fixed inset-0 z-50 bg-overlay data-[state=closed]:animate-fade-out data-[state=open]:animate-fade-in motion-reduce:animate-none!" />
        <Primitive.Content
          aria-describedby={undefined}
          // A shortcut has no trigger element for Radix to return the focus to.
          onOpenAutoFocus={() => {
            previousFocus.current = document.activeElement
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault()
            if (previousFocus.current instanceof HTMLElement) previousFocus.current.focus()
          }}
          className={cn(
            'fixed top-[14vh] left-1/2 z-50 w-[calc(100vw-2rem)] max-w-lg -translate-x-1/2 overflow-hidden',
            'rounded-lg border border-border bg-surface font-body shadow-dialog outline-none',
            'data-[state=closed]:animate-exit data-[state=open]:animate-enter motion-reduce:animate-none!',
          )}
        >
          <Primitive.Title className="sr-only">{props.label ?? 'Command palette'}</Primitive.Title>
          <Commands {...props} onOpenChange={onOpenChange} />
        </Primitive.Content>
      </Primitive.Portal>
    </Primitive.Root>
  )
}
