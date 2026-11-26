import { describe, expect, it, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { makeBook, makeCategory } from '@/test/factories'
import { renderWithRouter } from '@/test/render'
import { buildCatalogView } from './buildCatalogView'
import { ActiveFilters } from './ActiveFilters'
import { FilterPanel } from './FilterPanel'

const categories = [
  makeCategory({ id: 'cat-fiction', slug: 'fiction', name: 'Fiction', genres: ['Literary', 'Historical'] }),
  makeCategory({ id: 'cat-mystery', slug: 'mystery-thriller', name: 'Mystery', genres: ['Crime', 'Thriller'] }),
]
const books = [
  makeBook({ id: 'a', categoryId: 'cat-fiction', genres: ['Literary'], priceCents: 2000, ratingCount: 10 }),
  makeBook({ id: 'b', categoryId: 'cat-fiction', genres: ['Historical'], priceCents: 1000, ratingCount: 50 }),
  makeBook({ id: 'c', categoryId: 'cat-mystery', genres: ['Crime'], priceCents: 1500, ratingCount: 30 }),
]
const visible = (view: ReturnType<typeof buildCatalogView>) => view.visibleBooks.map((book) => book.id)

describe('buildCatalogView', () => {
  const base = { books, categories, genres: [] as string[], sort: 'popularity' as const }

  it('shows all books, sorted, when no category is chosen', () => {
    expect(visible(buildCatalogView(base))).toEqual(['b', 'c', 'a'])
  })

  it('narrows to a category and exposes its genres', () => {
    const view = buildCatalogView({ ...base, categorySlug: 'fiction' })
    expect(view.category?.id).toBe('cat-fiction')
    expect(view.availableGenres).toEqual(['Literary', 'Historical'])
    expect(visible(view)).toEqual(['b', 'a'])
  })

  it('flags an unknown category and returns no books', () => {
    const view = buildCatalogView({ ...base, categorySlug: 'nope' })
    expect(view.categoryNotFound).toBe(true)
    expect(view.visibleBooks).toEqual([])
  })

  it('applies genre filters (ANY) within the category', () => {
    const view = buildCatalogView({ ...base, categorySlug: 'fiction', genres: ['Literary'] })
    expect(visible(view)).toEqual(['a'])
    expect(view.selectedGenres).toEqual(['Literary'])
  })

  it('ignores genres that do not belong to the category instead of emptying the page', () => {
    const view = buildCatalogView({ ...base, categorySlug: 'fiction', genres: ['Crime'] })
    expect(view.selectedGenres).toEqual([])
    expect(visible(view)).toEqual(['b', 'a'])
  })

  it('de-duplicates repeated genres from the URL', () => {
    const view = buildCatalogView({ ...base, categorySlug: 'fiction', genres: ['Literary', 'Literary'] })
    expect(view.selectedGenres).toEqual(['Literary'])
  })

  it('counts books per category and per genre, ignoring genre selection', () => {
    const view = buildCatalogView({ ...base, categorySlug: 'fiction', genres: ['Literary'] })
    expect(view.categoryCounts).toEqual({ 'cat-fiction': 2, 'cat-mystery': 1 })
    expect(view.genreCounts).toEqual({ Literary: 1, Historical: 1 })
  })

  it('applies the requested sort', () => {
    expect(visible(buildCatalogView({ ...base, sort: 'price-asc' }))).toEqual(['b', 'c', 'a'])
    expect(visible(buildCatalogView({ ...base, sort: 'price-desc' }))).toEqual(['a', 'c', 'b'])
  })
})

describe('FilterPanel', () => {
  const setup = (props: Partial<React.ComponentProps<typeof FilterPanel>> = {}) => {
    const onCategoryChange = vi.fn()
    const onGenreToggle = vi.fn()
    render(
      <FilterPanel
        categories={categories}
        categoryCounts={{ 'cat-fiction': 2, 'cat-mystery': 1 }}
        genreCounts={{ Literary: 1, Historical: 1 }}
        availableGenres={['Literary', 'Historical']}
        selectedGenres={[]}
        onCategoryChange={onCategoryChange}
        onGenreToggle={onGenreToggle}
        {...props}
      />,
    )
    return { onCategoryChange, onGenreToggle, user: userEvent.setup() }
  }

  it('lists categories with counts and the total for "All categories"', () => {
    setup()
    const group = screen.getByRole('group', { name: 'Category' })
    expect(within(group).getByRole('radio', { name: /All categories/ })).toBeChecked()
    expect(within(group).getByRole('radio', { name: /Fiction/ })).not.toBeChecked()
    expect(within(group).getByText('3')).toBeInTheDocument()
  })

  it('reports the category slug, or undefined for "All"', async () => {
    const { onCategoryChange, user } = setup({ selectedCategoryId: 'cat-fiction' })
    await user.click(screen.getByRole('radio', { name: /Mystery/ }))
    expect(onCategoryChange).toHaveBeenLastCalledWith('mystery-thriller')
    await user.click(screen.getByRole('radio', { name: /All categories/ }))
    expect(onCategoryChange).toHaveBeenLastCalledWith(undefined)
  })

  it('checks selected genres and toggles on click', async () => {
    const { onGenreToggle, user } = setup({ selectedGenres: ['Historical'] })
    expect(screen.getByRole('checkbox', { name: /Historical/ })).toBeChecked()
    expect(screen.getByRole('checkbox', { name: /Literary/ })).not.toBeChecked()
    await user.click(screen.getByRole('checkbox', { name: /Literary/ }))
    expect(onGenreToggle).toHaveBeenCalledWith('Literary')
  })
})

describe('ActiveFilters', () => {
  it('renders nothing without filters', () => {
    const { container } = render(<ActiveFilters filters={[]} onClearAll={() => {}} />)
    expect(container).toBeEmptyDOMElement()
  })

  it('removes a single filter', async () => {
    const onRemove = vi.fn()
    render(<ActiveFilters filters={[{ key: 'g', label: 'Literary', onRemove }]} onClearAll={() => {}} />)
    await userEvent.click(screen.getByRole('button', { name: 'Remove filter: Literary' }))
    expect(onRemove).toHaveBeenCalledOnce()
  })

  it('offers "Clear all" only when more than one filter is active', async () => {
    const onClearAll = vi.fn()
    const one = [{ key: 'a', label: 'A', onRemove: () => {} }]
    const { rerender } = render(<ActiveFilters filters={one} onClearAll={onClearAll} />)
    expect(screen.queryByRole('button', { name: 'Clear all' })).not.toBeInTheDocument()

    rerender(<ActiveFilters filters={[...one, { key: 'b', label: 'B', onRemove: () => {} }]} onClearAll={onClearAll} />)
    await userEvent.click(screen.getByRole('button', { name: 'Clear all' }))
    expect(onClearAll).toHaveBeenCalledOnce()
  })
})

describe('BookCard', async () => {
  const { BookCard } = await import('@/features/books')

  it('links to the details page and shows author, rating and price', () => {
    renderWithRouter(<BookCard book={makeBook({ slug: 'dune', title: 'Dune', author: 'Frank Herbert' })} />)
    expect(screen.getByRole('link', { name: 'Dune' })).toHaveAttribute('href', '/books/dune')
    // The author also appears inside the decorative (aria-hidden) cover, so expect both.
    expect(screen.getAllByText('Frank Herbert').length).toBeGreaterThanOrEqual(1)
    expect(screen.getByRole('img', { name: /Rated 4\.5 out of 5/ })).toBeInTheDocument()
    expect(screen.getByText('$15.00')).toBeInTheDocument()
  })

  it('shows badges only when they apply', () => {
    const { unmount } = renderWithRouter(<BookCard book={makeBook()} />)
    expect(screen.queryByText('New')).not.toBeInTheDocument()
    expect(screen.queryByText('Bestseller')).not.toBeInTheDocument()
    unmount()

    renderWithRouter(<BookCard book={makeBook({ isNew: true, bestsellerRank: 2, priceCents: 800, originalPriceCents: 1000 })} />)
    expect(screen.getByText('New')).toBeInTheDocument()
    expect(screen.getByText('Bestseller')).toBeInTheDocument()
    expect(screen.getByText('−20%')).toBeInTheDocument()
  })

  it('does not call a book a bestseller outside the top 3', () => {
    renderWithRouter(<BookCard book={makeBook({ bestsellerRank: 4 })} />)
    expect(screen.queryByText('Bestseller')).not.toBeInTheDocument()
  })
})
