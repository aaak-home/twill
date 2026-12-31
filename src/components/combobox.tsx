import { Popover as Primitive } from 'radix-ui'
import { type KeyboardEvent, useEffect, useId, useState } from 'react'

import { cn } from '../lib/cn'
import { Glyph } from '../lib/glyph'
import { useFormReset } from '../lib/use-form-reset'
import { controlClasses, FieldFrame, type FieldProps, useField } from './field'
import { floatingClasses, optionGroupClasses } from './floating'
import { groupOptions, type SelectOption } from './select'

export interface ComboboxOption<Value extends string = string> extends SelectOption<Value> {
  /** Other words that should find it. */
  keywords?: string
}

export interface ComboboxProps<Value extends string = string> extends FieldProps {
  options: readonly ComboboxOption<Value>[]
  value?: Value
  defaultValue?: Value
  onValueChange?: (value: Value) => void
  /** Shown while nothing is chosen. */
  placeholder?: string
  /** Shown in the empty search field, and its accessible name. Default "Search…". */
  searchPlaceholder?: string
  /** Default "No matches". */
  emptyLabel?: string
  /** Sends the value with a form. */
  name?: string
  /** Id of the form, when the field is outside it. */
  form?: string
  disabled?: boolean
  id?: string
  className?: string
}

const words = (text: string) => text.toLowerCase().split(/\s+/).filter(Boolean)

function Options<Value extends string>({
  options,
  value,
  label,
  searchPlaceholder,
  emptyLabel,
  onChoose,
}: {
  options: readonly ComboboxOption<Value>[]
  value: Value | undefined
  label: FieldProps['label']
  searchPlaceholder: string
  emptyLabel: string
  onChoose: (value: Value) => void
}) {
  const [query, setQuery] = useState('')
  const [activeValue, setActiveValue] = useState(value)
  const listId = useId()

  const groups = groupOptions(
    options.filter((option) => {
      const text = [option.label, option.group, (option as ComboboxOption).keywords]
      const searched = text.filter(Boolean).join(' ').toLowerCase()
      return words(query).every((word) => searched.includes(word))
    }),
  )
  const matches = groups.flatMap((group) => group.items)
  const enabled = matches.filter((option) => !option.disabled)
  const active = enabled.find((option) => option.value === activeValue) ?? enabled[0]
  const optionId = (option: SelectOption) =>
    `${listId}-${options.findIndex((item) => item.value === option.value)}`
  const activeId = active && optionId(active)

  useEffect(() => {
    if (activeId) document.getElementById(activeId)?.scrollIntoView({ block: 'nearest' })
  }, [activeId])

  function handleKeyDown(event: KeyboardEvent) {
    // Enter also confirms a word in Japanese, Chinese and Korean input.
    if (event.nativeEvent.isComposing || !active) return
    const at = enabled.indexOf(active)
    if (event.key === 'ArrowDown') setActiveValue(enabled[(at + 1) % enabled.length]?.value)
    else if (event.key === 'ArrowUp') setActiveValue(enabled.at(at - 1)?.value)
    else if (event.key === 'Enter') onChoose(active.value)
    else return
    event.preventDefault()
  }

  return (
    <>
      <div className="flex items-center gap-2 border-b border-border px-3 text-muted">
        <Glyph name="search" className="shrink-0" />
        <input
          type="text"
          role="combobox"
          aria-label={searchPlaceholder}
          aria-autocomplete="list"
          aria-expanded={matches.length > 0}
          aria-controls={listId}
          aria-activedescendant={activeId}
          autoComplete="off"
          spellCheck={false}
          placeholder={searchPlaceholder}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setActiveValue(undefined)
          }}
          onKeyDown={handleKeyDown}
          // The only control of the panel, and always focused, so it needs no ring.
          className="min-h-10 min-w-0 flex-1 border-0 bg-transparent p-0 text-small text-fg outline-none placeholder:text-muted placeholder:opacity-100"
        />
      </div>
      <div
        id={listId}
        role="listbox"
        aria-label={typeof label === 'string' ? label : searchPlaceholder}
        hidden={matches.length === 0}
        className="max-h-72 overflow-y-auto p-1"
      >
        {groups.map((group, position) => (
          <div
            key={group.name ?? ''}
            role="group"
            aria-labelledby={group.name ? `${listId}-group-${position}` : undefined}
          >
            {group.name ? (
              <div id={`${listId}-group-${position}`} className={optionGroupClasses}>
                {group.name}
              </div>
            ) : null}
            {group.items.map((option) => (
              // The input keeps the focus and handles the keys.
              // oxlint-disable-next-line jsx-a11y/click-events-have-key-events
              <div
                key={option.value}
                id={optionId(option)}
                role="option"
                tabIndex={-1}
                aria-selected={option.value === value}
                aria-disabled={option.disabled}
                data-active={option === active || undefined}
                onMouseMove={() => {
                  if (!option.disabled && option !== active) setActiveValue(option.value)
                }}
                onClick={() => {
                  if (!option.disabled) onChoose(option.value)
                }}
                className={cn(
                  'relative flex min-h-7 items-center rounded-sm py-1 pr-2 pl-7 text-caption font-ui select-none',
                  option.disabled ? 'text-meta' : 'cursor-pointer text-fg-2',
                  'data-active:bg-tint/8 data-active:text-fg',
                )}
              >
                {option.value === value ? (
                  <Glyph name="check" className="absolute left-1.5 text-fg" />
                ) : null}
                {option.label}
              </div>
            ))}
          </div>
        ))}
      </div>
      <p
        role="status"
        className={cn('m-0 text-center text-caption text-muted', matches.length === 0 && 'p-6')}
      >
        {matches.length === 0 ? emptyLabel : null}
      </p>
    </>
  )
}

function Control<Value extends string>({
  options,
  value: valueProp,
  defaultValue,
  onValueChange,
  label,
  placeholder,
  searchPlaceholder,
  emptyLabel,
  name,
  form,
  disabled,
  controlProps,
}: Omit<ComboboxProps<Value>, 'hint' | 'error' | 'id' | 'className'> &
  Required<Pick<ComboboxProps, 'placeholder' | 'searchPlaceholder' | 'emptyLabel'>> & {
    controlProps: ReturnType<typeof useField>['controlProps']
  }) {
  const [open, setOpen] = useState(false)
  const panelId = `${controlProps.id}-panel`
  const [ownValue, setOwnValue] = useState(defaultValue)
  const value = valueProp ?? ownValue
  const chosen = options.find((option) => option.value === value)
  return (
    <Primitive.Root open={open} onOpenChange={setOpen}>
      <Primitive.Trigger
        {...controlProps}
        role="combobox"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        disabled={disabled}
        className={cn(
          controlClasses,
          'flex min-h-9 cursor-pointer items-center justify-between gap-2 px-3.5 py-1 text-left hover:bg-tint/5',
        )}
      >
        <span className={cn('min-w-0 truncate', !chosen && 'text-muted')}>
          {chosen?.label ?? placeholder}
        </span>
        <Glyph name="chevronDown" className="shrink-0 text-muted" />
      </Primitive.Trigger>
      {name ? (
        <input type="hidden" name={name} value={value ?? ''} form={form} disabled={disabled} />
      ) : null}
      <Primitive.Portal>
        <Primitive.Content
          id={panelId}
          aria-label={typeof label === 'string' ? label : searchPlaceholder}
          align="start"
          sideOffset={6}
          collisionPadding={8}
          className={cn(
            floatingClasses,
            'w-(--radix-popover-trigger-width) min-w-64 max-w-[calc(100vw-1rem)] origin-(--radix-popover-content-transform-origin) overflow-hidden',
          )}
        >
          <Options
            options={options}
            value={value}
            label={label}
            searchPlaceholder={searchPlaceholder}
            emptyLabel={emptyLabel}
            onChoose={(next) => {
              setOwnValue(next)
              onValueChange?.(next)
              setOpen(false)
            }}
          />
        </Primitive.Content>
      </Primitive.Portal>
    </Primitive.Root>
  )
}

/** Picks one value from a long list by typing part of its name. */
export function Combobox<Value extends string = string>({
  label,
  hint,
  error,
  id,
  className,
  placeholder = 'Select…',
  searchPlaceholder = 'Search…',
  emptyLabel = 'No matches',
  ...props
}: ComboboxProps<Value>) {
  const field = useField({ hint, error }, id)
  const reset = useFormReset(field.controlProps.id, props.form)
  return (
    <FieldFrame field={field} label={label} hint={hint} error={error} className={className}>
      <Control
        {...props}
        key={reset.key}
        label={label}
        placeholder={placeholder}
        searchPlaceholder={searchPlaceholder}
        emptyLabel={emptyLabel}
        controlProps={field.controlProps}
      />
    </FieldFrame>
  )
}
