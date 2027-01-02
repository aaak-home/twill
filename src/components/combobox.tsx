import { Popover as Primitive } from 'radix-ui'
import { type ComponentProps, useState } from 'react'

import { cn } from '../lib/cn'
import { Glyph } from '../lib/glyph'
import { useFormReset } from '../lib/use-form-reset'
import { matchesQuery, useListbox } from '../lib/use-listbox'
import { controlClasses, FieldFrame, type FieldProps, useField } from './field'
import { floatingClasses, optionGroupClasses } from './floating'
import { groupOptions, type SelectOption } from './select'

export interface ComboboxOption<Value extends string = string> extends SelectOption<Value> {
  /** Other words that should find it. */
  keywords?: string
}

/** Other props, such as `onBlur` and `data-*`, go to the button that opens the list. */
export interface ComboboxProps<Value extends string = string>
  extends
    FieldProps,
    Omit<
      ComponentProps<typeof Primitive.Trigger>,
      'value' | 'defaultValue' | 'children' | 'asChild'
    > {
  options: readonly ComboboxOption<Value>[]
  /** Null when nothing is chosen. Leave it out to let the field keep its own value. */
  value?: Value | null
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
  /** Stops the form from being sent while nothing is chosen. */
  required?: boolean
}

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

  const groups = groupOptions(
    options.filter((option) => {
      const text = [option.label, option.group, option.keywords]
      return matchesQuery(text.filter(Boolean).join(' '), query)
    }),
  )
  const matches = groups.flatMap((group) => group.items)
  const { active, setActive, listId, optionId, inputProps } = useListbox({
    items: matches.filter((option) => !option.disabled),
    getKey: (option) => option.value,
    initialKey: value,
    onChoose: (option) => onChoose(option.value),
  })

  return (
    <>
      <div className="flex items-center gap-2 border-b border-border px-3 text-muted">
        <Glyph name="search" className="shrink-0" />
        <input
          {...inputProps}
          role="combobox"
          aria-controls={listId}
          aria-label={searchPlaceholder}
          aria-expanded={matches.length > 0}
          placeholder={searchPlaceholder}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setActive(undefined)
          }}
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
                  if (!option.disabled && option !== active) setActive(option)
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
  required,
  onKeyDown,
  controlProps,
  ...props
}: Omit<ComboboxProps<Value>, 'hint' | 'error' | 'id' | 'className'> &
  Required<Pick<ComboboxProps, 'placeholder' | 'searchPlaceholder' | 'emptyLabel'>> & {
    controlProps: ReturnType<typeof useField>['controlProps']
  }) {
  const [open, setOpen] = useState(false)
  const panelId = `${controlProps.id}-panel`
  const [ownValue, setOwnValue] = useState(defaultValue)
  const value = valueProp === undefined ? ownValue : (valueProp ?? undefined)
  const chosen = options.find((option) => option.value === value)
  return (
    <Primitive.Root open={open} onOpenChange={setOpen}>
      <Primitive.Trigger
        {...props}
        {...controlProps}
        role="combobox"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        aria-required={required || undefined}
        disabled={disabled}
        onKeyDown={(event) => {
          onKeyDown?.(event)
          if (event.defaultPrevented || !['ArrowDown', 'ArrowUp'].includes(event.key)) return
          event.preventDefault()
          setOpen(true)
        }}
        className={cn(
          controlClasses,
          'flex min-h-9 cursor-pointer items-center justify-between gap-2 px-3.5 py-1 text-left not-disabled:hover:bg-tint/5',
        )}
      >
        <span className={cn('min-w-0 truncate', !chosen && !disabled && 'text-muted')}>
          {chosen?.label ?? placeholder}
        </span>
        <Glyph name="chevronDown" className="shrink-0 text-muted" />
      </Primitive.Trigger>
      {name || required ? (
        <div className="relative" aria-hidden="true">
          {/* The browser only checks `required` on a field that it can point at, so not a hidden one. */}
          <input
            type={required ? 'text' : 'hidden'}
            autoComplete="off"
            tabIndex={-1}
            name={name}
            value={value ?? ''}
            form={form}
            disabled={disabled}
            required={required}
            onChange={() => {}}
            onFocus={() => document.getElementById(controlProps.id)?.focus()}
            className="pointer-events-none absolute bottom-0 h-px w-full border-0 p-0 opacity-0"
          />
        </div>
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
  const field = useField({ hint, error }, id, props)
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
