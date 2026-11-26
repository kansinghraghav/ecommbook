export interface CartItem {
  bookId: string
  slug: string
  title: string
  author: string
  /** Unit price in integer cents, captured when the book was added. */
  priceCents: number
  quantity: number
  /** Highest quantity the shopper may hold: the lesser of stock and the per-order limit. */
  maxQuantity: number
  cover: {
    background: string
    foreground: string
    accent: string
  }
}

export type CartBookInput = Omit<CartItem, 'quantity' | 'maxQuantity'> & { stock: number }
