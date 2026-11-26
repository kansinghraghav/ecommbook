import { Badge } from '@/shared/components/ui/Badge'
import { discountPercent } from '../lib/discount'
import type { Book } from '../types'

/** Bestseller / New / discount badges. Renders only those that apply; the caller controls layout. */
export function BookBadges({ book }: { book: Book }) {
  const discount = discountPercent(book)

  return (
    <>
      {book.bestsellerRank !== undefined && book.bestsellerRank <= 3 && <Badge tone="primary">Bestseller</Badge>}
      {book.isNew && <Badge tone="accent">New</Badge>}
      {discount !== null && <Badge tone="neutral">−{discount}%</Badge>}
    </>
  )
}
