import { type ComponentProps, Fragment, type Key, type ReactNode, useState } from 'react'

import { Button } from '../components/button'
import { StatusMark } from '../components/status'
import { cn } from '../lib/cn'

export interface BoardColumn {
  id: string
  label: string
  /** "gate" marks a column where work waits for a person. */
  kind?: 'work' | 'gate'
  /** Most items that should be here at once. The count warns above it. */
  limit?: number
  /** Shows this many items, then a button for the rest. For columns that grow, such as done. */
  maxItems?: number
}

export interface BoardLane {
  id: string
  label: string
  /** Extra facts beside the label, such as a Badge with the lane's mode. */
  detail?: ReactNode
}

export interface FlowBoardProps<Item> extends Omit<ComponentProps<'section'>, 'children'> {
  /** Accessible name of the board. */
  label: string
  columns: readonly BoardColumn[]
  /** Shown in the order given, so sort them first. */
  items: readonly Item[]
  getKey: (item: Item) => Key
  /** Id of the column the item is in. Items in an unknown column are not shown. */
  getColumn: (item: Item) => string
  renderItem: (item: Item) => ReactNode
  /** Rows across the columns, such as one per factory. Needs `getLane`. */
  lanes?: readonly BoardLane[]
  getLane?: (item: Item) => string
  /** Dims the other columns and takes them out of reach. Pairs with FlowBar. */
  selectedColumn?: string | null
  /** Text of an empty column. Default "No runs". */
  emptyLabel?: string
  /** The number of items in a lane, in words. Default "3 runs". */
  formatCount?: (count: number) => string
}

function groupBy<Item>(items: readonly Item[], getGroup: (item: Item) => string) {
  const groups = new Map<string, Item[]>()
  for (const item of items) {
    const group = groups.get(getGroup(item))
    if (group) group.push(item)
    else groups.set(getGroup(item), [item])
  }
  return groups
}

const countRuns = (count: number) => `${count} ${count === 1 ? 'run' : 'runs'}`

interface CellProps<Item> {
  column: BoardColumn
  items: readonly Item[]
  getKey: (item: Item) => Key
  renderItem: (item: Item) => ReactNode
  emptyLabel: string
  name: string
  dimmed: boolean
}

function Cell<Item>({
  column,
  items,
  getKey,
  renderItem,
  emptyLabel,
  name,
  dimmed,
}: CellProps<Item>) {
  const [showAll, setShowAll] = useState(false)
  const max = column.maxItems ?? items.length
  const visible = showAll ? items : items.slice(0, max)
  return (
    <div
      role="group"
      aria-label={name}
      inert={dimmed}
      className={cn('min-w-0 rounded-md bg-tint/3 p-2', dimmed && 'opacity-40')}
    >
      {items.length === 0 ? (
        <p className="m-0 py-3 text-center text-label text-muted">{emptyLabel}</p>
      ) : (
        <ul className="m-0 grid list-none gap-2 p-0">
          {visible.map((item) => (
            <li key={getKey(item)} className="min-w-0">
              {renderItem(item)}
            </li>
          ))}
        </ul>
      )}
      {items.length > max ? (
        <Button
          variant="subtle"
          className="mt-2 w-full"
          aria-expanded={showAll}
          onClick={() => setShowAll(!showAll)}
        >
          {showAll ? 'Show fewer' : `Show ${items.length - max} more`}
        </Button>
      ) : null}
    </div>
  )
}

/**
 * Work items in columns, with optional lanes. Read-only on purpose: the system moves the work, so
 * there is no drag and drop.
 */
export function FlowBoard<Item>({
  label,
  columns,
  items,
  getKey,
  getColumn,
  renderItem,
  lanes,
  getLane,
  selectedColumn = null,
  emptyLabel = 'No runs',
  formatCount = countRuns,
  className,
  ...props
}: FlowBoardProps<Item>) {
  const byColumn = groupBy(items, getColumn)
  const columnIds = new Set(columns.map((column) => column.id))
  const isDimmed = (column: BoardColumn) => selectedColumn !== null && selectedColumn !== column.id

  return (
    <section
      {...props}
      aria-label={label}
      // It scrolls sideways, so the keyboard must be able to reach it.
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={cn('focus-ring overflow-x-auto rounded-md font-body', className)}
    >
      <div
        className="grid gap-x-3 gap-y-2"
        style={{ gridTemplateColumns: `repeat(${columns.length}, minmax(210px, 1fr))` }}
      >
        {columns.map((column) => {
          const count = byColumn.get(column.id)?.length ?? 0
          const over = column.limit !== undefined && count > column.limit
          return (
            <div
              key={column.id}
              className={cn(
                'flex items-center gap-2 px-2 py-1 text-caption font-ui text-fg',
                isDimmed(column) && 'text-muted',
              )}
            >
              {column.kind === 'gate' ? <StatusMark tone="warn" /> : null}
              <span className="truncate">{column.label}</span>
              <span
                className={cn(
                  'ml-auto whitespace-nowrap text-muted tabular-nums',
                  over && 'text-warn-text',
                )}
              >
                {column.limit === undefined ? count : `${count} / ${column.limit}`}
                {over ? ' over limit' : null}
              </span>
            </div>
          )
        })}
        {lanes && getLane
          ? lanes.map((lane) => {
              const laneItems = items.filter(
                (item) => getLane(item) === lane.id && columnIds.has(getColumn(item)),
              )
              const laneColumns = groupBy(laneItems, getColumn)
              return (
                <Fragment key={lane.id}>
                  <div className="col-span-full mt-2 flex items-center gap-2 border-t border-border px-2 pt-3 text-caption">
                    <span className="font-strong text-fg">{lane.label}</span>
                    {lane.detail}
                    <span className="ml-auto text-muted tabular-nums">
                      {formatCount(laneItems.length)}
                    </span>
                  </div>
                  {columns.map((column) => (
                    <Cell
                      key={column.id}
                      column={column}
                      items={laneColumns.get(column.id) ?? []}
                      getKey={getKey}
                      renderItem={renderItem}
                      emptyLabel={emptyLabel}
                      name={`${lane.label}, ${column.label}`}
                      dimmed={isDimmed(column)}
                    />
                  ))}
                </Fragment>
              )
            })
          : columns.map((column) => (
              <Cell
                key={column.id}
                column={column}
                items={byColumn.get(column.id) ?? []}
                getKey={getKey}
                renderItem={renderItem}
                emptyLabel={emptyLabel}
                name={column.label}
                dimmed={isDimmed(column)}
              />
            ))}
      </div>
    </section>
  )
}
