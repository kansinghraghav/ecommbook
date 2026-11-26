import { beforeEach, describe, expect, it } from 'vitest'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { makeBook, makeCartItem } from '@/test/factories'
import { renderWithRouter } from '@/test/render'
import { useCartStore } from '../store/cartStore'
import { AddToCartButton } from './AddToCartButton'
import { CartIcon } from './CartIcon'
import { CartItemRow } from './CartItemRow'
import { CartSummary } from './CartSummary'
import { calculateCartTotals } from '../lib/cartRules'

beforeEach(() => {
  useCartStore.setState({ items: [] })
})

const qtyInCart = (bookId = 'book-1') => useCartStore.getState().items.find((item) => item.bookId === bookId)?.quantity ?? 0

describe('AddToCartButton', () => {
  it('adds the book and gives feedback', async () => {
    const user = userEvent.setup()
    renderWithRouter(<AddToCartButton book={makeBook({ title: 'Dune' })} />)
    await user.click(screen.getByRole('button', { name: 'Add Dune to cart' }))
    expect(qtyInCart()).toBe(1)
    expect(screen.getByRole('button')).toHaveTextContent('Added')
    expect(screen.getByRole('status')).toHaveTextContent('Dune added to cart. 1 in cart.')
  })

  it('adds the requested quantity', async () => {
    const user = userEvent.setup()
    renderWithRouter(<AddToCartButton book={makeBook()} quantity={4} />)
    await user.click(screen.getByRole('button'))
    expect(qtyInCart()).toBe(4)
  })

  it('shows "Out of stock" and is disabled when stock is 0', async () => {
    const user = userEvent.setup()
    renderWithRouter(<AddToCartButton book={makeBook({ title: 'Gone', stock: 0 })} />)
    const button = screen.getByRole('button', { name: 'Gone is out of stock' })
    expect(button).toBeDisabled()
    expect(button).toHaveTextContent('Out of stock')
    await user.click(button)
    expect(useCartStore.getState().items).toEqual([])
  })

  it('becomes "Max in cart" and disabled once the limit is reached', async () => {
    const user = userEvent.setup()
    renderWithRouter(<AddToCartButton book={makeBook({ stock: 2, title: 'Rare' })} />)
    await user.click(screen.getByRole('button'))
    await user.click(screen.getByRole('button'))
    expect(qtyInCart()).toBe(2)
    const button = screen.getByRole('button', { name: /maximum quantity of 2/i })
    expect(button).toBeDisabled()
    expect(button).toHaveTextContent('Max in cart')
  })

  it('reflects items already in the cart (shared store)', () => {
    useCartStore.setState({ items: [makeCartItem({ quantity: 10, maxQuantity: 10 })] })
    renderWithRouter(<AddToCartButton book={makeBook({ stock: 50 })} />)
    expect(screen.getByRole('button')).toBeDisabled()
  })
})

describe('CartIcon', () => {
  it('links to the cart and hides the badge when empty', () => {
    renderWithRouter(<CartIcon />)
    const link = screen.getByRole('link', { name: 'Cart, 0 items' })
    expect(link).toHaveAttribute('href', '/cart')
    expect(link).toHaveTextContent('')
  })

  it('shows the total unit count with correct singular/plural label', () => {
    useCartStore.setState({ items: [makeCartItem({ quantity: 1 })] })
    const { unmount } = renderWithRouter(<CartIcon />)
    expect(screen.getByRole('link', { name: 'Cart, 1 item' })).toHaveTextContent('1')
    unmount()

    useCartStore.setState({ items: [makeCartItem({ quantity: 3 }), makeCartItem({ bookId: 'b', quantity: 2 })] })
    renderWithRouter(<CartIcon />)
    expect(screen.getByRole('link', { name: 'Cart, 5 items' })).toHaveTextContent('5')
  })

  it('caps the visible badge at 99+', () => {
    const many = Array.from({ length: 12 }, (_, index) => makeCartItem({ bookId: `b${index}`, quantity: 10 }))
    useCartStore.setState({ items: many })
    renderWithRouter(<CartIcon />)
    expect(screen.getByRole('link', { name: 'Cart, 120 items' })).toHaveTextContent('99+')
  })
})

describe('CartItemRow', () => {
  // Mirrors CartPage: rows re-render from the store so the `item` prop is never stale.
  const Rows = () => {
    const items = useCartStore((state) => state.items)
    return (
      <ul>
        {items.map((item) => (
          <CartItemRow key={item.bookId} item={item} />
        ))}
      </ul>
    )
  }

  const renderRow = (overrides = {}) => {
    useCartStore.setState({ items: [makeCartItem({ title: 'Dune', priceCents: 1699, quantity: 2, ...overrides })] })
    renderWithRouter(<Rows />)
    return { user: userEvent.setup() }
  }

  it('shows title link, unit price and line total', () => {
    renderRow()
    expect(screen.getByRole('link', { name: 'Dune' })).toHaveAttribute('href', '/books/book-1')
    expect(screen.getByText('$16.99 each')).toBeInTheDocument()
    expect(screen.getByLabelText('Line total $33.98')).toBeInTheDocument()
  })

  it('updates quantity through the stepper', async () => {
    const { user } = renderRow()
    await user.click(screen.getByRole('button', { name: 'Increase quantity of Dune' }))
    expect(qtyInCart()).toBe(3)
    await user.click(screen.getByRole('button', { name: 'Decrease quantity of Dune' }))
    expect(qtyInCart()).toBe(2)
  })

  it('removes the line', async () => {
    const { user } = renderRow()
    await user.click(screen.getByRole('button', { name: 'Remove Dune from cart' }))
    expect(useCartStore.getState().items).toEqual([])
  })

  it('explains and blocks at the maximum', () => {
    renderRow({ quantity: 10, maxQuantity: 10 })
    expect(screen.getByRole('button', { name: /increase/i })).toBeDisabled()
    expect(screen.getByText('Maximum of 10 per order.')).toBeInTheDocument()
  })

  it('uses singular wording when only one copy exists', () => {
    renderRow({ quantity: 1, maxQuantity: 1 })
    expect(screen.getByText('Only 1 copy available.')).toBeInTheDocument()
  })
})

describe('CartSummary', () => {
  const summaryFor = (priceCents: number, quantity = 1) =>
    renderWithRouter(<CartSummary totals={calculateCartTotals([makeCartItem({ priceCents, quantity })])} />)

  it('shows subtotal, shipping and total below the free-shipping threshold', () => {
    summaryFor(1000)
    expect(screen.getByText('Subtotal (1 item)')).toBeInTheDocument()
    const summary = screen.getByRole('region', { name: 'Order summary' })
    expect(within(summary).getByText('$4.99')).toBeInTheDocument()
    expect(within(summary).getByText('$14.99')).toBeInTheDocument()
    expect(screen.getByText('Add $25.00 more for free shipping.')).toBeInTheDocument()
  })

  it('shows free shipping and a full progress bar at or above the threshold', () => {
    summaryFor(1750, 2)
    expect(screen.getByText('Subtotal (2 items)')).toBeInTheDocument()
    expect(screen.getByText('Free')).toBeInTheDocument()
    expect(screen.getByText('You’ve unlocked free shipping.')).toBeInTheDocument()
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100')
  })

  it('reports progress toward free shipping', () => {
    summaryFor(1750)
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '50')
  })

  it('has a disabled checkout with an explanation, and a way back to shopping', () => {
    summaryFor(1000)
    const checkout = screen.getByRole('button', { name: 'Checkout' })
    expect(checkout).toBeDisabled()
    expect(checkout).toHaveAccessibleDescription(/isn’t available/i)
    expect(screen.getByRole('link', { name: 'Continue shopping' })).toHaveAttribute('href', '/books')
  })
})
