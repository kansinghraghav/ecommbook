import { Link } from 'react-router-dom'
import { AddToCartButton } from '@/features/cart'
import type { Book } from '@/features/books'
import { BookCover } from '@/shared/components/ui/BookCover'
import { Price } from '@/shared/components/ui/Price'
import { Rating } from '@/shared/components/ui/Rating'

/** Ranked best-seller list with large numerals. Ordered list conveys rank semantically. */
export function BestsellerList({ books }: { books: Book[] }) {
  return (
    <ol className="grid gap-3 lg:grid-cols-2 lg:gap-4">
      {books.map((book, index) => (
        <li
          key={book.id}
          className="relative flex items-center gap-4 rounded-xl border border-line bg-surface p-3 transition-shadow duration-200 focus-within:shadow-raised hover:shadow-raised sm:p-4"
        >
          <span aria-hidden="true" className="w-9 shrink-0 text-center font-serif text-4xl font-semibold text-accent">
            {index + 1}
          </span>
          <div className="w-16 shrink-0 sm:w-20">
            <BookCover title={book.title} author={book.author} theme={book.cover} decorative />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="line-clamp-2 font-semibold text-ink">
              <Link
                to={`/books/${book.slug}`}
                className="after:absolute after:inset-0 after:rounded-xl after:content-[''] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-focus"
              >
                <span className="sr-only">Number {index + 1}: </span>
                {book.title}
              </Link>
            </h3>
            <p className="line-clamp-1 text-sm text-ink-muted">{book.author}</p>
            <Rating value={book.rating} className="mt-1" />
            <Price cents={book.priceCents} originalCents={book.originalPriceCents} className="mt-1" />
          </div>
          <div className="relative z-10 hidden sm:block">
            <AddToCartButton book={book} variant="secondary" />
          </div>
        </li>
      ))}
    </ol>
  )
}
