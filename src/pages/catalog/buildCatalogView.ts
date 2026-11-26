import { filterBooks, sortBooks, type Book, type BookSortKey } from '@/features/books'
import type { Category } from '@/features/categories'

export interface CatalogViewInput {
  books: readonly Book[]
  categories: readonly Category[]
  categorySlug?: string
  genres: readonly string[]
  sort: BookSortKey
}

export interface CatalogView {
  /** Selected category, or undefined for "all". */
  category?: Category
  /** True when a slug was requested that matches no category. */
  categoryNotFound: boolean
  availableGenres: string[]
  /** Requested genres that are valid for the current category. */
  selectedGenres: string[]
  categoryCounts: Record<string, number>
  genreCounts: Record<string, number>
  visibleBooks: Book[]
}

function unique<T>(values: readonly T[]): T[] {
  return [...new Set(values)]
}

/** Derives everything the catalog page renders from raw data and URL state. Pure and side-effect free. */
export function buildCatalogView({ books, categories, categorySlug, genres, sort }: CatalogViewInput): CatalogView {
  const category = categories.find((candidate) => candidate.slug === categorySlug)
  const categoryNotFound = categorySlug !== undefined && category === undefined

  const availableGenres = category ? [...category.genres] : unique(categories.flatMap((entry) => entry.genres))
  // Genres from the URL that don't apply to this category are ignored rather than producing an empty page.
  const selectedGenres = unique(genres).filter((genre) => availableGenres.includes(genre))

  const categoryCounts: Record<string, number> = {}
  for (const book of books) {
    categoryCounts[book.categoryId] = (categoryCounts[book.categoryId] ?? 0) + 1
  }

  const inCategory = filterBooks(books, { categoryId: category?.id, genres: [] })
  const genreCounts: Record<string, number> = {}
  for (const genre of availableGenres) {
    genreCounts[genre] = inCategory.filter((book) => book.genres.includes(genre)).length
  }

  const visibleBooks = categoryNotFound
    ? []
    : sortBooks(filterBooks(books, { categoryId: category?.id, genres: selectedGenres }), sort)

  return { category, categoryNotFound, availableGenres, selectedGenres, categoryCounts, genreCounts, visibleBooks }
}
