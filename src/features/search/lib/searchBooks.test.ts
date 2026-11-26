import { describe, expect, it } from 'vitest'
import { makeBook, makeCategory } from '@/test/factories'
import { normalizeText } from './normalizeText'
import { searchBooks } from './searchBooks'

describe('normalizeText', () => {
  it('lower-cases, strips accents and apostrophes, and treats symbols as word breaks', () => {
    expect(normalizeText('The Cartographer’s Daughter')).toBe('the cartographers daughter')
    expect(normalizeText('Sci-Fi & Fantasy')).toBe('sci fi fantasy')
    expect(normalizeText('Café   Müller')).toBe('cafe muller')
  })

  it('returns an empty string for whitespace or symbols only', () => {
    expect(normalizeText('   ')).toBe('')
    expect(normalizeText('!!! ???')).toBe('')
  })
})

describe('searchBooks', () => {
  const categories = [
    makeCategory({ id: 'cat-fiction', name: 'Fiction' }),
    makeCategory({ id: 'cat-mystery', slug: 'mystery-thriller', name: 'Mystery & Thriller', genres: ['Crime'] }),
  ]
  const books = [
    makeBook({ id: 'salt', title: 'The Salt Orchard', author: 'Marguerite Voss', ratingCount: 10 }),
    makeBook({ id: 'orchard-guide', title: 'Orchard Keeping', author: 'Dan Orchard', ratingCount: 500 }),
    makeBook({ id: 'harrow', title: 'No Light at Harrow Lane', author: 'Tessa Calloway', categoryId: 'cat-mystery', genres: ['Crime'] }),
    makeBook({ id: 'cartographer', title: 'The Cartographer’s Daughter', author: 'Lucien Marchetti' }),
  ]
  const ids = (query: string) => searchBooks(books, categories, query).map((book) => book.id)

  it('returns nothing for an empty or whitespace query', () => {
    expect(ids('')).toEqual([])
    expect(ids('   ')).toEqual([])
    expect(ids('!!!')).toEqual([])
  })

  it('matches by title, case-insensitively', () => {
    expect(ids('HARROW')).toEqual(['harrow'])
  })

  it('matches by author', () => {
    expect(ids('calloway')).toEqual(['harrow'])
  })

  it('matches by category name and by genre', () => {
    expect(ids('mystery')).toEqual(['harrow'])
    expect(ids('crime')).toEqual(['harrow'])
  })

  it('ignores accents and apostrophes on both sides', () => {
    expect(ids('cartographers')).toEqual(['cartographer'])
    expect(ids('cartographer’s')).toEqual(['cartographer'])
    expect(ids('Marguérite')).toEqual(['salt'])
  })

  it('requires every word to match somewhere (AND semantics)', () => {
    expect(ids('salt voss')).toEqual(['salt'])
    expect(ids('salt calloway')).toEqual([])
  })

  it('ranks a title match above an author-only match', () => {
    // "orchard" is in the title of both, but also the author of one; the exact-title-word + author book wins on score.
    const result = ids('orchard')
    expect(result).toContain('salt')
    expect(result).toContain('orchard-guide')
    expect(result[0]).toBe('orchard-guide')
  })

  it('breaks score ties by popularity (rating count)', () => {
    const tied = [
      makeBook({ id: 'low', title: 'Tide', ratingCount: 5 }),
      makeBook({ id: 'high', title: 'Tide', ratingCount: 900 }),
    ]
    expect(searchBooks(tied, categories, 'tide').map((book) => book.id)).toEqual(['high', 'low'])
  })

  it('prefers an exact title over a partial title match', () => {
    const list = [makeBook({ id: 'partial', title: 'Salt and Sea' }), makeBook({ id: 'exact', title: 'Salt' })]
    expect(searchBooks(list, categories, 'salt').map((book) => book.id)).toEqual(['exact', 'partial'])
  })

  it('does not throw when a book references an unknown category', () => {
    const orphan = [makeBook({ id: 'o', title: 'Orphan', categoryId: 'cat-missing' })]
    expect(searchBooks(orphan, categories, 'orphan')).toHaveLength(1)
  })

  it('does not mutate its inputs', () => {
    const snapshot = books.map((book) => book.id)
    searchBooks(books, categories, 'the')
    expect(books.map((book) => book.id)).toEqual(snapshot)
  })

  it('treats regex characters as plain text', () => {
    expect(() => ids('.*(')).not.toThrow()
    expect(ids('[a-z]+')).toEqual([])
  })
})
