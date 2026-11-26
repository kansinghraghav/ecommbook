import { memo } from 'react'
import { Link } from 'react-router-dom'
import { AddToCartButton } from '@/features/cart'
import { Badge } from '@/shared/components/ui/Badge'
import { BookCover } from '@/shared/components/ui/BookCover'
import { Price } from '@/shared/components/ui/Price'
import { Rating } from '@/shared/components/ui/Rating'
import { cn } from '@/shared/lib/cn'
import { discountPercent } from '../lib/discount'
import type { Book } from '../types'

export interface BookCardProps {
  book: Book
  className?: string
}

/**
 * Book card. The title link is stretched over the whole card (via ::after) so the
 * card is one click target, while "Add to cart" stays a separate focusable button.
 */
function BookCardBase({ book, className }: BookCardProps) {
  const discount = discountPercent(book)

  return (
    <article
      className={cn(
        'group relative flex h-full flex-col rounded-xl border border-line bg-surface p-3 transition-shadow duration-200 hover:shadow-raised focus-within:shadow-raised sm:p-4',
        className,
      )}
    >
      <div className="relative">
        <BookCover title={book.title} author={book.author} theme={book.cover} decorative />
        <div className="absolute top-2 left-2 flex flex-col items-start gap-1">
          {book.bestsellerRank && book.bestsellerRank <= 3 && <Badge tone="primary">Bestseller</Badge>}
          {book.isNew && <Badge tone="accent">New</Badge>}
          {discount !== null && <Badge tone="neutral">−{discount}%</Badge>}
        </div>
      </div>

      <div className="mt-3 flex flex-1 flex-col">
        <h3 className="line-clamp-2 min-h-[2.75rem] text-base leading-snug font-semibold text-ink">
          <Link
            to={`/books/${book.slug}`}
            className="after:absolute after:inset-0 after:rounded-xl after:content-[''] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-focus"
          >
            {book.title}
          </Link>
        </h3>
        <p className="mt-0.5 line-clamp-1 text-sm text-ink-muted">{book.author}</p>
        <Rating value={book.rating} count={book.ratingCount} className="mt-2" />
        <Price cents={book.priceCents} originalCents={book.originalPriceCents} className="mt-2 text-lg" />
      </div>

      {/* Sits above the stretched link so it remains independently clickable. */}
      <div className="relative z-10 mt-3">
        <AddToCartButton book={book} fullWidth variant="secondary" />
      </div>
    </article>
  )
}

export const BookCard = memo(BookCardBase)
