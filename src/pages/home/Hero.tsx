import { Link } from 'react-router-dom'
import { buttonStyles } from '@/shared/components/ui/Button'
import { BookCover } from '@/shared/components/ui/BookCover'
import { Container } from '@/shared/components/ui/Container'
import type { Book } from '@/features/books'

/** Static hero (no auto-rotation, per the approved design). Covers are decorative. */
export function Hero({ showcase }: { showcase: Book[] }) {
  const covers = showcase.slice(0, 3)

  return (
    <section aria-labelledby="hero-heading" className="bg-primary text-white">
      <Container className="grid items-center gap-10 py-12 md:grid-cols-2 lg:py-20">
        <div>
          <p className="text-sm font-semibold tracking-widest text-[#E8B07A] uppercase">New season picks</p>
          <h1 id="hero-heading" className="mt-3 text-4xl text-balance sm:text-5xl lg:text-6xl">
            Find your next favourite book.
          </h1>
          <p className="mt-4 max-w-lg text-lg text-white/80">
            Hand-picked stories, big ideas and quiet classics, delivered to your door.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link to="/books?sort=newest" className={buttonStyles({ variant: 'inverse', size: 'lg' })}>
              Shop new arrivals
            </Link>
            <Link
              to="/books"
              className={buttonStyles({
                variant: 'ghost',
                size: 'lg',
                className: 'border border-white/40 text-white hover:bg-white/10',
              })}
            >
              Browse categories
            </Link>
          </div>
        </div>

        {covers.length > 0 && (
          <div aria-hidden="true" className="mx-auto flex w-full max-w-md items-end justify-center">
            {covers.map((book, index) => (
              <div
                key={book.id}
                className="w-1/3 shadow-overlay"
                style={{
                  transform: `translateY(${index === 1 ? '-1.5rem' : '0'}) rotate(${(index - 1) * 5}deg)`,
                  marginLeft: index === 0 ? 0 : '-4%',
                  zIndex: index === 1 ? 2 : 1,
                }}
              >
                <BookCover title={book.title} author={book.author} theme={book.cover} decorative />
              </div>
            ))}
          </div>
        )}
      </Container>
    </section>
  )
}
