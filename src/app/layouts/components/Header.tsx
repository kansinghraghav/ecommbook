import { useEffect, useRef, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { CartIcon } from '@/features/cart'
import { useCategories } from '@/features/categories'
import { SearchBar } from '@/features/search'
import { Container } from '@/shared/components/ui/Container'
import { IconButton } from '@/shared/components/ui/IconButton'
import { cn } from '@/shared/lib/cn'
import { MobileMenu } from './MobileMenu'

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'inline-flex min-h-11 items-center border-b-2 px-1 text-sm font-medium whitespace-nowrap transition-colors',
    isActive ? 'border-accent text-primary' : 'border-transparent text-ink-muted hover:text-ink',
  )

const iconProps = {
  viewBox: '0 0 24 24',
  className: 'size-6',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.75,
  strokeLinecap: 'round' as const,
  'aria-hidden': true,
  focusable: false,
}

export function Header() {
  const { data: categories = [] } = useCategories()
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const menuButtonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={cn(
        'sticky top-0 z-40 border-b border-line bg-surface/95 backdrop-blur transition-shadow duration-200',
        scrolled && 'shadow-sm',
      )}
    >
      <Container className="flex h-14 items-center gap-2 lg:h-16 lg:gap-8">
        <IconButton
          ref={menuButtonRef}
          label="Open menu"
          className="-ml-2 lg:hidden"
          aria-expanded={menuOpen}
          aria-haspopup="dialog"
          onClick={() => setMenuOpen(true)}
        >
          <svg {...iconProps}>
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
        </IconButton>

        <Link to="/" className="inline-flex min-h-11 items-center font-serif text-2xl font-semibold tracking-tight text-primary">
          BookNest
        </Link>

        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-5">
            <li>
              <NavLink to="/books" end className={navLinkClass}>
                All books
              </NavLink>
            </li>
            {/* Only two categories fit beside the search field at `lg`; the full set appears from `xl`. */}
            {categories.slice(0, 5).map((category, index) => (
              <li key={category.id} className={cn(index >= 2 && 'hidden xl:block')}>
                <NavLink to={`/category/${category.slug}`} className={navLinkClass}>
                  {category.name}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="hidden max-w-md flex-1 md:ml-auto md:block lg:ml-auto">
          <SearchBar />
        </div>

        <div className="ml-auto flex items-center md:ml-0">
          <IconButton
            label={searchOpen ? 'Close search' : 'Open search'}
            className="md:hidden"
            aria-expanded={searchOpen}
            aria-controls="mobile-search"
            onClick={() => setSearchOpen((open) => !open)}
          >
            <svg {...iconProps}>
              {searchOpen ? <path d="M6 6l12 12M18 6 6 18" /> : <><circle cx="11" cy="11" r="6.5" /><path d="m20 20-4.2-4.2" /></>}
            </svg>
          </IconButton>
          <CartIcon />
        </div>
      </Container>

      {searchOpen && (
        <div id="mobile-search" className="border-t border-line bg-surface md:hidden">
          <Container className="py-3">
            <SearchBar focusOnMount onSubmitted={() => setSearchOpen(false)} />
          </Container>
        </div>
      )}

      <MobileMenu
        open={menuOpen}
        categories={categories}
        onClose={() => {
          setMenuOpen(false)
          menuButtonRef.current?.focus()
        }}
      />
    </header>
  )
}
