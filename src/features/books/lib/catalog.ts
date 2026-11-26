import type { Book, BookFilters, BookSortKey } from '../types'

export const DEFAULT_SORT: BookSortKey = 'popularity'

export const SORT_OPTIONS: ReadonlyArray<{ value: BookSortKey; label: string }> = [
  { value: 'popularity', label: 'Most popular' },
  { value: 'rating', label: 'Highest rated' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'newest', label: 'Newest' },
]

const SORT_KEYS = new Set<string>(SORT_OPTIONS.map((option) => option.value))

/** Narrows an untrusted URL value to a valid sort key, falling back to the default. */
export function parseSortKey(value: string | null): BookSortKey {
  return value !== null && SORT_KEYS.has(value) ? (value as BookSortKey) : DEFAULT_SORT
}

/** "Popularity" is the number of ratings; ties fall back to the average rating. */
const comparators: Record<BookSortKey, (a: Book, b: Book) => number> = {
  popularity: (a, b) => b.ratingCount - a.ratingCount || b.rating - a.rating,
  rating: (a, b) => b.rating - a.rating || b.ratingCount - a.ratingCount,
  'price-asc': (a, b) => a.priceCents - b.priceCents,
  'price-desc': (a, b) => b.priceCents - a.priceCents,
  newest: (a, b) => Number(b.isNew) - Number(a.isNew) || b.publishedYear - a.publishedYear,
}

/** Returns a new sorted array; the input is never mutated. */
export function sortBooks(books: readonly Book[], sort: BookSortKey): Book[] {
  return [...books].sort(comparators[sort])
}

export function filterBooks(books: readonly Book[], { categoryId, genres }: BookFilters): Book[] {
  return books.filter(
    (book) =>
      (categoryId === undefined || book.categoryId === categoryId) &&
      (genres.length === 0 || book.genres.some((genre) => genres.includes(genre))),
  )
}
