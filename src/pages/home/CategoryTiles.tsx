import { Link } from 'react-router-dom'
import { useCategories } from '@/features/categories'
import { Section } from '@/shared/components/ui/Section'
import { Skeleton } from '@/shared/components/ui/Skeleton'
import { ErrorState } from '@/shared/components/ui/ErrorState'

export function CategoryTiles() {
  const { status, data, retry } = useCategories()

  return (
    <Section title="Browse by category" className="pb-0 lg:pb-0">
      {status === 'error' && <ErrorState onRetry={retry} />}
      {status === 'loading' && (
        <div role="status" aria-label="Loading categories" className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 lg:gap-4">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      )}
      {status === 'success' && (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 lg:gap-4">
          {data.map((category) => (
            <li key={category.id}>
              <Link
                to={`/category/${category.slug}`}
                className="flex h-full min-h-24 flex-col justify-between rounded-xl border border-line bg-surface p-4 transition-shadow duration-200 hover:shadow-raised"
              >
                <span className="font-serif text-lg leading-tight font-semibold text-primary">{category.name}</span>
                <span className="mt-2 text-sm text-accent">
                  Explore<span aria-hidden="true"> →</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Section>
  )
}
