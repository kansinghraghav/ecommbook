import { CloseIcon } from '@/shared/components/ui/CloseIcon'

export interface ActiveFilter {
  key: string
  label: string
  onRemove: () => void
}

/** Removable chips summarising the active filters. Renders nothing when there are none. */
export function ActiveFilters({ filters, onClearAll }: { filters: readonly ActiveFilter[]; onClearAll: () => void }) {
  if (filters.length === 0) return null

  return (
    <ul aria-label="Active filters" className="flex flex-wrap items-center gap-2">
      {filters.map((filter) => (
        <li key={filter.key}>
          <button
            type="button"
            onClick={filter.onRemove}
            aria-label={`Remove filter: ${filter.label}`}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-surface px-4 text-sm font-medium transition-colors hover:bg-sand"
          >
            {filter.label}
            <CloseIcon className="size-4" strokeWidth={2} />
          </button>
        </li>
      ))}
      {filters.length > 1 && (
        <li>
          <button
            type="button"
            onClick={onClearAll}
            className="inline-flex min-h-11 items-center px-2 text-sm font-semibold text-accent underline-offset-4 hover:underline"
          >
            Clear all
          </button>
        </li>
      )}
    </ul>
  )
}
