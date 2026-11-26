import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { bookService } from '@/features/books/api/bookService'
import { useCartStore } from '@/features/cart'
import { books } from '@/mocks/data/books'
import { makeBook, makeCartItem } from '@/test/factories'
import { renderRoutes } from '@/test/render'
import { routes } from './routes'

/**
 * Integration tests: the real route table, layout, pages, hooks, store and mock services.
 * Only failures are injected (via spies on the service layer); nothing else is faked.
 */

/** Lazy route modules must resolve before the router renders anything, so wait for the layout. */
const open = async (path: string) => {
  const rendered = renderRoutes(routes, path)
  await screen.findByRole('main')
  return rendered
}
const main = () => within(screen.getByRole('main'))

// Route pages are lazy-loaded; import them once up front so the first test doesn't pay the cold-start cost.
beforeAll(async () => {
  await Promise.all([
    import('@/pages/HomePage'),
    import('@/pages/CatalogPage'),
    import('@/pages/BookDetailsPage'),
    import('@/pages/SearchPage'),
    import('@/pages/CartPage'),
    import('@/pages/NotFoundPage'),
  ])
}, 30_000)

beforeEach(() => {
  useCartStore.setState({ items: [] })
})

describe('Homepage', () => {
  it('renders hero, categories and the product sections', async () => {
    await open('/')
    expect(await screen.findByRole('heading', { level: 1, name: 'Find your next favourite book.' })).toBeInTheDocument()

    const categories = await main().findByRole('region', { name: 'Browse by category' })
    expect(await within(categories).findAllByRole('link')).toHaveLength(6)

    const featured = await main().findByRole('region', { name: 'Featured books carousel' })
    expect((await within(featured).findAllByRole('article')).length).toBeGreaterThan(0)

    const bestsellers = await main().findByRole('region', { name: 'Best sellers' })
    expect(await within(bestsellers).findAllByRole('listitem')).not.toHaveLength(0)

    expect(await main().findByRole('region', { name: 'New arrivals' })).toBeInTheDocument()
  })

  it('shows header navigation, search and an empty cart badge', async () => {
    await open('/')
    expect(screen.getByRole('searchbox', { name: /search books/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Cart, 0 items' })).toBeInTheDocument()
    expect(await screen.findByRole('link', { name: 'Fiction' })).toBeInTheDocument()
  })

  it('opens a category from a category tile', async () => {
    const user = userEvent.setup()
    await open('/')
    const categories = await main().findByRole('region', { name: 'Browse by category' })
    await user.click(await within(categories).findByRole('link', { name: /Sci-Fi & Fantasy/ }))
    expect(await main().findByRole('heading', { level: 1, name: 'Sci-Fi & Fantasy' })).toBeInTheDocument()
  })

  it('shows an error with retry when a section fails to load, without breaking the rest', async () => {
    vi.spyOn(bookService, 'getFeatured').mockRejectedValueOnce(new Error('boom'))
    const user = userEvent.setup()
    await open('/')

    const alert = await main().findByRole('alert')
    expect(alert).toHaveTextContent('Something went wrong')
    expect(await main().findByRole('region', { name: 'New arrivals' })).toBeInTheDocument()

    await user.click(within(alert).getByRole('button', { name: 'Try again' }))
    expect(await main().findByRole('region', { name: 'Featured books carousel' })).toBeInTheDocument()
    expect(main().queryByRole('alert')).not.toBeInTheDocument()
  })
})

describe('Catalog listing and filtering', () => {
  it('lists every book on /books', async () => {
    await open('/books')
    expect(await main().findByRole('heading', { level: 1, name: 'All books' })).toBeInTheDocument()
    expect(await main().findByText(`${books.length} books`)).toBeInTheDocument()
    expect(main().getAllByRole('heading', { level: 3 })).toHaveLength(books.length)
    expect(document.title).toBe('All books | BookNest')
  })

  it('shows only the category’s books on /category/:slug', async () => {
    await open('/category/fiction')
    expect(await main().findByRole('heading', { level: 1, name: 'Fiction' })).toBeInTheDocument()
    const expected = books.filter((book) => book.categoryId === 'cat-fiction').length
    expect(await main().findByText(`${expected} books`)).toBeInTheDocument()
    expect(main().getByText('Literary and contemporary novels.')).toBeInTheDocument()
  })

  it('applies genre filters from the URL and shows removable chips', async () => {
    await open('/category/fiction?genre=Romance')
    expect(await main().findByText('1 book')).toBeInTheDocument()
    expect(main().getByRole('button', { name: 'Remove filter: Romance' })).toBeInTheDocument()
    expect(main().getByRole('link', { name: 'A Summer of Small Fires' })).toBeInTheDocument()
  })

  it('filters by genre when a checkbox is toggled and keeps the URL in sync', async () => {
    const user = userEvent.setup()
    const { router } = await open('/category/fiction')
    const sidebar = await screen.findByRole('complementary', { name: 'Filters' })

    await user.click(within(sidebar).getByRole('checkbox', { name: /Romance/ }))
    expect(await main().findByText('1 book')).toBeInTheDocument()
    expect(router.state.location.search).toBe('?genre=Romance')

    await user.click(main().getByRole('button', { name: 'Remove filter: Romance' }))
    expect(await main().findByText('4 books')).toBeInTheDocument()
    expect(router.state.location.search).toBe('')
  })

  it('switches category from the sidebar and drops genres', async () => {
    const user = userEvent.setup()
    const { router } = await open('/category/fiction?genre=Romance')
    const sidebar = await screen.findByRole('complementary', { name: 'Filters' })

    await user.click(within(sidebar).getByRole('radio', { name: /Kids|Children/ }))
    expect(await main().findByRole('heading', { level: 1, name: "Children's" })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/category/kids')
    expect(router.state.location.search).toBe('')
  })

  it('sorts via the select and records the sort in the URL', async () => {
    const user = userEvent.setup()
    const { router } = await open('/books')
    await main().findByText(`${books.length} books`)

    await user.selectOptions(screen.getByLabelText('Sort by'), 'price-asc')
    expect(router.state.location.search).toBe('?sort=price-asc')

    const cheapest = [...books].sort((a, b) => a.priceCents - b.priceCents)[0]
    expect(main().getAllByRole('heading', { level: 3 })[0]).toHaveTextContent(cheapest?.title ?? '')
  })

  it('reads the sort from the URL', async () => {
    await open('/books?sort=price-desc')
    await main().findByText(`${books.length} books`)
    expect(screen.getByLabelText('Sort by')).toHaveValue('price-desc')
    const dearest = [...books].sort((a, b) => b.priceCents - a.priceCents)[0]
    expect(main().getAllByRole('heading', { level: 3 })[0]).toHaveTextContent(dearest?.title ?? '')
  })

  it('shows "Category not found" for an unknown slug and recovers', async () => {
    const user = userEvent.setup()
    const { router } = await open('/category/does-not-exist')
    expect(await main().findByText('Category not found')).toBeInTheDocument()
    await user.click(main().getByRole('button', { name: 'Browse all books' }))
    expect(await main().findByRole('heading', { level: 1, name: 'All books' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/books')
  })

  it('ignores genres that do not belong to the category', async () => {
    await open('/category/fiction?genre=Fantasy')
    expect(await main().findByText('4 books')).toBeInTheDocument()
  })

  it('shows an empty state when no books exist', async () => {
    vi.spyOn(bookService, 'getAll').mockResolvedValue([])
    await open('/books')
    expect(await main().findByText('No books match your filters')).toBeInTheDocument()
    expect(main().getByText('0 books')).toBeInTheDocument()
  })

  it('shows an error state and recovers on retry', async () => {
    vi.spyOn(bookService, 'getAll').mockRejectedValueOnce(new Error('network'))
    const user = userEvent.setup()
    await open('/books')

    expect(await main().findByText('We couldn’t load the catalog.')).toBeInTheDocument()
    await user.click(main().getByRole('button', { name: 'Try again' }))
    expect(await main().findByText(`${books.length} books`)).toBeInTheDocument()
  })

  it('navigates from a card to the details page', async () => {
    const user = userEvent.setup()
    const { router } = await open('/books')
    await user.click(await main().findByRole('link', { name: 'The Salt Orchard' }))
    expect(await main().findByRole('heading', { level: 1, name: 'The Salt Orchard' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/books/the-salt-orchard')
  })
})

describe('Search', () => {
  it('prompts for a query and offers category shortcuts when empty', async () => {
    await open('/search')
    expect(await main().findByText('Search the shelves')).toBeInTheDocument()
    const shortcuts = await main().findByRole('list', { name: 'Browse categories' })
    expect(within(shortcuts).getAllByRole('link')).toHaveLength(6)
  })

  it('finds books by title', async () => {
    await open('/search?q=salt')
    expect(await main().findByRole('heading', { level: 1, name: 'Results for “salt”' })).toBeInTheDocument()
    expect(await main().findByText('1 book found')).toBeInTheDocument()
    expect(main().getByRole('link', { name: 'The Salt Orchard' })).toBeInTheDocument()
  })

  it('finds books by author, ignoring case and accents', async () => {
    await open('/search?q=MARGUERITE voss')
    expect(await main().findByRole('link', { name: 'The Salt Orchard' })).toBeInTheDocument()
  })

  it('finds books by category and genre', async () => {
    await open('/search?q=thriller')
    expect(await main().findByText('4 books found')).toBeInTheDocument()
    expect(main().getByRole('link', { name: 'Cold Signal' })).toBeInTheDocument()
  })

  it('shows a no-results state with ways forward, and clears the search', async () => {
    const user = userEvent.setup()
    const { router } = await open('/search?q=zzzqqq')
    expect(await main().findByText('No results for “zzzqqq”')).toBeInTheDocument()
    expect(main().getByRole('link', { name: 'Browse all books' })).toHaveAttribute('href', '/books')
    expect(await main().findByRole('list', { name: 'Browse categories' })).toBeInTheDocument()

    await user.click(main().getAllByRole('button', { name: 'Clear search' })[0]!)
    expect(await main().findByText('Search the shelves')).toBeInTheDocument()
    expect(router.state.location.search).toBe('')
  })

  it('searches as you type from the header (debounced) and updates the URL', async () => {
    const user = userEvent.setup()
    const { router } = await open('/')
    await user.type(screen.getByRole('searchbox'), 'salt')

    expect(await main().findByText('1 book found')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/search')
    expect(router.state.location.search).toBe('?q=salt')
    expect(document.title).toBe('Search: salt | BookNest')
  })

  it('submits with Enter immediately', async () => {
    const user = userEvent.setup()
    const { router } = await open('/')
    await user.type(screen.getByRole('searchbox'), 'cold{Enter}')
    expect(router.state.location.search).toBe('?q=cold')
  })

  it('does not navigate for blank input', async () => {
    const user = userEvent.setup()
    const { router } = await open('/')
    await user.type(screen.getByRole('searchbox'), '   {Enter}')
    expect(router.state.location.pathname).toBe('/')
  })

  it('syncs the input from the URL', async () => {
    await open('/search?q=orchard')
    expect(screen.getByRole('searchbox')).toHaveValue('orchard')
    await main().findByText('1 book found')
  })

  it('shows an error state and recovers on retry', async () => {
    vi.spyOn(bookService, 'getAll').mockRejectedValueOnce(new Error('network'))
    const user = userEvent.setup()
    await open('/search?q=salt')
    expect(await main().findByText('We couldn’t run your search.')).toBeInTheDocument()
    await user.click(main().getByRole('button', { name: 'Try again' }))
    expect(await main().findByText('1 book found')).toBeInTheDocument()
  })
})

describe('Book details', () => {
  it('shows description, author, price, rating and metadata', async () => {
    await open('/books/the-salt-orchard')
    expect(await main().findByRole('heading', { level: 1, name: 'The Salt Orchard' })).toBeInTheDocument()
    expect(main().getByRole('link', { name: 'Marguerite Voss' })).toHaveAttribute('href', '/search?q=Marguerite+Voss')
    expect(main().getAllByText('$16.99').length).toBeGreaterThan(0)
    expect(main().getByRole('img', { name: /Rated 4\.6 out of 5/ })).toBeInTheDocument()
    expect(main().getByText(/Three generations of a coastal family/)).toBeInTheDocument()
    expect(main().getByText('In stock')).toBeInTheDocument()
    expect(main().getByText('368')).toBeInTheDocument()
    expect(document.title).toBe('The Salt Orchard by Marguerite Voss | BookNest')
  })

  it('links back through breadcrumbs and category chips', async () => {
    await open('/books/the-salt-orchard')
    await main().findByRole('heading', { level: 1, name: 'The Salt Orchard' })
    const crumbs = main().getByRole('navigation', { name: /breadcrumb/i })
    expect(within(crumbs).getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/')
    expect(await within(crumbs).findByRole('link', { name: 'Fiction' })).toHaveAttribute('href', '/category/fiction')
    expect(main().getByRole('link', { name: 'Literary' })).toHaveAttribute('href', '/category/fiction?genre=Literary')
  })

  it('loads related books', async () => {
    await open('/books/the-salt-orchard')
    const related = await main().findByRole('region', { name: 'Related books' })
    expect(within(related).getAllByRole('article').length).toBeGreaterThan(0)
    expect(within(related).queryByRole('link', { name: 'The Salt Orchard' })).not.toBeInTheDocument()
  })

  it('adds the chosen quantity to the cart and updates the header badge', async () => {
    const user = userEvent.setup()
    await open('/books/the-salt-orchard')
    await main().findByRole('heading', { level: 1, name: 'The Salt Orchard' })

    await user.click(main().getByRole('button', { name: 'Increase quantity of The Salt Orchard' }))
    await user.click(main().getByRole('button', { name: 'Increase quantity of The Salt Orchard' }))
    await user.click(main().getByRole('button', { name: 'Add The Salt Orchard to cart' }))

    expect(useCartStore.getState().items).toMatchObject([{ slug: 'the-salt-orchard', quantity: 3 }])
    expect(screen.getByRole('link', { name: 'Cart, 3 items' })).toBeInTheDocument()
    expect(main().getByText(/3 in your cart/)).toBeInTheDocument()
    expect(main().getByRole('link', { name: 'View cart' })).toHaveAttribute('href', '/cart')
  })

  it('cannot exceed the per-order limit across repeated adds', async () => {
    const user = userEvent.setup()
    useCartStore.setState({ items: [makeCartItem({ bookId: 'book-004', slug: 'the-salt-orchard', quantity: 9 })] })
    await open('/books/the-salt-orchard')
    await main().findByRole('heading', { level: 1, name: 'The Salt Orchard' })
    await user.click(main().getByRole('button', { name: 'Add The Salt Orchard to cart' }))
    expect(useCartStore.getState().items[0]?.quantity).toBeLessThanOrEqual(10)
  })

  it('shows "Book not found" for an unknown slug', async () => {
    await open('/books/no-such-book')
    expect(await main().findByRole('heading', { level: 1, name: 'Book not found' })).toBeInTheDocument()
    expect(main().getByRole('link', { name: 'Browse all books' })).toHaveAttribute('href', '/books')
  })

  it('shows an error state and recovers on retry', async () => {
    vi.spyOn(bookService, 'getBySlug').mockRejectedValueOnce(new Error('network'))
    const user = userEvent.setup()
    await open('/books/the-salt-orchard')
    expect(await main().findByText('We couldn’t load this book.')).toBeInTheDocument()
    await user.click(main().getByRole('button', { name: 'Try again' }))
    expect(await main().findByRole('heading', { level: 1, name: 'The Salt Orchard' })).toBeInTheDocument()
  })

  it('disables purchase and hides the stepper when out of stock', async () => {
    vi.spyOn(bookService, 'getBySlug').mockResolvedValue(makeBook({ slug: 'gone', title: 'Gone Book', stock: 0 }))
    await open('/books/gone')
    expect(await main().findByText('Out of stock', { selector: 'p' })).toBeInTheDocument()
    expect(main().getByRole('button', { name: 'Gone Book is out of stock' })).toBeDisabled()
    expect(main().queryByRole('group', { name: /Quantity for/ })).not.toBeInTheDocument()
  })

  it('warns when stock is low and caps the quantity at the stock', async () => {
    vi.spyOn(bookService, 'getBySlug').mockResolvedValue(makeBook({ slug: 'few', title: 'Few Book', stock: 2 }))
    const user = userEvent.setup()
    await open('/books/few')
    expect(await main().findByText('Only 2 left in stock')).toBeInTheDocument()
    const increase = main().getByRole('button', { name: 'Increase quantity of Few Book' })
    await user.click(increase)
    expect(increase).toBeDisabled()
    expect(main().getByRole('textbox', { name: 'Quantity of Few Book' })).toHaveValue('2')
  })
})

describe('Cart page', () => {
  it('shows the empty state with ways forward', async () => {
    await open('/cart')
    expect(await main().findByText('Your cart is empty')).toBeInTheDocument()
    expect(main().getByRole('link', { name: 'All books' })).toHaveAttribute('href', '/books')
    expect(document.title).toBe('Your cart | BookNest')
  })

  it('lists items and computes subtotal, shipping and total', async () => {
    useCartStore.setState({ items: [makeCartItem({ title: 'Dune', priceCents: 1699, quantity: 2 })] })
    await open('/cart')
    expect(await main().findByRole('heading', { level: 1, name: 'Your cart' })).toBeInTheDocument()
    expect(main().getByText('Subtotal (2 items)')).toBeInTheDocument()
    expect(main().getByText('$33.98', { selector: 'dd' })).toBeInTheDocument()
    expect(main().getByText('$4.99', { selector: 'dd' })).toBeInTheDocument()
    expect(main().getByText('$38.97')).toBeInTheDocument()
    expect(main().getByText('Add $1.02 more for free shipping.')).toBeInTheDocument()
  })

  it('updates line total, totals and the header badge when quantity changes, and unlocks free shipping', async () => {
    const user = userEvent.setup()
    useCartStore.setState({ items: [makeCartItem({ title: 'Dune', priceCents: 1699, quantity: 2 })] })
    await open('/cart')
    await main().findByRole('heading', { level: 1, name: 'Your cart' })

    await user.click(main().getByRole('button', { name: 'Increase quantity of Dune' }))
    expect(main().getByLabelText('Line total $50.97')).toBeInTheDocument()
    expect(main().getByText('Subtotal (3 items)')).toBeInTheDocument()
    expect(main().getByText('Free')).toBeInTheDocument()
    expect(main().getByText('You’ve unlocked free shipping.')).toBeInTheDocument()
    expect(main().getByRole('status')).toHaveTextContent('3 items')
    expect(screen.getByRole('link', { name: 'Cart, 3 items' })).toBeInTheDocument()

    await user.click(main().getByRole('button', { name: 'Decrease quantity of Dune' }))
    await user.click(main().getByRole('button', { name: 'Decrease quantity of Dune' }))
    expect(main().getByLabelText('Line total $16.99')).toBeInTheDocument()
    expect(main().getByRole('status')).toHaveTextContent('1 item')
    expect(main().getByRole('button', { name: 'Decrease quantity of Dune' })).toBeDisabled()
  })

  it('sums multiple lines correctly', async () => {
    useCartStore.setState({
      items: [
        makeCartItem({ bookId: 'a', title: 'Alpha', priceCents: 1000, quantity: 1 }),
        makeCartItem({ bookId: 'b', title: 'Beta', priceCents: 2550, quantity: 3 }),
      ],
    })
    await open('/cart')
    expect(await main().findByText('Subtotal (4 items)')).toBeInTheDocument()
    // 1000 + 3 × 2550 = 8650 → over the free-shipping threshold.
    expect(main().getAllByText('$86.50')).toHaveLength(2)
    expect(main().getByText('Free')).toBeInTheDocument()
  })

  it('removes a line, and shows the empty state after the last one', async () => {
    const user = userEvent.setup()
    useCartStore.setState({
      items: [makeCartItem({ bookId: 'a', title: 'Alpha' }), makeCartItem({ bookId: 'b', title: 'Beta' })],
    })
    await open('/cart')
    await user.click(await main().findByRole('button', { name: 'Remove Alpha from cart' }))
    expect(main().queryByRole('link', { name: 'Alpha' })).not.toBeInTheDocument()
    expect(main().getByRole('link', { name: 'Beta' })).toBeInTheDocument()

    await user.click(main().getByRole('button', { name: 'Remove Beta from cart' }))
    expect(await main().findByText('Your cart is empty')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Cart, 0 items' })).toBeInTheDocument()
  })

  it('clears the whole cart', async () => {
    const user = userEvent.setup()
    useCartStore.setState({ items: [makeCartItem({ bookId: 'a' }), makeCartItem({ bookId: 'b' })] })
    await open('/cart')
    await user.click(await main().findByRole('button', { name: 'Remove all items from cart' }))
    expect(await main().findByText('Your cart is empty')).toBeInTheDocument()
    expect(useCartStore.getState().items).toEqual([])
  })

  it('persists the cart to localStorage', async () => {
    const user = userEvent.setup()
    await open('/books/the-salt-orchard')
    await user.click(await main().findByRole('button', { name: 'Add The Salt Orchard to cart' }))
    expect(window.localStorage.getItem('booknest-cart')).toContain('the-salt-orchard')
  })

  it('works end to end: add from the catalog, open the cart from the header, adjust, remove', async () => {
    const user = userEvent.setup()
    const { router } = await open('/books')
    await user.click(await main().findByRole('button', { name: 'Add The Salt Orchard to cart' }))
    expect(screen.getByRole('link', { name: 'Cart, 1 item' })).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: 'Cart, 1 item' }))
    expect(await main().findByRole('heading', { level: 1, name: 'Your cart' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/cart')
    expect(main().getByText('$16.99 each')).toBeInTheDocument()

    await user.click(main().getByRole('button', { name: 'Increase quantity of The Salt Orchard' }))
    expect(main().getByLabelText('Line total $33.98')).toBeInTheDocument()

    await user.click(main().getByRole('button', { name: 'Remove The Salt Orchard from cart' }))
    expect(await main().findByText('Your cart is empty')).toBeInTheDocument()
  })
})

describe('Unknown routes', () => {
  it('renders the 404 page with a way home', async () => {
    await open('/definitely/not/a/page')
    expect(await main().findByRole('heading', { level: 1, name: 'Page not found' })).toBeInTheDocument()
    expect(main().getByRole('link', { name: 'Back to home' })).toHaveAttribute('href', '/')
    expect(document.title).toBe('Page not found | BookNest')
  })
})
