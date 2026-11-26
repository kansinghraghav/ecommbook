import { beforeEach, describe, expect, it, vi } from 'vitest'
import { makeBook } from '@/test/factories'
import { CART_STORAGE_KEY, useCartStore } from './cartStore'
import type { CartBookInput } from '../types'

const input = (overrides: Partial<CartBookInput> = {}): CartBookInput => {
  const book = makeBook()
  return {
    bookId: book.id,
    slug: book.slug,
    title: book.title,
    author: book.author,
    priceCents: book.priceCents,
    cover: book.cover,
    stock: 20,
    ...overrides,
  }
}

const items = () => useCartStore.getState().items
const actions = () => useCartStore.getState()
const stored = () => JSON.parse(window.localStorage.getItem(CART_STORAGE_KEY) ?? 'null')

beforeEach(() => {
  useCartStore.setState({ items: [] })
  window.localStorage.clear()
})

describe('addItem', () => {
  it('adds a new line with quantity 1 by default', () => {
    actions().addItem(input())
    expect(items()).toHaveLength(1)
    expect(items()[0]).toMatchObject({ bookId: 'book-1', quantity: 1, maxQuantity: 10 })
  })

  it('does not store the stock field on the cart line', () => {
    actions().addItem(input())
    expect(items()[0]).not.toHaveProperty('stock')
  })

  it('adds the requested quantity', () => {
    actions().addItem(input(), 3)
    expect(items()[0]?.quantity).toBe(3)
  })

  it('increases quantity when the same book is added again (one line per book)', () => {
    actions().addItem(input(), 2)
    actions().addItem(input(), 3)
    expect(items()).toHaveLength(1)
    expect(items()[0]?.quantity).toBe(5)
  })

  it('caps at the per-order limit of 10', () => {
    actions().addItem(input(), 8)
    actions().addItem(input(), 8)
    expect(items()[0]?.quantity).toBe(10)
  })

  it('caps at stock when stock is below the limit', () => {
    actions().addItem(input({ stock: 3 }), 99)
    expect(items()[0]).toMatchObject({ quantity: 3, maxQuantity: 3 })
  })

  it('ignores out-of-stock books', () => {
    actions().addItem(input({ stock: 0 }))
    expect(items()).toEqual([])
  })

  it.each([0, -2, Number.NaN, 2.7])('clamps a bad quantity (%s) into a valid one', (quantity) => {
    actions().addItem(input(), quantity)
    expect(items()[0]?.quantity).toBeGreaterThanOrEqual(1)
    expect(Number.isInteger(items()[0]?.quantity)).toBe(true)
  })

  it('keeps separate lines for different books', () => {
    actions().addItem(input({ bookId: 'a' }))
    actions().addItem(input({ bookId: 'b' }))
    expect(items().map((item) => item.bookId)).toEqual(['a', 'b'])
  })
})

describe('updateQuantity', () => {
  it('sets an exact quantity', () => {
    actions().addItem(input())
    actions().updateQuantity('book-1', 7)
    expect(items()[0]?.quantity).toBe(7)
  })

  it('clamps to the line max and to a minimum of 1 (never removes the line)', () => {
    actions().addItem(input({ stock: 4 }))
    actions().updateQuantity('book-1', 50)
    expect(items()[0]?.quantity).toBe(4)
    actions().updateQuantity('book-1', 0)
    expect(items()[0]?.quantity).toBe(1)
    actions().updateQuantity('book-1', Number.NaN)
    expect(items()[0]?.quantity).toBe(1)
  })

  it('does nothing for an unknown book', () => {
    actions().addItem(input())
    actions().updateQuantity('missing', 5)
    expect(items()[0]?.quantity).toBe(1)
  })
})

describe('removeItem / clearCart', () => {
  it('removes only the given line', () => {
    actions().addItem(input({ bookId: 'a' }))
    actions().addItem(input({ bookId: 'b' }))
    actions().removeItem('a')
    expect(items().map((item) => item.bookId)).toEqual(['b'])
  })

  it('removing an unknown book is a no-op', () => {
    actions().addItem(input())
    actions().removeItem('missing')
    expect(items()).toHaveLength(1)
  })

  it('clearCart empties everything', () => {
    actions().addItem(input({ bookId: 'a' }))
    actions().addItem(input({ bookId: 'b' }))
    actions().clearCart()
    expect(items()).toEqual([])
  })
})

describe('persistence', () => {
  it('writes the cart to localStorage under the documented key', () => {
    actions().addItem(input(), 2)
    expect(stored().state.items[0]).toMatchObject({ bookId: 'book-1', quantity: 2 })
    expect(stored().version).toBe(1)
  })

  it('persists only items, not functions', () => {
    actions().addItem(input())
    expect(Object.keys(stored().state)).toEqual(['items'])
  })

  it('restores a saved cart on rehydrate', async () => {
    window.localStorage.setItem(
      CART_STORAGE_KEY,
      JSON.stringify({ state: { items: [{ ...items(), bookId: 'x', slug: 'x', title: 'X', author: 'Y', priceCents: 500, quantity: 2, maxQuantity: 5, cover: makeBook().cover }] }, version: 1 }),
    )
    await useCartStore.persist.rehydrate()
    expect(items()).toHaveLength(1)
    expect(items()[0]).toMatchObject({ bookId: 'x', quantity: 2 })
  })

  it('repairs tampered storage: drops bad lines and clamps quantities', async () => {
    const good = { bookId: 'g', slug: 'g', title: 'G', author: 'A', priceCents: 100, quantity: 999, maxQuantity: 3, cover: makeBook().cover }
    window.localStorage.setItem(
      CART_STORAGE_KEY,
      JSON.stringify({ state: { items: [good, { bookId: 'bad', priceCents: 'free' }, null] }, version: 1 }),
    )
    await useCartStore.persist.rehydrate()
    expect(items()).toHaveLength(1)
    expect(items()[0]?.quantity).toBe(3)
  })

  it('survives corrupt JSON in storage', async () => {
    window.localStorage.setItem(CART_STORAGE_KEY, '{not json')
    await expect(useCartStore.persist.rehydrate()).resolves.not.toThrow()
    expect(items()).toEqual([])
  })

  it('keeps working in memory when localStorage throws (quota / blocked storage)', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('quota', 'QuotaExceededError')
    })
    expect(() => actions().addItem(input(), 2)).not.toThrow()
    expect(items()[0]?.quantity).toBe(2)
    expect(() => actions().clearCart()).not.toThrow()
  })

  it('does not throw when localStorage cannot be read', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('denied', 'SecurityError')
    })
    await expect(useCartStore.persist.rehydrate()).resolves.not.toThrow()
  })
})
