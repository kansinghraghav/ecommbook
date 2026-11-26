export { AddToCartButton } from './components/AddToCartButton'
export { CartIcon } from './components/CartIcon'
export { CartItemRow } from './components/CartItemRow'
export { CartSummary } from './components/CartSummary'
export {
  FREE_SHIPPING_THRESHOLD_CENTS,
  MAX_QUANTITY_PER_ITEM,
  SHIPPING_FLAT_RATE_CENTS,
  calculateCartTotals,
  clampQuantity,
  maxQuantityFor,
  type CartTotals,
} from './lib/cartRules'
export { useCartStore } from './store/cartStore'
export { useCartItemCount, useCartItemQuantity, useCartItems, useCartTotals } from './store/selectors'
export type { CartItem } from './types'
