import { describe, expect, it } from 'vitest'
import { makeBook } from '@/test/factories'
import { DEFAULT_SORT, filterBooks, parseSortKey, sortBooks } from './catalog'
import { discountPercent } from './discount'
import { rankRelatedBooks } from './related'

describe('parseSortKey', () => {
  it('accepts every valid key', () => {
    for (const key of ['popularity', 'rating', 'price-asc', 'price-desc', 'newest'] as const) {
      expect(parseSortKey(key)).toBe(key)
    }
  })

  it('falls back to the default for null, empty or unknown values', () => {
    expect(parseSortKey(null)).toBe(DEFAULT_SORT)
    expect(parseSortKey('')).toBe(DEFAULT_SORT)
    expect(parseSortKey('cheapest')).toBe(DEFAULT_SORT)
    expect(parseSortKey('__proto__')).toBe(DEFAULT_SORT)
  })
})

describe('sortBooks', () => {
  const books = [
    makeBook({ id: 'a', priceCents: 2000, rating: 4.0, ratingCount: 50, publishedYear: 2020 }),
    makeBook({ id: 'b', priceCents: 1000, rating: 4.8, ratingCount: 10, publishedYear: 2022 }),
    makeBook({ id: 'c', priceCents: 3000, rating: 4.8, ratingCount: 900, publishedYear: 2021, isNew: true }),
  ]
  const order = (sort: Parameters<typeof sortBooks>[1]) => sortBooks(books, sort).map((book) => book.id)

  it('sorts by popularity (rating count)', () => expect(order('popularity')).toEqual(['c', 'a', 'b']))
  it('sorts by rating, then by rating count', () => expect(order('rating')).toEqual(['c', 'b', 'a']))
  it('sorts by price ascending', () => expect(order('price-asc')).toEqual(['b', 'a', 'c']))
  it('sorts by price descending', () => expect(order('price-desc')).toEqual(['c', 'a', 'b']))
  it('puts new books first, then newest year', () => expect(order('newest')).toEqual(['c', 'b', 'a']))

  it('returns a new array and never mutates the input', () => {
    const before = books.map((book) => book.id)
    const result = sortBooks(books, 'price-asc')
    expect(result).not.toBe(books)
    expect(books.map((book) => book.id)).toEqual(before)
  })

  it('handles an empty list', () => expect(sortBooks([], 'rating')).toEqual([]))
})

describe('filterBooks', () => {
  const books = [
    makeBook({ id: 'lit', categoryId: 'cat-fiction', genres: ['Literary'] }),
    makeBook({ id: 'hist', categoryId: 'cat-fiction', genres: ['Historical', 'Romance'] }),
    makeBook({ id: 'crime', categoryId: 'cat-mystery', genres: ['Crime'] }),
  ]
  const ids = (filters: Parameters<typeof filterBooks>[1]) => filterBooks(books, filters).map((book) => book.id)

  it('returns everything with no filters', () => expect(ids({ genres: [] })).toEqual(['lit', 'hist', 'crime']))
  it('filters by category', () => expect(ids({ categoryId: 'cat-fiction', genres: [] })).toEqual(['lit', 'hist']))
  it('matches ANY selected genre', () => expect(ids({ genres: ['Literary', 'Crime'] })).toEqual(['lit', 'crime']))
  it('matches a genre in a multi-genre book', () => expect(ids({ genres: ['Romance'] })).toEqual(['hist']))
  it('combines category and genre with AND', () => {
    expect(ids({ categoryId: 'cat-fiction', genres: ['Crime'] })).toEqual([])
    expect(ids({ categoryId: 'cat-fiction', genres: ['Historical'] })).toEqual(['hist'])
  })
  it('returns nothing for an unknown category', () => expect(ids({ categoryId: 'nope', genres: [] })).toEqual([]))
})

describe('discountPercent', () => {
  it('is null when not on sale', () => {
    expect(discountPercent({ priceCents: 1000 })).toBeNull()
    expect(discountPercent({ priceCents: 1000, originalPriceCents: 1000 })).toBeNull()
    expect(discountPercent({ priceCents: 1200, originalPriceCents: 1000 })).toBeNull()
    expect(discountPercent({ priceCents: 1000, originalPriceCents: 0 })).toBeNull()
  })

  it('rounds to a whole percent', () => {
    expect(discountPercent({ priceCents: 800, originalPriceCents: 1000 })).toBe(20)
    expect(discountPercent({ priceCents: 666, originalPriceCents: 1000 })).toBe(33)
  })
})

describe('rankRelatedBooks', () => {
  const current = makeBook({ id: 'current', categoryId: 'cat-fiction', genres: ['Literary', 'Historical'] })
  const sameCatTwoGenres = makeBook({ id: 'same-2', categoryId: 'cat-fiction', genres: ['Literary', 'Historical'], rating: 3.0 })
  const sameCatOneGenre = makeBook({ id: 'same-1', categoryId: 'cat-fiction', genres: ['Literary'], rating: 5.0 })
  const sameCatNoGenre = makeBook({ id: 'same-0', categoryId: 'cat-fiction', genres: ['Romance'], rating: 4.9 })
  const otherCatSharedGenre = makeBook({ id: 'other-shared', categoryId: 'cat-mystery', genres: ['Literary'] })
  const unrelated = makeBook({ id: 'unrelated', categoryId: 'cat-kids', genres: ['Picture Book'] })
  const all = [unrelated, otherCatSharedGenre, sameCatNoGenre, sameCatOneGenre, sameCatTwoGenres, current]

  it('never includes the book itself and excludes unrelated books', () => {
    const ids = rankRelatedBooks(current, all).map((book) => book.id)
    expect(ids).not.toContain('current')
    expect(ids).not.toContain('unrelated')
  })

  it('ranks same category first, then shared genres, then rating', () => {
    expect(rankRelatedBooks(current, all).map((book) => book.id)).toEqual(['same-2', 'same-1', 'same-0', 'other-shared'])
  })

  it('applies the limit, including 0 and negative values', () => {
    expect(rankRelatedBooks(current, all, 2)).toHaveLength(2)
    expect(rankRelatedBooks(current, all, 0)).toEqual([])
    expect(rankRelatedBooks(current, all, -3)).toEqual([])
  })

  it('returns [] when there are no candidates or only the book itself', () => {
    expect(rankRelatedBooks(current, [])).toEqual([])
    expect(rankRelatedBooks(current, [current])).toEqual([])
  })

  it('does not mutate the candidates array', () => {
    const copy = [...all]
    rankRelatedBooks(current, all)
    expect(all).toEqual(copy)
  })
})
