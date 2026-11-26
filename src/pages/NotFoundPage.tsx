import { Link } from 'react-router-dom'
import { buttonStyles } from '@/shared/components/ui/Button'
import { Container } from '@/shared/components/ui/Container'
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle'

export default function NotFoundPage() {
  useDocumentTitle('Page not found')

  return (
    <Container className="py-20 text-center">
      <p className="font-serif text-6xl font-semibold text-accent">404</p>
      <h1 className="mt-2 text-3xl">Page not found</h1>
      <p className="mx-auto mt-3 max-w-md text-ink-muted">That page doesn’t exist, or the book has moved shelves.</p>
      <Link to="/" className={buttonStyles({ className: 'mt-6' })}>
        Back to home
      </Link>
    </Container>
  )
}
