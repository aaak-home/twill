import { Select as Primitive } from 'radix-ui'
import type { ComponentProps } from 'react'

import { cn } from '../lib/cn'
import { Glyph } from '../lib/glyph'
import { controlClasses, FieldFrame, type FieldProps, useField } from './field'
import { floatingClasses, menuItemClasses } from './floating'

export interface SelectOption<Value extends string = string> {
  /** Cannot be an empty string. */
  value: Value
  label: string
  disabled?: boolean
}

export interface SelectProps<Value extends string = string>
  extends
    Omit<
      ComponentProps<typeof Primitive.Root>,
      'value' | 'defaultValue' | 'onValueChange' | 'children'
    >,
    FieldProps {
  options: readonly SelectOption<Value>[]
  value?: Value
  defaultValue?: Value
  onValueChange?: (value: Value) => void
  /** Shown while nothing is chosen. */
  placeholder?: string
  id?: string
  className?: string
}

/** Picks one value from a list, with its label and optional help text. */
export function Select<Value extends string = string>({
  options,
  label,
  hint,
  error,
  placeholder = 'Select…',
  id,
  className,
  onValueChange,
  ...props
}: SelectProps<Value>) {
  const field = useField({ hint, error }, id)
  return (
    <FieldFrame field={field} label={label} hint={hint} error={error} className={className}>
      <Primitive.Root {...props} onValueChange={(value) => onValueChange?.(value as Value)}>
        <Primitive.Trigger
          {...field.controlProps}
          className={cn(
            controlClasses,
            'flex min-h-9 cursor-pointer items-center justify-between gap-2 px-3.5 py-1 text-left',
            'hover:bg-white/5 data-placeholder:text-muted',
          )}
        >
          <Primitive.Value placeholder={placeholder} />
          <Primitive.Icon className="inline-flex text-muted">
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
              {options.map((option) => (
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
            </Primitive.Viewport>
          </Primitive.Content>
        </Primitive.Portal>
      </Primitive.Root>
    </FieldFrame>
  )
}
