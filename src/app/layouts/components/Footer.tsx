import { Link } from 'react-router-dom'
import { Container } from '@/shared/components/ui/Container'

const footerLinks = [
  { label: 'All books', to: '/books' },
  { label: 'Best sellers', to: '/books?sort=popularity' },
  { label: 'New arrivals', to: '/books?sort=newest' },
  { label: 'Cart', to: '/cart' },
]

export function Footer() {
  return (
    <footer className="mt-auto border-t border-line bg-surface">
      <Container className="grid gap-8 py-12 md:grid-cols-[2fr_1fr]">
        <div>
          <p className="font-serif text-2xl font-semibold text-primary">BookNest</p>
          <p className="mt-2 max-w-sm text-ink-muted">
            A small, carefully curated bookshop. Stories, ideas and the occasional rediscovered classic.
          </p>
        </div>
        <nav aria-label="Footer">
          <ul className="space-y-1">
            {footerLinks.map((link) => (
              <li key={link.label}>
                <Link to={link.to} className="inline-flex min-h-11 items-center text-ink-muted hover:text-ink hover:underline">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </Container>
      <div className="border-t border-line py-4 text-center text-sm text-ink-muted">
        © {new Date().getFullYear()} BookNest. Demo storefront.
      </div>
    </footer>
  )
}
