import { useMemo } from 'react'
import { calculateCartTotals, type CartTotals } from '../lib/cartRules'
import { useCartStore } from './cartStore'

// Selectors return primitives or the stable `items` array so components only
// re-render when what they display actually changes.
export const useCartItems = () => useCartStore((state) => state.items)

export const useCartItemCount = (): number =>
  useCartStore((state) => state.items.reduce((total, item) => total + item.quantity, 0))

export const useCartItemQuantity = (bookId: string): number =>
  useCartStore((state) => state.items.find((item) => item.bookId === bookId)?.quantity ?? 0)

/** Subtotal, shipping and total, recalculated whenever the items change. */
export function useCartTotals(): CartTotals {
  const items = useCartItems()
  return useMemo(() => calculateCartTotals(items), [items])
}
