import { describe, expect, it } from 'vitest'
import { makeCartItem } from '@/test/factories'
import {
  FREE_SHIPPING_THRESHOLD_CENTS,
  MAX_QUANTITY_PER_ITEM,
  SHIPPING_FLAT_RATE_CENTS,
  calculateCartTotals,
  clampQuantity,
  maxQuantityFor,
  sanitizeCartItems,
} from './cartRules'

describe('maxQuantityFor', () => {
  it('uses stock when it is below the per-order limit', () => {
    expect(maxQuantityFor(3)).toBe(3)
  })

  it('caps at the per-order limit', () => {
    expect(maxQuantityFor(500)).toBe(MAX_QUANTITY_PER_ITEM)
  })

  it.each([0, -4, Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY])('returns 0 (unavailable) for %s', (stock) => {
    expect(maxQuantityFor(stock)).toBe(0)
  })

  it('truncates fractional stock', () => {
    expect(maxQuantityFor(4.9)).toBe(4)
  })
})

describe('clampQuantity', () => {
  it('keeps valid quantities', () => {
    expect(clampQuantity(3, 10)).toBe(3)
  })

  it('raises anything below 1 to 1', () => {
    expect(clampQuantity(0)).toBe(1)
    expect(clampQuantity(-5)).toBe(1)
  })

  it('lowers anything above max to max', () => {
    expect(clampQuantity(99, 4)).toBe(4)
  })

  it('never exceeds the per-order limit even if max is larger', () => {
    expect(clampQuantity(50, 500)).toBe(MAX_QUANTITY_PER_ITEM)
  })

  it('treats a max below 1 as 1 so a held line stays purchasable', () => {
    expect(clampQuantity(5, 0)).toBe(1)
  })

  it.each([Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY])('maps non-finite quantity %s to 1', (value) => {
    expect(clampQuantity(value, 10)).toBe(1)
  })

  it('truncates fractions', () => {
    expect(clampQuantity(2.9, 10)).toBe(2)
  })

  it('falls back to the per-order limit when max is not finite', () => {
    expect(clampQuantity(7, Number.NaN)).toBe(7)
    expect(clampQuantity(70, Number.NaN)).toBe(MAX_QUANTITY_PER_ITEM)
  })
})

describe('calculateCartTotals', () => {
  it('returns zeros and no shipping for an empty cart', () => {
    expect(calculateCartTotals([])).toEqual({
      itemCount: 0,
      subtotalCents: 0,
      shippingCents: 0,
      totalCents: 0,
      amountToFreeShippingCents: 0,
    })
  })

  it('multiplies price by quantity and sums lines', () => {
    const totals = calculateCartTotals([
      makeCartItem({ bookId: 'a', priceCents: 1699, quantity: 2 }),
      makeCartItem({ bookId: 'b', priceCents: 999, quantity: 1 }),
    ])
    expect(totals.itemCount).toBe(3)
    expect(totals.subtotalCents).toBe(1699 * 2 + 999)
  })

  it('adds flat-rate shipping below the free-shipping threshold', () => {
    const totals = calculateCartTotals([makeCartItem({ priceCents: 1000, quantity: 1 })])
    expect(totals.shippingCents).toBe(SHIPPING_FLAT_RATE_CENTS)
    expect(totals.totalCents).toBe(1000 + SHIPPING_FLAT_RATE_CENTS)
    expect(totals.amountToFreeShippingCents).toBe(FREE_SHIPPING_THRESHOLD_CENTS - 1000)
  })

  it('is free exactly at the threshold (boundary)', () => {
    const totals = calculateCartTotals([makeCartItem({ priceCents: FREE_SHIPPING_THRESHOLD_CENTS, quantity: 1 })])
    expect(totals.shippingCents).toBe(0)
    expect(totals.amountToFreeShippingCents).toBe(0)
    expect(totals.totalCents).toBe(FREE_SHIPPING_THRESHOLD_CENTS)
  })

  it('charges shipping one cent below the threshold (boundary)', () => {
    const totals = calculateCartTotals([makeCartItem({ priceCents: FREE_SHIPPING_THRESHOLD_CENTS - 1, quantity: 1 })])
    expect(totals.shippingCents).toBe(SHIPPING_FLAT_RATE_CENTS)
    expect(totals.amountToFreeShippingCents).toBe(1)
  })

  it('stays an exact integer for many cent-priced items (no float drift)', () => {
    const totals = calculateCartTotals([makeCartItem({ priceCents: 1099, quantity: 10 }), makeCartItem({ bookId: 'b', priceCents: 1, quantity: 3 })])
    expect(totals.subtotalCents).toBe(10993)
    expect(Number.isInteger(totals.totalCents)).toBe(true)
  })
})

describe('sanitizeCartItems', () => {
  it('returns [] for non-array input', () => {
    for (const input of [null, undefined, 'x', 42, {}, { items: [] }]) {
      expect(sanitizeCartItems(input)).toEqual([])
    }
  })

  it('keeps a valid item unchanged', () => {
    const item = makeCartItem({ quantity: 2 })
    expect(sanitizeCartItems([item])).toEqual([item])
  })

  it('drops lines missing required text fields', () => {
    const bad = [{ ...makeCartItem(), bookId: '' }, { ...makeCartItem(), title: undefined }, { ...makeCartItem(), slug: 5 }]
    expect(sanitizeCartItems(bad)).toEqual([])
  })

  it('drops lines with an invalid price', () => {
    const bad = [
      { ...makeCartItem(), priceCents: 19.99 },
      { ...makeCartItem(), priceCents: -1 },
      { ...makeCartItem(), priceCents: '1500' },
      { ...makeCartItem(), priceCents: Number.NaN },
    ]
    expect(sanitizeCartItems(bad)).toEqual([])
  })

  it('drops lines with a malformed cover theme', () => {
    expect(sanitizeCartItems([{ ...makeCartItem(), cover: null }, { ...makeCartItem(), cover: { background: '#000' } }])).toEqual([])
  })

  it('drops non-object entries but keeps the valid ones', () => {
    const good = makeCartItem()
    expect(sanitizeCartItems([null, 'x', 5, [], good])).toEqual([good])
  })

  it('clamps out-of-range quantities and max quantities', () => {
    const [item] = sanitizeCartItems([{ ...makeCartItem(), quantity: 999, maxQuantity: 4 }])
    expect(item?.maxQuantity).toBe(4)
    expect(item?.quantity).toBe(4)

    const [item2] = sanitizeCartItems([{ ...makeCartItem(), quantity: -3, maxQuantity: 'lots' }])
    expect(item2?.quantity).toBe(1)
    expect(item2?.maxQuantity).toBe(MAX_QUANTITY_PER_ITEM)
  })

  it('merges duplicate books and respects the max', () => {
    const result = sanitizeCartItems([
      makeCartItem({ quantity: 6, maxQuantity: 8 }),
      makeCartItem({ quantity: 6, maxQuantity: 8 }),
    ])
    expect(result).toHaveLength(1)
    expect(result[0]?.quantity).toBe(8)
  })
})
