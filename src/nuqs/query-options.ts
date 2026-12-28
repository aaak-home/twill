import type { Options } from 'nuqs'

export interface QueryOptions {
  /** Name of the URL search parameter. */
  param: string
  /** "push" adds a history entry per change. Default "replace". */
  history?: Options['history']
  /** Set to false to re-run server loaders on change. Default true. */
  shallow?: Options['shallow']
}
