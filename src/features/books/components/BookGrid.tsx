import { BookCard } from './BookCard'
import { Skeleton } from '@/shared/components/ui/Skeleton'
import { cn } from '@/shared/lib/cn'
import type { Book } from '../types'

/**
 * `wide` fills the full container (up to 5 columns).
 * `sidebar` is for pages that show a filter sidebar from `lg`, so it caps at 4 columns.
 * Class names are written out in full so Tailwind can detect them.
 */
export type BookGridLayout = 'wide' | 'sidebar'

const gridClasses: Record<BookGridLayout, string> = {
  wide: 'grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 lg:gap-6 xl:grid-cols-5',
  sidebar: 'grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:gap-6 xl:grid-cols-4',
}

interface BookGridProps {
  books: Book[]
  layout?: BookGridLayout
  className?: string
}

export function BookGrid({ books, layout = 'wide', className }: BookGridProps) {
  return (
    <ul className={cn(gridClasses[layout], className)}>
      {books.map((book) => (
        <li key={book.id}>
          <BookCard book={book} />
        </li>
      ))}
    </ul>
  )
}

export function BookCardSkeleton() {
  return (
    <div aria-hidden="true" className="rounded-xl border border-line bg-surface p-3 sm:p-4">
      <Skeleton className="aspect-[2/3] w-full" />
      <Skeleton className="mt-3 h-5 w-5/6" />
      <Skeleton className="mt-2 h-4 w-1/2" />
      <Skeleton className="mt-3 h-4 w-2/3" />
      <Skeleton className="mt-3 h-11 w-full" />
    </div>
  )
}

interface BookGridSkeletonProps {
  count?: number
  layout?: BookGridLayout
  className?: string
}

export function BookGridSkeleton({ count = 5, layout = 'wide', className }: BookGridSkeletonProps) {
  return (
    <div role="status" aria-label="Loading books" className={cn(gridClasses[layout], className)}>
      {Array.from({ length: count }, (_, index) => (
        <BookCardSkeleton key={index} />
      ))}
    </div>
  )
}
