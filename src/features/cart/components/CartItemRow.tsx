import { Link } from 'react-router-dom'
import { BookCover } from '@/shared/components/ui/BookCover'
import { QuantityStepper } from '@/shared/components/ui/QuantityStepper'
import { formatCurrency } from '@/shared/lib/formatCurrency'
import { useCartStore } from '../store/cartStore'
import type { CartItem } from '../types'

/** One line of the cart: cover, details, quantity stepper, line total and remove. */
export function CartItemRow({ item }: { item: CartItem }) {
  const updateQuantity = useCartStore((state) => state.updateQuantity)
  const removeItem = useCartStore((state) => state.removeItem)
  const atMax = item.quantity >= item.maxQuantity

  return (
    <li className="flex gap-3 py-5 first:pt-0 last:pb-0 sm:gap-6">
      <Link to={`/books/${item.slug}`} className="block w-16 shrink-0 min-[430px]:w-20 sm:w-24" tabIndex={-1} aria-hidden="true">
        <BookCover title={item.title} author={item.author} theme={item.cover} decorative />
      </Link>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="line-clamp-2 font-semibold text-ink [overflow-wrap:anywhere]">
              <Link to={`/books/${item.slug}`} className="hover:underline">
                {item.title}
              </Link>
            </h3>
            <p className="line-clamp-1 text-sm text-ink-muted">{item.author}</p>
            <p className="mt-1 text-sm text-ink-muted">{formatCurrency(item.priceCents)} each</p>
          </div>
          <p className="shrink-0 font-semibold text-ink" aria-label={`Line total ${formatCurrency(item.priceCents * item.quantity)}`}>
            {formatCurrency(item.priceCents * item.quantity)}
          </p>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
          <QuantityStepper
            label={item.title}
            value={item.quantity}
            max={item.maxQuantity}
            onChange={(quantity) => updateQuantity(item.bookId, quantity)}
          />
          <button
            type="button"
            onClick={() => removeItem(item.bookId)}
            aria-label={`Remove ${item.title} from cart`}
            className="inline-flex min-h-11 items-center px-1 text-sm font-semibold text-danger underline-offset-4 hover:underline"
          >
            Remove
          </button>
        </div>
        {atMax && (
          <p className="mt-1 text-sm text-ink-muted">
            {item.maxQuantity === 1 ? 'Only 1 copy available.' : `Maximum of ${item.maxQuantity} per order.`}
          </p>
        )}
      </div>
    </li>
  )
}
