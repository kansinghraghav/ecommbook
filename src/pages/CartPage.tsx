import { Link } from 'react-router-dom'
import { CartItemRow, CartSummary, useCartItems, useCartStore, useCartTotals } from '@/features/cart'
import { Button, buttonStyles } from '@/shared/components/ui/Button'
import { Container } from '@/shared/components/ui/Container'
import { EmptyState } from '@/shared/components/ui/EmptyState'
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle'

export default function CartPage() {
  useDocumentTitle('Your cart')

  const items = useCartItems()
  const totals = useCartTotals()
  const clearCart = useCartStore((state) => state.clearCart)

  if (items.length === 0) {
    return (
      <Container className="py-12 lg:py-16">
        <h1 className="sr-only">Your cart</h1>
        <EmptyState title="Your cart is empty" description="Books you add will show up here. Find something good to read.">
          <div className="flex flex-wrap justify-center gap-3">
            <Link to="/books?sort=popularity" className={buttonStyles()}>
              Browse best sellers
            </Link>
            <Link to="/books" className={buttonStyles({ variant: 'secondary' })}>
              All books
            </Link>
          </div>
        </EmptyState>
      </Container>
    )
  }

  return (
    <Container className="py-8 lg:py-12">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl sm:text-4xl">Your cart</h1>
          {/* Live region so quantity changes and removals are announced. */}
          <p role="status" className="mt-1 text-ink-muted">
            {totals.itemCount} {totals.itemCount === 1 ? 'item' : 'items'}
          </p>
        </div>
        <Button variant="ghost" size="sm" onClick={clearCart} aria-label="Remove all items from cart">
          Clear cart
        </Button>
      </header>

      <div className="mt-6 lg:mt-8 lg:grid lg:grid-cols-[1fr_22rem] lg:items-start lg:gap-10">
        <section aria-label="Cart items" className="rounded-xl border border-line bg-surface p-4 sm:p-6">
          <ul className="divide-y divide-line">
            {items.map((item) => (
              <CartItemRow key={item.bookId} item={item} />
            ))}
          </ul>
        </section>

        <div className="mt-6 lg:sticky lg:top-24 lg:mt-0">
          <CartSummary totals={totals} />
        </div>
      </div>
    </Container>
  )
}
