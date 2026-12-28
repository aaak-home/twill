import { parseAsStringLiteral, useQueryState } from 'nuqs'
import type { ReactNode } from 'react'

import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/tabs'
import type { QueryOptions } from './query-options'

export interface QueryTabsProps extends QueryOptions {
  /** Accessible name of the tab list. */
  label: string
  items: readonly { value: string; label: ReactNode; content: ReactNode }[]
  /** Tab shown when the URL names none, or an unknown one. Default: the first item. */
  defaultValue?: string
  className?: string
}

/** Tabs whose open tab is kept in the URL, so it can be linked to and survives a reload. */
export function QueryTabs({
  param,
  history = 'replace',
  shallow = true,
  label,
  items,
  defaultValue = items[0]?.value ?? '',
  className,
}: QueryTabsProps) {
  const [value, setValue] = useQueryState(
    param,
    parseAsStringLiteral(items.map((item) => item.value))
      .withDefault(defaultValue)
      .withOptions({ history, shallow }),
  )
  return (
    <Tabs value={value} onValueChange={(next) => void setValue(next)} className={className}>
      <TabsList label={label}>
        {items.map((item) => (
          <TabsTrigger key={item.value} value={item.value}>
            {item.label}
          </TabsTrigger>
        ))}
      </TabsList>
      {items.map((item) => (
        <TabsContent key={item.value} value={item.value}>
          {item.content}
        </TabsContent>
      ))}
    </Tabs>
  )
}
