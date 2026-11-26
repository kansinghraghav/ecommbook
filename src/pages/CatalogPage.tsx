import { useMemo, useState } from 'react'
import { BookGrid, BookGridSkeleton, SortSelect, useAllBooks } from '@/features/books'
import { useCategories } from '@/features/categories'
import { Button } from '@/shared/components/ui/Button'
import { BottomSheet } from '@/shared/components/ui/BottomSheet'
import { Container } from '@/shared/components/ui/Container'
import { EmptyState } from '@/shared/components/ui/EmptyState'
import { ErrorState } from '@/shared/components/ui/ErrorState'
import { Skeleton } from '@/shared/components/ui/Skeleton'
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle'
import { ActiveFilters, type ActiveFilter } from './catalog/ActiveFilters'
import { buildCatalogView } from './catalog/buildCatalogView'
import { FilterPanel } from './catalog/FilterPanel'
import { useCatalogParams } from './catalog/useCatalogParams'

function pluralBooks(count: number): string {
  return `${count} ${count === 1 ? 'book' : 'books'}`
}

/** Serves both `/books` (all categories) and `/category/:categorySlug`. */
export default function CatalogPage() {
  const { categorySlug, genres, sort, setSort, setGenres, setCategory, clearAll } = useCatalogParams()
  const booksState = useAllBooks()
  const categoriesState = useCategories()
  const [filtersOpen, setFiltersOpen] = useState(false)

  const { data: books } = booksState
  const { data: categories } = categoriesState

  const view = useMemo(
    () => (books && categories ? buildCatalogView({ books, categories, categorySlug, genres, sort }) : undefined),
    [books, categories, categorySlug, genres, sort],
  )

  useDocumentTitle(view ? (view.category?.name ?? 'All books') : undefined)

  if (booksState.status === 'error' || categoriesState.status === 'error') {
    const retry = () => {
      if (booksState.status === 'error') booksState.retry()
      if (categoriesState.status === 'error') categoriesState.retry()
    }
    return (
      <Container className="py-12">
        <ErrorState message="We couldn’t load the catalog." onRetry={retry} />
      </Container>
    )
  }

  if (!view || !categories) {
    return (
      <Container className="py-8 lg:py-12">
        <Skeleton className="h-10 w-64" />
        <div className="mt-8 lg:grid lg:grid-cols-[16rem_1fr] lg:gap-10">
          <div className="hidden space-y-3 lg:block">
            {Array.from({ length: 8 }, (_, index) => (
              <Skeleton key={index} className="h-8" />
            ))}
          </div>
          <BookGridSkeleton count={8} layout="sidebar" />
        </div>
      </Container>
    )
  }

  if (view.categoryNotFound) {
    return (
      <Container className="py-12">
        <EmptyState title="Category not found" description="We couldn’t find that category. Try browsing all books instead.">
          <Button onClick={clearAll}>Browse all books</Button>
        </EmptyState>
      </Container>
    )
  }

  const { category, visibleBooks, selectedGenres } = view
  const title = category?.name ?? 'All books'

  const activeFilters: ActiveFilter[] = [
    ...(category ? [{ key: 'category', label: category.name, onRemove: () => setCategory(undefined) }] : []),
    ...selectedGenres.map((genre) => ({
      key: `genre-${genre}`,
      label: genre,
      onRemove: () => setGenres(selectedGenres.filter((selected) => selected !== genre)),
    })),
  ]

  const panel = (
    <FilterPanel
      categories={categories}
      categoryCounts={view.categoryCounts}
      genreCounts={view.genreCounts}
      selectedCategoryId={category?.id}
      availableGenres={view.availableGenres}
      selectedGenres={selectedGenres}
      onCategoryChange={setCategory}
      onGenreToggle={(genre) =>
        setGenres(selectedGenres.includes(genre) ? selectedGenres.filter((g) => g !== genre) : [...selectedGenres, genre])
      }
    />
  )

  return (
    <Container className="py-8 lg:py-12">
      <header>
        <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem]">{title}</h1>
        {category && <p className="mt-2 text-ink-muted">{category.description}</p>}
      </header>

      <div className="mt-6 lg:mt-8 lg:grid lg:grid-cols-[16rem_1fr] lg:gap-10">
        <aside aria-label="Filters" className="hidden lg:block">
          <div className="sticky top-24">{panel}</div>
        </aside>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p role="status" className="text-ink-muted">
              {pluralBooks(visibleBooks.length)}
            </p>
            <div className="flex items-center gap-3">
              <Button
                variant="secondary"
                size="sm"
                className="lg:hidden"
                aria-haspopup="dialog"
                onClick={() => setFiltersOpen(true)}
              >
                Filters{activeFilters.length > 0 && ` (${activeFilters.length})`}
              </Button>
              <SortSelect value={sort} onChange={setSort} />
            </div>
          </div>

          <ActiveFilters filters={activeFilters} onClearAll={clearAll} />

          <div className="mt-6">
            {visibleBooks.length > 0 ? (
              <BookGrid books={visibleBooks} layout="sidebar" />
            ) : (
              <EmptyState
                title="No books match your filters"
                description="Try removing a filter or choosing a different category."
              >
                <Button onClick={clearAll}>Clear all filters</Button>
              </EmptyState>
            )}
          </div>
        </div>
      </div>

      <BottomSheet
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        title="Filters"
        footer={
          <Button fullWidth onClick={() => setFiltersOpen(false)}>
            Show {pluralBooks(visibleBooks.length)}
          </Button>
        }
      >
        {panel}
      </BottomSheet>
    </Container>
  )
}
