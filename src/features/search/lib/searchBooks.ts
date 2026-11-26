import type { Book } from '@/features/books'
import type { Category } from '@/features/categories'
import { normalizeText } from './normalizeText'

/** How much a match in each field is worth when ranking. Title beats author beats category. */
const FIELD_WEIGHTS = { title: 3, author: 2, category: 1 } as const

type SearchField = keyof typeof FIELD_WEIGHTS
type SearchableFields = Record<SearchField, string>

const FIELDS = Object.keys(FIELD_WEIGHTS) as SearchField[]

function toSearchableFields(book: Book, categoryName: string): SearchableFields {
  return {
    title: normalizeText(book.title),
    author: normalizeText(book.author),
    // "Category" covers the category name and the book's genres (e.g. "Crime").
    category: normalizeText(`${categoryName} ${book.genres.join(' ')}`),
  }
}

/**
 * Every word of the query must appear in at least one field, otherwise the book
 * does not match (score 0). Higher scores mean better matches.
 */
function scoreBook(fields: SearchableFields, words: readonly string[], phrase: string): number {
  let score = 0

  for (const word of words) {
    const best = Math.max(...FIELDS.map((field) => (fields[field].includes(word) ? FIELD_WEIGHTS[field] : 0)))
    if (best === 0) return 0
    score += best
  }

  // Reward titles that match the whole phrase, most of all an exact or leading match.
  if (fields.title === phrase) score += 10
  else if (fields.title.startsWith(phrase)) score += 4
  else if (fields.title.includes(phrase)) score += 2

  return score
}

/**
 * Searches title, author and category (case- and accent-insensitive).
 * Returns matches best-first; popular books win ties. An empty query matches nothing.
 */
export function searchBooks(books: readonly Book[], categories: readonly Category[], query: string): Book[] {
  const phrase = normalizeText(query)
  if (phrase === '') return []

  const words = phrase.split(' ')
  const categoryNames = new Map(categories.map((category) => [category.id, category.name]))

  return books
    .map((book) => ({
      book,
      score: scoreBook(toSearchableFields(book, categoryNames.get(book.categoryId) ?? ''), words, phrase),
    }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || b.book.ratingCount - a.book.ratingCount)
    .map(({ book }) => book)
}
