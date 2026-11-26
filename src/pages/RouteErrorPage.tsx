import { isRouteErrorResponse, Link, useRouteError } from 'react-router-dom'
import { buttonStyles } from '@/shared/components/ui/Button'
import { Container } from '@/shared/components/ui/Container'

/** Route-level error boundary UI: shown for unexpected render or lazy-load failures. */
export default function RouteErrorPage() {
  const error = useRouteError()
  const message = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : 'An unexpected error occurred while loading this page.'

  return (
    <Container className="py-20 text-center" role="alert">
      <h1 className="text-3xl">Something went wrong</h1>
      <p className="mx-auto mt-3 max-w-md text-ink-muted">{message}</p>
      <Link to="/" reloadDocument className={buttonStyles({ className: 'mt-6' })}>
        Back to home
      </Link>
    </Container>
  )
}
