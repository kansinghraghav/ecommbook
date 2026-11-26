import type { CartItem } from '../types'

export const MIN_QUANTITY = 1
export const MAX_QUANTITY_PER_ITEM = 10

/** Matches the "Free shipping on orders over $35" promise on the homepage. */
export const FREE_SHIPPING_THRESHOLD_CENTS = 3500
export const SHIPPING_FLAT_RATE_CENTS = 499

export interface CartTotals {
  /** Total number of units across all lines. */
  itemCount: number
  subtotalCents: number
  shippingCents: number
  totalCents: number
  /** How much more to spend for free shipping; 0 once reached (or when the cart is empty). */
  amountToFreeShippingCents: number
}

/** The most of a book that can be held in the cart: stock on hand, capped by the per-order limit. 0 means unavailable. */
export function maxQuantityFor(stock: number): number {
  if (!Number.isFinite(stock)) return 0
  return Math.min(Math.max(Math.trunc(stock), 0), MAX_QUANTITY_PER_ITEM)
}

/**
 * Forces any number into a valid quantity: an integer from MIN_QUANTITY up to `max`
 * (itself capped at MAX_QUANTITY_PER_ITEM). NaN, Infinity and fractions are all handled.
 */
export function clampQuantity(quantity: number, max: number = MAX_QUANTITY_PER_ITEM): number {
  const upper = Number.isFinite(max)
    ? Math.max(MIN_QUANTITY, Math.min(Math.trunc(max), MAX_QUANTITY_PER_ITEM))
    : MAX_QUANTITY_PER_ITEM
  if (!Number.isFinite(quantity)) return MIN_QUANTITY
  return Math.min(Math.max(Math.trunc(quantity), MIN_QUANTITY), upper)
}

/** Derived from the items every time, never stored, so it cannot drift out of sync. */
export function calculateCartTotals(items: readonly CartItem[]): CartTotals {
  let itemCount = 0
  let subtotalCents = 0
  for (const item of items) {
    itemCount += item.quantity
    subtotalCents += item.priceCents * item.quantity
  }

  const qualifiesForFreeShipping = subtotalCents >= FREE_SHIPPING_THRESHOLD_CENTS
  const shippingCents = itemCount === 0 || qualifiesForFreeShipping ? 0 : SHIPPING_FLAT_RATE_CENTS

  return {
    itemCount,
    subtotalCents,
    shippingCents,
    totalCents: subtotalCents + shippingCents,
    amountToFreeShippingCents:
      itemCount === 0 ? 0 : Math.max(FREE_SHIPPING_THRESHOLD_CENTS - subtotalCents, 0),
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isText(value: unknown): value is string {
  return typeof value === 'string' && value.length > 0
}

function parseItem(raw: unknown): CartItem | null {
  if (!isRecord(raw)) return null
  const { bookId, slug, title, author, priceCents, quantity, maxQuantity, cover } = raw

  if (!isText(bookId) || !isText(slug) || !isText(title) || !isText(author)) return null
  if (typeof priceCents !== 'number' || !Number.isInteger(priceCents) || priceCents < 0) return null
  if (!isRecord(cover) || !isText(cover.background) || !isText(cover.foreground) || !isText(cover.accent)) return null

  const max = clampQuantity(typeof maxQuantity === 'number' ? maxQuantity : MAX_QUANTITY_PER_ITEM)
  return {
    bookId,
    slug,
    title,
    author,
    priceCents,
    maxQuantity: max,
    quantity: clampQuantity(typeof quantity === 'number' ? quantity : MIN_QUANTITY, max),
    cover: { background: cover.background, foreground: cover.foreground, accent: cover.accent },
  }
}

/**
 * Turns untrusted data (e.g. localStorage that was edited, corrupted or written by an
 * older version) into a valid cart. Bad lines are dropped, quantities are clamped
 * and duplicate books are merged.
 */
export function sanitizeCartItems(raw: unknown): CartItem[] {
  if (!Array.isArray(raw)) return []

  const byBook = new Map<string, CartItem>()
  for (const entry of raw) {
    const item = parseItem(entry)
    if (!item) continue
    const existing = byBook.get(item.bookId)
    byBook.set(
      item.bookId,
      existing ? { ...existing, quantity: clampQuantity(existing.quantity + item.quantity, existing.maxQuantity) } : item,
    )
  }
  return [...byBook.values()]
}
