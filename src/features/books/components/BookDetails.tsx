import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AddToCartButton, maxQuantityFor, useCartItemQuantity } from '@/features/cart'
import { Badge } from '@/shared/components/ui/Badge'
import { BookCover } from '@/shared/components/ui/BookCover'
import { Price } from '@/shared/components/ui/Price'
import { QuantityStepper } from '@/shared/components/ui/QuantityStepper'
import { Rating } from '@/shared/components/ui/Rating'
import { cn } from '@/shared/lib/cn'
import { discountPercent } from '../lib/discount'
import type { Book } from '../types'

export interface BookDetailsProps {
  book: Book
  /** Resolved by the page (categories live in another feature). Omitted when unavailable. */
  category?: { name: string; slug: string }
}

const chipBase = 'inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-medium transition-colors'
const chipNeutral = 'border-line bg-surface text-ink hover:bg-sand'
const chipPrimary = 'border-primary bg-primary text-white hover:bg-primary-hover'

function StockNote({ stock }: { stock: number }) {
  if (stock < 1) return <p className="text-sm font-medium text-danger">Out of stock</p>
  if (stock <= 5) return <p className="text-sm font-medium text-accent">Only {stock} left in stock</p>
  return <p className="text-sm font-medium text-success">In stock</p>
}

/**
 * Presentational book details view. Mobile order: cover, title and author, rating, price,
 * add to cart, description, details. From `lg` the cover is sticky beside the content.
 */
export function BookDetails({ book, category }: BookDetailsProps) {
  const inCart = useCartItemQuantity(book.id)
  const [requested, setRequested] = useState(1)
  const purchaseRef = useRef<HTMLDivElement>(null)
  const [purchaseVisible, setPurchaseVisible] = useState(true)

  // Remaining capacity shrinks as copies are added, so the chosen quantity is derived, not synced via an effect.
  const remaining = Math.max(maxQuantityFor(book.stock) - inCart, 0)
  const quantity = Math.min(Math.max(requested, 1), Math.max(remaining, 1))
  const discount = discountPercent(book)

  // On small screens a sticky bar appears once the inline add-to-cart scrolls out of view.
  useEffect(() => {
    const target = purchaseRef.current
    if (!target || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(([entry]) => setPurchaseVisible(entry?.isIntersecting ?? true))
    observer.observe(target)
    return () => observer.disconnect()
  }, [])

  const genreLink = (genre: string) =>
    category ? `/category/${category.slug}?${new URLSearchParams({ genre }).toString()}` : null

  return (
    <article className="lg:grid lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:items-start lg:gap-14">
      <div className="mx-auto w-full max-w-[16rem] sm:max-w-[18rem] lg:sticky lg:top-24 lg:max-w-none">
        <BookCover title={book.title} author={book.author} theme={book.cover} className="shadow-raised" />
      </div>

      <div className="mt-8 min-w-0 lg:mt-0">
        <div className="flex flex-wrap gap-1.5">
          {book.bestsellerRank && book.bestsellerRank <= 3 && <Badge tone="primary">Bestseller</Badge>}
          {book.isNew && <Badge tone="accent">New</Badge>}
          {discount !== null && <Badge tone="neutral">−{discount}%</Badge>}
        </div>

        <h1 className="mt-3 text-3xl leading-tight text-balance sm:text-4xl lg:text-[2.75rem]">{book.title}</h1>
        <p className="mt-1 flex items-center gap-1.5 text-lg text-ink-muted">
          by{' '}
          <Link
            to={`/search?${new URLSearchParams({ q: book.author }).toString()}`}
            className="inline-flex min-h-11 items-center font-medium text-ink underline underline-offset-4 hover:text-accent"
          >
            {book.author}
          </Link>
        </p>

        <Rating value={book.rating} count={book.ratingCount} className="mt-4 text-base" />

        <Price cents={book.priceCents} originalCents={book.originalPriceCents} className="mt-4 text-3xl" />
        <div className="mt-2">
          <StockNote stock={book.stock} />
        </div>

        <div ref={purchaseRef} className="mt-6 flex flex-wrap items-center gap-3">
          {remaining > 0 && (
            <QuantityStepper value={quantity} max={remaining} onChange={setRequested} label={book.title} />
          )}
          <AddToCartButton book={book} size="lg" quantity={quantity} className="flex-1 sm:max-w-xs sm:flex-none sm:px-10" />
        </div>
        {inCart > 0 && (
          <p className="mt-3 text-sm text-ink-muted">
            {inCart} in your cart.{' '}
            <Link to="/cart" className="font-semibold text-accent underline-offset-4 hover:underline">
              View cart
            </Link>
          </p>
        )}

        <section aria-labelledby="book-description" className="mt-10 border-t border-line pt-8">
          <h2 id="book-description" className="text-xl">
            About this book
          </h2>
          <p className="mt-3 max-w-prose leading-relaxed text-ink">{book.description}</p>
        </section>

        <section aria-labelledby="book-categories" className="mt-8">
          <h2 id="book-categories" className="text-xl">
            Category and genres
          </h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {category && (
              <li>
                <Link
                  to={`/category/${category.slug}`}
                  className={cn(chipBase, chipPrimary)}
                >
                  {category.name}
                </Link>
              </li>
            )}
            {book.genres.map((genre) => {
              const to = genreLink(genre)
              return (
                <li key={genre}>
                  {to ? (
                    <Link to={to} className={cn(chipBase, chipNeutral)}>
                      {genre}
                    </Link>
                  ) : (
                    <span className={cn(chipBase, 'border-line bg-surface text-ink')}>{genre}</span>
                  )}
                </li>
              )
            })}
          </ul>
        </section>

        <section aria-labelledby="book-facts" className="mt-8">
          <h2 id="book-facts" className="text-xl">
            Details
          </h2>
          <dl className="mt-3 grid max-w-md grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
            <dt className="text-ink-muted">Author</dt>
            <dd>{book.author}</dd>
            <dt className="text-ink-muted">Published</dt>
            <dd>{book.publishedYear}</dd>
            <dt className="text-ink-muted">Pages</dt>
            <dd>{book.pageCount.toLocaleString('en-US')}</dd>
            <dt className="text-ink-muted">ISBN</dt>
            <dd className="tabular-nums">{book.isbn}</dd>
          </dl>
        </section>
      </div>

      {!purchaseVisible && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
          <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3 sm:px-6">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm text-ink-muted">{book.title}</p>
              <Price cents={book.priceCents} originalCents={book.originalPriceCents} className="text-lg" />
            </div>
            <AddToCartButton book={book} size="md" quantity={quantity} />
          </div>
        </div>
      )}
    </article>
  )
}
