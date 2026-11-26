import { useId } from 'react'
import { Link } from 'react-router-dom'
import { Container } from './Container'
import { cn } from '@/shared/lib/cn'

export interface SectionProps {
  title: string
  subtitle?: string
  /** Optional "View all" style link shown beside the title. */
  action?: { to: string; label: string }
  children: React.ReactNode
  className?: string
}

/** Page section with a labelled heading, consistent vertical rhythm (48px → 80px). */
export function Section({ title, subtitle, action, children, className }: SectionProps) {
  const headingId = useId()

  return (
    <section aria-labelledby={headingId} className={cn('py-12 lg:py-20', className)}>
      <Container>
        <div className="mb-6 flex items-end justify-between gap-4 lg:mb-8">
          <div>
            <h2 id={headingId} className="text-2xl sm:text-3xl">
              {title}
            </h2>
            {subtitle && <p className="mt-1 text-ink-muted">{subtitle}</p>}
          </div>
          {action && (
            <Link
              to={action.to}
              className="inline-flex min-h-11 items-center text-sm font-semibold whitespace-nowrap text-accent underline-offset-4 hover:underline"
            >
              {action.label}
              <span aria-hidden="true" className="ml-1">
                →
              </span>
            </Link>
          )}
        </div>
        {children}
      </Container>
    </section>
  )
}
