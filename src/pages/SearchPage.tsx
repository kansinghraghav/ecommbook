import { Link } from 'react-router-dom'
import { BookGrid, BookGridSkeleton } from '@/features/books'
import { useCategories } from '@/features/categories'
import { useBookSearch, useSearchQuery } from '@/features/search'
import { Button, buttonStyles } from '@/shared/components/ui/Button'
import { Container } from '@/shared/components/ui/Container'
import { EmptyState } from '@/shared/components/ui/EmptyState'
import { ErrorState } from '@/shared/components/ui/ErrorState'
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle'

/** Category shortcuts shown when there is nothing to display, so the user always has a next step. */
function BrowseCategories() {
  const { data: categories } = useCategories()
  if (!categories) return null

  return (
    <ul className="flex flex-wrap justify-center gap-2" aria-label="Browse categories">
      {categories.map((category) => (
        <li key={category.id}>
          <Link
            to={`/category/${category.slug}`}
            className="inline-flex min-h-11 items-center rounded-full border border-line bg-surface px-4 text-sm font-medium hover:bg-sand"
          >
            {category.name}
          </Link>
        </li>
      ))}
    </ul>
  )
}

export default function SearchPage() {
  const { query, setQuery } = useSearchQuery()
  const search = useBookSearch(query)
  useDocumentTitle(query ? `Search: ${query}` : 'Search')

  const clearSearch = () => setQuery('', { replace: true })

  if (query === '') {
    return (
      <Container className="py-12 lg:py-16">
        <h1 className="sr-only">Search</h1>
        <EmptyState title="Search the shelves" description="Find books by title, author or category.">
          <BrowseCategories />
        </EmptyState>
      </Container>
    )
  }

  return (
    <Container className="py-8 lg:py-12">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-3xl break-words sm:text-4xl">Results for “{query}”</h1>
          {/* Live region: the count is announced as results update while typing. */}
          <p role="status" className="mt-2 text-ink-muted">
            {search.status === 'loading' && 'Searching…'}
            {search.status === 'success' && `${search.results.length} ${search.results.length === 1 ? 'book' : 'books'} found`}
          </p>
        </div>
        <Button variant="secondary" size="sm" onClick={clearSearch}>
          Clear search
        </Button>
      </header>

      <div className="mt-6 lg:mt-8">
        {search.status === 'loading' && <BookGridSkeleton count={5} />}

        {search.status === 'error' && <ErrorState message="We couldn’t run your search." onRetry={search.retry} />}

        {search.status === 'success' && search.results.length > 0 && <BookGrid books={search.results} />}

        {search.status === 'success' && search.results.length === 0 && (
          <EmptyState
            title={`No results for “${query}”`}
            description="Check the spelling, try a shorter search, or search by author or category instead."
          >
            <div className="flex flex-col items-center gap-5">
              <div className="flex flex-wrap justify-center gap-3">
                <Button onClick={clearSearch}>Clear search</Button>
                <Link to="/books" className={buttonStyles({ variant: 'secondary' })}>
                  Browse all books
                </Link>
              </div>
              <BrowseCategories />
            </div>
          </EmptyState>
        )}
      </div>
    </Container>
  )
}
