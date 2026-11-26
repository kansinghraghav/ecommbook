import { books } from '@/mocks/data/books'
import { rankRelatedBooks } from '../lib/related'
import type { Book } from '../types'

const LATENCY_MS = 150

function respond<T>(value: T): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), LATENCY_MS))
}

/**
 * Data access contract for books. The mock implementation below can be
 * replaced by an HTTP-backed one without touching any component.
 */
export interface BookService {
  getAll(): Promise<Book[]>
  getFeatured(): Promise<Book[]>
  getBestsellers(limit?: number): Promise<Book[]>
  getNewArrivals(limit?: number): Promise<Book[]>
  /** Resolves to null when no book has this slug. */
  getBySlug(slug: string): Promise<Book | null>
  getRelated(book: Book, limit?: number): Promise<Book[]>
}

export const bookService: BookService = {
  getAll: () => respond([...books]),

  getFeatured: () => respond(books.filter((book) => book.isFeatured)),

  getBestsellers: (limit = 10) =>
    respond(
      books
        .filter((book) => book.bestsellerRank !== undefined)
        .sort((a, b) => (a.bestsellerRank ?? 0) - (b.bestsellerRank ?? 0))
        .slice(0, limit),
    ),

  getNewArrivals: (limit = 8) => respond(books.filter((book) => book.isNew).slice(0, limit)),

  getBySlug: (slug) => respond(books.find((book) => book.slug === slug) ?? null),

  getRelated: (book, limit = 8) => respond(rankRelatedBooks(book, books, limit)),
}
