import { useEffect, useRef, useState } from 'react'
import type { Book } from '@/features/books/types'
import { Button, type ButtonProps } from '@/shared/components/ui/Button'
import { maxQuantityFor } from '../lib/cartRules'
import { useCartStore } from '../store/cartStore'
import { useCartItemQuantity } from '../store/selectors'

interface AddToCartButtonProps {
  book: Book
  size?: ButtonProps['size']
  variant?: ButtonProps['variant']
  fullWidth?: boolean
  className?: string
  /** Units added per click. Defaults to 1; the store clamps it to what is allowed. */
  quantity?: number
}

const FEEDBACK_MS = 1800

export function AddToCartButton({ book, size = 'sm', variant = 'primary', fullWidth, className, quantity = 1 }: AddToCartButtonProps) {
  const addItem = useCartStore((state) => state.addItem)
  const inCart = useCartItemQuantity(book.id)
  const [justAdded, setJustAdded] = useState(false)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const max = maxQuantityFor(book.stock)
  const soldOut = max < 1
  const atLimit = !soldOut && inCart >= max

  const handleClick = () => {
    addItem(
      {
        bookId: book.id,
        slug: book.slug,
        title: book.title,
        author: book.author,
        priceCents: book.priceCents,
        cover: book.cover,
        stock: book.stock,
      },
      quantity,
    )
    setJustAdded(true)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setJustAdded(false), FEEDBACK_MS)
  }

  const label = soldOut
    ? `${book.title} is out of stock`
    : atLimit
      ? `${book.title}: maximum quantity of ${max} already in cart`
      : `Add ${book.title} to cart`

  return (
    <>
      <Button
        size={size}
        variant={justAdded ? 'secondary' : variant}
        fullWidth={fullWidth}
        className={className}
        disabled={soldOut || atLimit}
        onClick={handleClick}
        aria-label={label}
      >
        {soldOut ? 'Out of stock' : atLimit ? 'Max in cart' : justAdded ? 'Added ✓' : 'Add to cart'}
      </Button>
      <span className="sr-only" role="status" aria-live="polite">
        {justAdded ? `${book.title} added to cart. ${inCart} in cart.` : ''}
      </span>
    </>
  )
}
