import { debounce, parseAsString, useQueryState } from 'nuqs'

import { SearchInput, type SearchInputProps } from '../components/search-input'
import type { QueryOptions } from './query-options'

export interface QuerySearchInputProps
  extends Omit<SearchInputProps, 'value' | 'defaultValue' | 'onChange'>, QueryOptions {
  /** Wait after the last key before the URL changes. Default 250. */
  debounceMs?: number
}

/** A SearchInput whose text is kept in the URL. Read the same `param` with nuqs to filter. */
export function QuerySearchInput({
  param,
  history = 'replace',
  shallow = true,
  debounceMs = 250,
  ...props
}: QuerySearchInputProps) {
  const [value, setValue] = useQueryState(
    param,
    parseAsString.withDefault('').withOptions({ history, shallow }),
  )
  return (
    <SearchInput
      {...props}
      value={value}
      onChange={(event) => {
        const next = event.target.value
        // Clearing applies at once; typing waits for a pause.
        void setValue(
          next || null,
          next ? { limitUrlUpdates: debounce(debounceMs) } : { limitUrlUpdates: debounce(0) },
        )
      }}
    />
  )
}
