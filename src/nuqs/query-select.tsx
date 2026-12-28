import { parseAsStringLiteral, useQueryState } from 'nuqs'

import { Select, type SelectProps } from '../components/select'
import type { QueryOptions } from './query-options'

export interface QuerySelectProps<Value extends string = string>
  extends Omit<SelectProps<Value>, 'value' | 'onValueChange'>, QueryOptions {}

/** A Select whose value is kept in the URL. The default value is left out of the URL. */
export function QuerySelect<Value extends string = string>({
  param,
  history = 'replace',
  shallow = true,
  defaultValue,
  ...props
}: QuerySelectProps<Value>) {
  const [value, setValue] = useQueryState(
    param,
    parseAsStringLiteral(props.options.map((option) => option.value)).withOptions({
      history,
      shallow,
    }),
  )
  return (
    <Select<Value>
      {...props}
      // Radix treats undefined as uncontrolled; an empty string shows the placeholder.
      value={value ?? defaultValue ?? ('' as Value)}
      onValueChange={(next) => void setValue(next === defaultValue ? null : next)}
    />
  )
}
