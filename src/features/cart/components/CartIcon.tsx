import { Link } from 'react-router-dom'
import { useCartItemCount } from '../store/selectors'

const MAX_DISPLAY = 99

export function CartIcon() {
  const count = useCartItemCount()
  const display = count > MAX_DISPLAY ? `${MAX_DISPLAY}+` : String(count)
  const label = count === 1 ? 'Cart, 1 item' : `Cart, ${count} items`

  return (
    <Link
      to="/cart"
      aria-label={label}
      className="relative inline-flex size-11 items-center justify-center rounded-md text-ink transition-colors duration-150 hover:bg-sand"
    >
      <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
        <path d="M3 4h2.2l2.1 10.2a1.5 1.5 0 0 0 1.5 1.2h8.1a1.5 1.5 0 0 0 1.5-1.1L20 8H6.2" />
        <circle cx="9.5" cy="19.5" r="1.25" />
        <circle cx="16.5" cy="19.5" r="1.25" />
      </svg>
      {count > 0 && (
        <span
          aria-hidden="true"
          key={count}
          className="absolute top-0.5 right-0.5 flex min-w-5 animate-[pop_250ms_ease-out] items-center justify-center rounded-full bg-accent px-1 text-xs leading-5 font-semibold text-white"
        >
          {display}
        </span>
      )}
    </Link>
  )
}
