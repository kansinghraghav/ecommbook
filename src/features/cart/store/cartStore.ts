import { create } from 'zustand'
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware'
import type { CartBookInput, CartItem } from '../types'
import { clampQuantity, maxQuantityFor, sanitizeCartItems } from '../lib/cartRules'

export const CART_STORAGE_KEY = 'booknest-cart'

/**
 * localStorage can throw (quota exceeded, Safari private mode, blocked storage). Persisting is
 * best effort: if it fails the cart keeps working in memory instead of crashing the click handler.
 */
const safeStorage: StateStorage = {
  getItem: (name) => {
    try {
      return window.localStorage.getItem(name)
    } catch {
      return null
    }
  },
  setItem: (name, value) => {
    try {
      window.localStorage.setItem(name, value)
    } catch {
      // Ignored on purpose: see above.
    }
  },
  removeItem: (name) => {
    try {
      window.localStorage.removeItem(name)
    } catch {
      // Ignored on purpose: see above.
    }
  },
}

interface CartState {
  items: CartItem[]
  addItem: (book: CartBookInput, quantity?: number) => void
  removeItem: (bookId: string) => void
  /** Sets an exact quantity. Out-of-range or non-numeric values are clamped, never stored as-is. */
  updateQuantity: (bookId: string, quantity: number) => void
  clearCart: () => void
}

/**
 * The single source of truth for the cart. Every page and component reads from this
 * store, so the header badge, book cards and cart page can never disagree.
 */
export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],

      addItem: ({ stock, ...book }, quantity = 1) =>
        set((state) => {
          const maxQuantity = maxQuantityFor(stock)
          if (maxQuantity < 1) return state

          const existing = state.items.find((item) => item.bookId === book.bookId)
          if (existing) {
            return {
              items: state.items.map((item) =>
                item.bookId === book.bookId
                  ? { ...item, quantity: clampQuantity(item.quantity + quantity, item.maxQuantity) }
                  : item,
              ),
            }
          }
          return { items: [...state.items, { ...book, maxQuantity, quantity: clampQuantity(quantity, maxQuantity) }] }
        }),

      removeItem: (bookId) => set((state) => ({ items: state.items.filter((item) => item.bookId !== bookId) })),

      updateQuantity: (bookId, quantity) =>
        set((state) => ({
          items: state.items.map((item) =>
            item.bookId === bookId ? { ...item, quantity: clampQuantity(quantity, item.maxQuantity) } : item,
          ),
        })),

      clearCart: () => set({ items: [] }),
    }),
    {
      name: CART_STORAGE_KEY,
      storage: createJSONStorage(() => safeStorage),
      version: 1,
      partialize: (state) => ({ items: state.items }),
      // Never trust what comes out of localStorage: validate and repair it on load.
      merge: (persisted, current) => ({
        ...current,
        items: sanitizeCartItems((persisted as { items?: unknown } | null | undefined)?.items),
      }),
    },
  ),
)

// Keep several open tabs consistent: when another tab changes the cart, reload it here.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key === CART_STORAGE_KEY) void useCartStore.persist.rehydrate()
  })
}
