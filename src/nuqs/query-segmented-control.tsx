import { parseAsStringLiteral, useQueryState } from 'nuqs'

import { SegmentedControl, type SegmentedControlProps } from '../components/segmented-control'
import type { QueryOptions } from './query-options'

export interface QuerySegmentedControlProps<Value extends string = string>
  extends Omit<SegmentedControlProps<Value>, 'value' | 'onValueChange'>, QueryOptions {
  /** Used when the URL names none, or an unknown one. It is left out of the URL. */
  defaultValue: Value
}

/** A SegmentedControl whose choice is kept in the URL. Read the same `param` with nuqs. */
export function QuerySegmentedControl<Value extends string = string>({
  param,
  history = 'replace',
  shallow = true,
  defaultValue,
  ...props
}: QuerySegmentedControlProps<Value>) {
  const [value, setValue] = useQueryState(
    param,
    parseAsStringLiteral(props.options.map((option) => option.value)).withOptions({
      history,
      shallow,
    }),
  )
  return (
    <SegmentedControl<Value>
      {...props}
      value={value ?? defaultValue}
      onValueChange={(next) => void setValue(next === defaultValue ? null : next)}
    />
  )
}
