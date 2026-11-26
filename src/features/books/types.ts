export interface Book {
  id: string
  slug: string
  title: string
  author: string
  description: string
  /** Price in integer cents, to avoid floating point errors. */
  priceCents: number
  /** Pre-discount price in cents, present only when the book is on sale. */
  originalPriceCents?: number
  /** Average rating from 0 to 5. */
  rating: number
  ratingCount: number
  categoryId: string
  genres: string[]
  publishedYear: number
  pageCount: number
  isbn: string
  stock: number
  isFeatured: boolean
  /** 1-based position in the best-seller ranking, when ranked. */
  bestsellerRank?: number
  isNew: boolean
  cover: BookCoverTheme
}

export interface BookCoverTheme {
  background: string
  foreground: string
  accent: string
}

export type BookSortKey = 'popularity' | 'rating' | 'price-asc' | 'price-desc' | 'newest'

export interface BookFilters {
  /** Restrict to one category. undefined means all categories. */
  categoryId?: string
  /** Match books having ANY of these genres. Empty means no genre restriction. */
  genres: readonly string[]
}
