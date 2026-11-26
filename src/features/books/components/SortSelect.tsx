import { useId } from 'react'
import { SORT_OPTIONS, parseSortKey } from '../lib/catalog'
import type { BookSortKey } from '../types'

interface SortSelectProps {
  value: BookSortKey
  onChange: (sort: BookSortKey) => void
}

export function SortSelect({ value, onChange }: SortSelectProps) {
  const id = useId()

  return (
    <div className="flex items-center gap-2 text-sm">
      <label htmlFor={id} className="text-ink-muted">
        Sort by
      </label>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(parseSortKey(event.target.value))}
        className="min-h-11 rounded-md border border-line bg-surface px-3 text-base font-medium text-ink"
      >
        {SORT_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  )
}
