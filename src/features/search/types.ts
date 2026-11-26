import type { Book } from '@/features/books'

export type SearchStatus = 'loading' | 'error' | 'success'

export interface BookSearchState {
  status: SearchStatus
  /** Matching books, best match first. Empty while loading or on error. */
  results: Book[]
  retry: () => void
}
