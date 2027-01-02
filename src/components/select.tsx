import { Select as Primitive } from 'radix-ui'
import type { ComponentProps } from 'react'

import { cn } from '../lib/cn'
import { Glyph } from '../lib/glyph'
import { useFormReset } from '../lib/use-form-reset'
import { controlClasses, FieldFrame, type FieldProps, useField } from './field'
import { floatingClasses, menuItemClasses, optionGroupClasses } from './floating'

export interface SelectOption<Value extends string = string> {
  /** Cannot be an empty string. */
  value: Value
  label: string
  disabled?: boolean
  /** Heading to list it under. Options without one come first. */
  group?: string
}

/** Options by heading, in the order the headings first appear. */
export function groupOptions<Value extends string>(options: readonly SelectOption<Value>[]) {
  const groups = new Map<string | undefined, SelectOption<Value>[]>([[undefined, []]])
  for (const option of options) {
    const group = groups.get(option.group)
    if (group) group.push(option)
    else groups.set(option.group, [option])
  }
  return [...groups].flatMap(([name, items]) => (items.length > 0 ? [{ name, items }] : []))
}

type RootProps = Omit<
  ComponentProps<typeof Primitive.Root>,
  'value' | 'defaultValue' | 'onValueChange' | 'children'
>

/** Other props, such as `onBlur` and `data-*`, go to the button that opens the list. */
export interface SelectProps<Value extends string = string>
  extends
    RootProps,
    Omit<
      ComponentProps<typeof Primitive.Trigger>,
      keyof RootProps | 'value' | 'defaultValue' | 'children' | 'asChild'
    >,
    FieldProps {
  options: readonly SelectOption<Value>[]
  value?: Value
  defaultValue?: Value
  onValueChange?: (value: Value) => void
  /** Shown while nothing is chosen. */
  placeholder?: string
}

/**
 * Picks one value from a list, with its label and optional help text. Use a Combobox when the list is
 * too long to scan.
 */
export function Select<Value extends string = string>({
  options,
  label,
  hint,
  error,
  placeholder = 'Select…',
  id,
  className,
  value,
  defaultValue,
  onValueChange,
  open,
  defaultOpen,
  onOpenChange,
  dir,
  name,
  autoComplete,
  disabled,
  required,
  form,
  ...props
}: SelectProps<Value>) {
  const field = useField({ hint, error }, id, props)
  const reset = useFormReset(field.controlProps.id, form)
  return (
    <FieldFrame field={field} label={label} hint={hint} error={error} className={className}>
      <Primitive.Root
        {...{ value, defaultValue, open, defaultOpen, onOpenChange, dir }}
        {...{ name, autoComplete, disabled, required, form }}
        key={reset.key}
        onValueChange={(next) => {
          if (reset.isCurrent()) onValueChange?.(next as Value)
        }}
      >
        <Primitive.Trigger
          {...props}
          {...field.controlProps}
          className={cn(
            controlClasses,
            'flex min-h-9 cursor-pointer items-center justify-between gap-2 px-3.5 py-1 text-left',
            'not-disabled:hover:bg-tint/5 not-disabled:data-placeholder:text-muted',
          )}
        >
          <span className="min-w-0 truncate">
            <Primitive.Value placeholder={placeholder} />
          </span>
          <Primitive.Icon className="inline-flex shrink-0 text-muted">
            <Glyph name="chevronDown" />
          </Primitive.Icon>
        </Primitive.Trigger>
        <Primitive.Portal>
          <Primitive.Content
            aria-labelledby={field.labelId}
            position="popper"
            sideOffset={6}
            collisionPadding={8}
            className={cn(
              floatingClasses,
              'max-h-(--radix-select-content-available-height) min-w-(--radix-select-trigger-width) overflow-hidden',
            )}
          >
            <Primitive.Viewport className="p-1">
              {groupOptions(options).map((group) => (
                <Primitive.Group key={group.name ?? ''}>
                  {group.name ? (
                    <Primitive.Label className={optionGroupClasses}>{group.name}</Primitive.Label>
                  ) : null}
                  {group.items.map((option) => (
                    <Primitive.Item
                      key={option.value}
                      value={option.value}
                      disabled={option.disabled}
                      className={cn(menuItemClasses, 'pl-7')}
                    >
                      <Primitive.ItemIndicator className="absolute left-1.5 inline-flex text-fg">
                        <Glyph name="check" />
                      </Primitive.ItemIndicator>
                      <Primitive.ItemText>{option.label}</Primitive.ItemText>
                    </Primitive.Item>
                  ))}
                </Primitive.Group>
              ))}
            </Primitive.Viewport>
          </Primitive.Content>
        </Primitive.Portal>
      </Primitive.Root>
    </FieldFrame>
  )
}
