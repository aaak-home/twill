/** Shared surface of menus, popovers and select lists. */
export const floatingClasses = [
  'z-50 rounded-md border border-border bg-surface font-body shadow-raised outline-none',
  'motion-safe:data-[state=closed]:animate-exit motion-safe:data-[state=open]:animate-enter',
].join(' ')

/** The dimmed page behind a dialog, a drawer or an open sidebar. */
export const overlayClasses =
  'fixed inset-0 z-50 bg-overlay motion-safe:data-[state=closed]:animate-fade-out motion-safe:data-[state=open]:animate-fade-in'

/** Shared row of menus and select lists. Radix marks the active row with data-highlighted. */
export const menuItemClasses = [
  'relative flex min-h-7 cursor-default items-center gap-2 rounded-sm px-2 py-1 outline-none select-none',
  'text-caption font-ui text-fg-2 data-highlighted:bg-tint/8 data-highlighted:text-fg',
  'data-disabled:text-meta',
].join(' ')

/** Heading of a group of options. */
export const optionGroupClasses = 'px-2 pt-2 pb-1 text-label font-ui text-muted'
