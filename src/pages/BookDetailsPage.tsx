import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { BookDetails, RelatedBooks, useBook } from '@/features/books'
import { useCategories } from '@/features/categories'
import { Breadcrumbs, type BreadcrumbItem } from '@/shared/components/ui/Breadcrumbs'
import { buttonStyles } from '@/shared/components/ui/Button'
import { Container } from '@/shared/components/ui/Container'
import { EmptyState } from '@/shared/components/ui/EmptyState'
import { ErrorState } from '@/shared/components/ui/ErrorState'
import { Skeleton } from '@/shared/components/ui/Skeleton'

function DetailsSkeleton() {
  return (
    <div role="status" aria-label="Loading book" className="lg:grid lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:gap-14">
      <Skeleton className="mx-auto aspect-[2/3] w-full max-w-[16rem] sm:max-w-[18rem] lg:max-w-none" />
      <div className="mt-8 space-y-4 lg:mt-0">
        <Skeleton className="h-10 w-3/4" />
        <Skeleton className="h-6 w-1/3" />
        <Skeleton className="h-5 w-1/2" />
        <Skeleton className="h-9 w-32" />
        <Skeleton className="h-12 w-full max-w-sm" />
        <Skeleton className="h-32 w-full" />
      </div>
    </div>
  )
}

/** Serves `/books/:slug`. Handles loading, error and unknown-slug states. */
export default function BookDetailsPage() {
  const { slug = '' } = useParams<{ slug: string }>()
  const bookState = useBook(slug)
  const categoriesState = useCategories()

  const book = bookState.status === 'success' ? bookState.data : null
  const category = categoriesState.data?.find((candidate) => candidate.id === book?.categoryId)

  useEffect(() => {
    document.title = book ? `${book.title} by ${book.author} | Folio` : 'Folio'
    return () => {
      document.title = 'Folio'
    }
  }, [book])

  if (bookState.status === 'error') {
    return (
      <Container className="py-12">
        <ErrorState message="We couldn’t load this book." onRetry={bookState.retry} />
      </Container>
    )
  }

  if (bookState.status === 'loading') {
    return (
      <Container className="py-6 lg:py-10">
        <DetailsSkeleton />
      </Container>
    )
  }

  if (!book) {
    return (
      <Container className="py-12">
        <h1 className="sr-only">Book not found</h1>
        <EmptyState title="Book not found" description="We couldn’t find that book. It may have been removed or the link is incorrect.">
          <Link to="/books" className={buttonStyles()}>
            Browse all books
          </Link>
        </EmptyState>
      </Container>
    )
  }

  const crumbs: BreadcrumbItem[] = [
    { label: 'Home', to: '/' },
    { label: 'Books', to: '/books' },
    ...(category ? [{ label: category.name, to: `/category/${category.slug}` }] : []),
    { label: book.title },
  ]

  return (
    // Bottom padding leaves room for the sticky mobile add-to-cart bar.
    <Container className="pt-2 pb-28 lg:pt-4 lg:pb-16">
      <Breadcrumbs items={crumbs} className="mb-4 lg:mb-6" />
      <BookDetails key={book.id} book={book} category={category} />
      <RelatedBooks book={book} />
    </Container>
  )
}
