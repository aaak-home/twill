import { RadioGroup as Primitive } from 'radix-ui'
import { type ReactNode, useEffect } from 'react'

import { Badge } from '../components/badge'
import { Kbd } from '../components/kbd'
import { cn } from '../lib/cn'
import { Glyph } from '../lib/glyph'

export interface Choice {
  id: string
  /** Text, or a figure that has its own accessible name, such as a PaperFigure. */
  content: ReactNode
}

export interface ChoiceListProps {
  /** Accessible name of the group, such as the question. */
  label: string
  choices: readonly Choice[]
  /** Id of the chosen answer. */
  value: string | null
  /** Receives null when the chosen answer is eliminated. */
  onValueChange?: (id: string | null) => void
  /** Ids of the answers that are crossed out. They cannot be chosen until restored. */
  eliminated?: readonly string[]
  /** Shows a button beside each answer that crosses it out. */
  onEliminatedChange?: (ids: string[]) => void
  /** Shows a button beside each answer that reads it aloud. */
  onSpeak?: (id: string) => void
  /** Lets the keys 1 to 9 choose an answer from anywhere on the page. Use it on one list only. */
  numberKeys?: boolean
  /** Id of the right answer. Marks it, marks a wrong choice, and locks the list. */
  correct?: string
  disabled?: boolean
  /** Default 1. Two suits figures. Narrow screens always get one. */
  columns?: 1 | 2
  className?: string
}

const none: readonly string[] = []

/** Typing must not choose an answer, and neither must keys pressed in a dialog. */
const takesKeys = (target: EventTarget | null) =>
  target instanceof Element &&
  target.closest('input, textarea, select, [contenteditable], [role="dialog"]') !== null

const sideButton = [
  'focus-ring inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-sm border border-transparent',
  'bg-transparent text-muted transition-colors hover:bg-tint/5 hover:text-fg motion-reduce:transition-none',
].join(' ')

/** The answers to a multiple-choice question. */
export function ChoiceList({
  label,
  choices,
  value,
  onValueChange,
  eliminated = none,
  onEliminatedChange,
  onSpeak,
  numberKeys = false,
  correct,
  disabled = false,
  columns = 1,
  className,
}: ChoiceListProps) {
  const locked = disabled || correct !== undefined

  useEffect(() => {
    if (!numberKeys || locked) return undefined
    function handleKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return
      if (!/^[1-9]$/.test(event.key) || takesKeys(event.target)) return
      const choice = choices[Number(event.key) - 1]
      if (choice && !eliminated.includes(choice.id)) onValueChange?.(choice.id)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [numberKeys, locked, choices, eliminated, onValueChange])

  function toggleEliminated(id: string) {
    if (eliminated.includes(id)) {
      onEliminatedChange?.(eliminated.filter((item) => item !== id))
      return
    }
    onEliminatedChange?.([...eliminated, id])
    if (id === value) onValueChange?.(null)
  }

  return (
    <Primitive.Root
      aria-label={label}
      value={value}
      onValueChange={onValueChange}
      disabled={locked}
      className={cn('grid gap-2 font-body', columns === 2 && 'sm:grid-cols-2', className)}
    >
      {choices.map((choice, position) => {
        const number = position + 1
        const chosen = choice.id === value
        const isEliminated = eliminated.includes(choice.id)
        const isCorrect = choice.id === correct
        const isWrong = correct !== undefined && chosen && !isCorrect
        return (
          <div key={choice.id} className="flex items-center gap-1">
            <Primitive.Item
              value={choice.id}
              disabled={isEliminated}
              aria-keyshortcuts={numberKeys && !locked ? String(number) : undefined}
              className={cn(
                'focus-ring flex min-h-11 min-w-0 flex-1 items-center gap-3 rounded-md border border-border bg-card px-3 py-2 text-left',
                'font-body text-sm text-fg transition-colors motion-reduce:transition-none',
                locked
                  ? 'cursor-default'
                  : 'not-disabled:cursor-pointer not-disabled:hover:bg-tint/5',
                chosen && 'border-accent-text bg-accent/12 not-disabled:hover:bg-accent/12',
                isCorrect && 'border-success-text bg-success/12',
                isWrong && 'border-danger-text bg-danger/12',
                isEliminated && 'cursor-not-allowed text-muted opacity-60',
                disabled && 'cursor-not-allowed opacity-60',
              )}
            >
              <Kbd aria-hidden="true">{number}</Kbd>
              <span className={cn('min-w-0 flex-1', isEliminated && 'line-through')}>
                {choice.content}
              </span>
              {isEliminated ? <span className="sr-only">, eliminated</span> : null}
              {isCorrect ? (
                <Badge variant="soft" tone="success" icon={<Glyph name="check" />}>
                  Correct
                </Badge>
              ) : null}
              {isWrong ? (
                <Badge variant="soft" tone="danger" icon={<Glyph name="close" />}>
                  Chosen
                </Badge>
              ) : null}
            </Primitive.Item>
            {onSpeak ? (
              <button
                type="button"
                aria-label={`Read choice ${number} aloud`}
                onClick={() => onSpeak(choice.id)}
                className={sideButton}
              >
                <Glyph name="speaker" />
              </button>
            ) : null}
            {onEliminatedChange && !locked ? (
              <button
                type="button"
                aria-label={`${isEliminated ? 'Restore' : 'Eliminate'} choice ${number}`}
                onClick={() => toggleEliminated(choice.id)}
                className={sideButton}
              >
                <Glyph name={isEliminated ? 'undo' : 'strike'} />
              </button>
            ) : null}
          </div>
        )
      })}
    </Primitive.Root>
  )
}
