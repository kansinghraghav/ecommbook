import { useRelatedBooks } from '../hooks/useBooks'
import type { Book } from '../types'
import { BookCarousel, BookCarouselSkeleton } from './BookCarousel'

/**
 * "You may also like" carousel. Renders nothing when there is nothing related
 * (or the request fails), because it is supplementary to the page.
 */
export function RelatedBooks({ book }: { book: Book }) {
  const { status, data } = useRelatedBooks(book, 8)

  if (status === 'error' || (status === 'success' && data.length === 0)) return null

  return (
    <section aria-labelledby="related-books" className="mt-14 border-t border-line pt-10 lg:mt-20">
      <h2 id="related-books" className="mb-6 text-2xl sm:text-3xl">
        You may also like
      </h2>
      {status === 'loading' ? <BookCarouselSkeleton /> : <BookCarousel books={data} label="Related books" />}
    </section>
  )
}
