import { type KeyboardEvent, useEffect, useId, useState } from 'react'

/** Whether a text holds every word of a query, in any order. */
export function matchesQuery(text: string, query: string): boolean {
  const searched = text.toLowerCase()
  return query
    .toLowerCase()
    .split(/\s+/)
    .every((word) => searched.includes(word))
}

/**
 * A search field over a list of options. The field keeps the focus, and the arrow keys move the
 * active option.
 */
export function useListbox<Item>({
  items,
  getKey,
  initialKey,
  onChoose,
}: {
  /** The options that can be chosen, in the order they are shown. */
  items: readonly Item[]
  getKey: (item: Item) => string
  initialKey?: string
  onChoose: (item: Item) => void
}) {
  const [activeKey, setActiveKey] = useState(initialKey)
  const listId = useId()
  // The options can change while the list is open.
  const active = items.find((item) => getKey(item) === activeKey) ?? items[0]
  // An id cannot hold a space.
  const optionId = (item: Item) => `${listId}-${encodeURIComponent(getKey(item))}`
  const activeId = active && optionId(active)

  useEffect(() => {
    if (activeId) document.getElementById(activeId)?.scrollIntoView({ block: 'nearest' })
  }, [activeId])

  function setActive(item: Item | undefined) {
    setActiveKey(item && getKey(item))
  }

  function onKeyDown(event: KeyboardEvent) {
    // Enter also confirms a word in Japanese, Chinese and Korean input.
    if (event.nativeEvent.isComposing || !active) return
    const at = items.indexOf(active)
    if (event.key === 'ArrowDown') setActive(items[(at + 1) % items.length])
    else if (event.key === 'ArrowUp') setActive(items.at(at - 1))
    else if (event.key === 'Enter') onChoose(active)
    else return
    event.preventDefault()
  }

  return {
    active,
    setActive,
    listId,
    optionId,
    inputProps: {
      type: 'text',
      'aria-autocomplete': 'list',
      'aria-activedescendant': activeId,
      autoComplete: 'off',
      spellCheck: false,
      onKeyDown,
    } as const,
  }
}
