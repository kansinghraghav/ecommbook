import { Link } from 'react-router-dom'
import { cn } from '@/shared/lib/cn'

export interface BreadcrumbItem {
  label: string
  /** Omit on the last item: it represents the current page. */
  to?: string
}

/** Trail of links ending with the current page (marked `aria-current="page"`). */
export function Breadcrumbs({ items, className }: { items: readonly BreadcrumbItem[]; className?: string }) {
  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className="flex flex-wrap items-center gap-x-1 text-sm text-ink-muted">
        {items.map((item, index) => {
          const isLast = index === items.length - 1
          return (
            <li key={`${item.label}-${index}`} className="flex min-w-0 items-center gap-x-1">
              {item.to && !isLast ? (
                <Link to={item.to} className="inline-flex min-h-11 items-center underline-offset-4 hover:text-ink hover:underline">
                  {item.label}
                </Link>
              ) : (
                <span aria-current={isLast ? 'page' : undefined} className={cn('truncate', isLast && 'font-medium text-ink')}>
                  {item.label}
                </span>
              )}
              {!isLast && (
                <span aria-hidden="true" className="px-1">
                  /
                </span>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
