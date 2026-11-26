import type { Book } from '../types'

/**
 * Picks books related to `book`: never the book itself, and only books that share
 * its category or at least one genre. Ranked by (1) same category, (2) number of
 * shared genres, (3) rating, then ratings count. Returns a new array.
 */
export function rankRelatedBooks(book: Book, candidates: readonly Book[], limit = 8): Book[] {
  const score = (other: Book) => ({
    sameCategory: other.categoryId === book.categoryId,
    sharedGenres: other.genres.filter((genre) => book.genres.includes(genre)).length,
  })

  return candidates
    .filter((other) => other.id !== book.id)
    .map((other) => ({ other, ...score(other) }))
    .filter(({ sameCategory, sharedGenres }) => sameCategory || sharedGenres > 0)
    .sort(
      (a, b) =>
        Number(b.sameCategory) - Number(a.sameCategory) ||
        b.sharedGenres - a.sharedGenres ||
        b.other.rating - a.other.rating ||
        b.other.ratingCount - a.other.ratingCount,
    )
    .slice(0, Math.max(limit, 0))
    .map(({ other }) => other)
}
