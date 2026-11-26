import { Link } from 'react-router-dom'
import { buttonStyles } from '@/shared/components/ui/Button'
import { formatCurrency } from '@/shared/lib/formatCurrency'
import { FREE_SHIPPING_THRESHOLD_CENTS, type CartTotals } from '../lib/cartRules'

/** Order summary: items, subtotal, shipping and total, plus progress toward free shipping. */
export function CartSummary({ totals }: { totals: CartTotals }) {
  const progress = Math.min(totals.subtotalCents / FREE_SHIPPING_THRESHOLD_CENTS, 1)

  return (
    <section aria-labelledby="order-summary" className="rounded-xl border border-line bg-surface p-5 sm:p-6">
      <h2 id="order-summary" className="font-sans text-lg font-semibold">
        Order summary
      </h2>

      <div className="mt-4">
        <p className="text-sm text-ink-muted">
          {totals.amountToFreeShippingCents > 0
            ? `Add ${formatCurrency(totals.amountToFreeShippingCents)} more for free shipping.`
            : 'You’ve unlocked free shipping.'}
        </p>
        <div
          role="progressbar"
          aria-label="Progress toward free shipping"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress * 100)}
          className="mt-2 h-2 overflow-hidden rounded-full bg-sand"
        >
          <div className="h-full rounded-full bg-success transition-[width] duration-300" style={{ width: `${progress * 100}%` }} />
        </div>
      </div>

      <dl className="mt-5 space-y-2 text-base">
        <div className="flex justify-between">
          <dt className="text-ink-muted">
            Subtotal ({totals.itemCount} {totals.itemCount === 1 ? 'item' : 'items'})
          </dt>
          <dd className="font-medium tabular-nums">{formatCurrency(totals.subtotalCents)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-ink-muted">Shipping</dt>
          <dd className="font-medium tabular-nums">{totals.shippingCents === 0 ? 'Free' : formatCurrency(totals.shippingCents)}</dd>
        </div>
        <div className="flex justify-between border-t border-line pt-3 text-lg font-semibold">
          <dt>Total</dt>
          <dd className="tabular-nums" aria-live="polite">
            {formatCurrency(totals.totalCents)}
          </dd>
        </div>
      </dl>

      {/* Checkout is out of scope for this phase, so the action is shown but not wired. */}
      <button
        type="button"
        disabled
        aria-describedby="checkout-note"
        className={buttonStyles({ variant: 'accent', size: 'lg', fullWidth: true, className: 'mt-5' })}
      >
        Checkout
      </button>
      <p id="checkout-note" className="mt-2 text-center text-sm text-ink-muted">
        Checkout isn’t available in this demo.
      </p>

      <Link to="/books" className="mt-3 flex min-h-11 items-center justify-center text-sm font-semibold text-accent underline-offset-4 hover:underline">
        Continue shopping
      </Link>
    </section>
  )
}
