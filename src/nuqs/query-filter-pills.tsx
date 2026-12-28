import { parseAsArrayOf, parseAsStringLiteral, useQueryState } from 'nuqs'
import type { ReactNode } from 'react'

import { Button } from '../components/button'
import { cn } from '../lib/cn'
import type { QueryOptions } from './query-options'

export interface QueryFilterPillsProps extends QueryOptions {
  /** Accessible name of the group. */
  label: string
  options: readonly { value: string; label: string; icon?: ReactNode }[]
  className?: string
}

/** A row of filter chips. The chosen values are kept in the URL as a comma-separated list. */
export function QueryFilterPills({
  param,
  history = 'replace',
  shallow = true,
  label,
  options,
  className,
}: QueryFilterPillsProps) {
  const [selected, setSelected] = useQueryState(
    param,
    parseAsArrayOf(parseAsStringLiteral(options.map((option) => option.value)))
      .withDefault([])
      .withOptions({ history, shallow }),
  )

  function toggle(value: string) {
    void setSelected((current) => {
      const next = current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value]
      return next.length > 0 ? next : null
    })
  }

  return (
    <div role="group" aria-label={label} className={cn('flex flex-wrap gap-2', className)}>
      {options.map((option) => (
        <Button
          key={option.value}
          variant="pill"
          icon={option.icon}
          pressed={selected.includes(option.value)}
          onClick={() => toggle(option.value)}
        >
          {option.label}
        </Button>
      ))}
    </div>
  )
}
