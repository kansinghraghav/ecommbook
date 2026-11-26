import { BookCard } from './BookCard'
import { BookCardSkeleton } from './BookGrid'
import type { Book } from '../types'

const itemClasses = 'w-[44%] shrink-0 snap-start sm:w-[30%] lg:w-[23%] xl:w-[18.5%]'

/**
 * Horizontal scroll-snap carousel. Uses native scrolling (touch, wheel, keyboard)
 * instead of JS-driven sliding, which keeps it accessible and dependency-free.
 */
export function BookCarousel({ books, label }: { books: Book[]; label: string }) {
  return (
    <div
      role="region"
      aria-label={label}
      // Scrollable regions must be keyboard-focusable so they can be scrolled without a mouse.
      // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className="scrollbar-none -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth px-4 pb-4 sm:-mx-6 sm:gap-4 sm:px-6 lg:-mx-8 lg:gap-6 lg:px-8"
    >
      {books.map((book) => (
        <div key={book.id} className={itemClasses}>
          <BookCard book={book} />
        </div>
      ))}
    </div>
  )
}

export function BookCarouselSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading books"
      className="scrollbar-none -mx-4 flex gap-3 overflow-hidden px-4 sm:-mx-6 sm:gap-4 sm:px-6 lg:-mx-8 lg:gap-6 lg:px-8"
    >
      {Array.from({ length: 5 }, (_, index) => (
        <div key={index} className={itemClasses}>
          <BookCardSkeleton />
        </div>
      ))}
    </div>
  )
}
