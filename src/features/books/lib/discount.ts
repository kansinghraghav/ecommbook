import type { Book } from '../types'

/** Whole-number percentage off, or null when the book is not on sale. */
export function discountPercent(book: Pick<Book, 'priceCents' | 'originalPriceCents'>): number | null {
  if (!book.originalPriceCents || book.originalPriceCents <= book.priceCents) return null
  return Math.round((1 - book.priceCents / book.originalPriceCents) * 100)
}
