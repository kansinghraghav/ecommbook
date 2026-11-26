import { cn } from '@/shared/lib/cn'

export interface EmptyStateProps {
  title: string
  description?: string
  /** Optional call to action, e.g. a "Clear filters" button. */
  children?: React.ReactNode
  className?: string
}

export function EmptyState({ title, description, children, className }: EmptyStateProps) {
  return (
    <div className={cn('rounded-xl border border-dashed border-line bg-surface px-6 py-12 text-center', className)}>
      <svg
        viewBox="0 0 24 24"
        className="mx-auto size-10 text-ink-muted"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5v-13ZM13 4h5.5A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5H13V4Z" />
      </svg>
      <h2 className="mt-4 font-sans text-lg font-semibold">{title}</h2>
      {description && <p className="mx-auto mt-1 max-w-sm text-ink-muted">{description}</p>}
      {children && <div className="mt-6 flex justify-center">{children}</div>}
    </div>
  )
}
