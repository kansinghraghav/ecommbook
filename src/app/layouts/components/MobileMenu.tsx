import { Link, NavLink } from 'react-router-dom'
import type { Category } from '@/features/categories'
import { CloseIcon } from '@/shared/components/ui/CloseIcon'
import { IconButton } from '@/shared/components/ui/IconButton'
import { useModalDialog } from '@/shared/hooks/useModalDialog'
import { cn } from '@/shared/lib/cn'

interface MobileMenuProps {
  open: boolean
  onClose: () => void
  categories: Category[]
}

const linkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'flex min-h-11 items-center rounded-md px-3 text-base font-medium',
    isActive ? 'bg-sand text-primary' : 'text-ink hover:bg-sand',
  )

/**
 * Left-hand navigation drawer built on the native <dialog> element, which
 * provides focus trapping, Esc-to-close, inert background and focus restoration.
 */
export function MobileMenu({ open, onClose, categories }: MobileMenuProps) {
  const dialogRef = useModalDialog(open)

  return (
    // Backdrop click is a mouse convenience only; Esc and the close button cover keyboard users.
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions
    <dialog
      ref={dialogRef}
      aria-label="Main menu"
      onClose={onClose}
      onClick={(event) => {
        // Clicks on the backdrop target the dialog element itself.
        if (event.target === event.currentTarget) onClose()
      }}
      className="m-0 h-full max-h-none w-[min(20rem,85vw)] max-w-none bg-surface p-0 shadow-overlay backdrop:bg-ink/50"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b border-line px-4 py-2">
          <Link to="/" onClick={onClose} className="inline-flex min-h-11 items-center font-serif text-2xl font-semibold text-primary">
            BookNest
          </Link>
          <IconButton label="Close menu" onClick={onClose}>
            <CloseIcon />
          </IconButton>
        </div>
        <nav aria-label="Mobile" className="flex-1 overflow-y-auto p-3">
          <ul className="space-y-1">
            <li>
              <NavLink to="/books" className={linkClass} onClick={onClose}>
                All books
              </NavLink>
            </li>
            <li className="px-3 pt-4 pb-1 text-xs font-semibold tracking-wide text-ink-muted uppercase" role="presentation">
              Categories
            </li>
            {categories.map((category) => (
              <li key={category.id}>
                <NavLink to={`/category/${category.slug}`} className={linkClass} onClick={onClose}>
                  {category.name}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </dialog>
  )
}
