import { useId } from 'react'
import type { Category } from '@/features/categories'

export interface FilterPanelProps {
  categories: readonly Category[]
  /** Number of books per category id, ignoring genre filters. */
  categoryCounts: Readonly<Record<string, number>>
  /** Number of books per genre within the current category, ignoring genre filters. */
  genreCounts: Readonly<Record<string, number>>
  selectedCategoryId?: string
  /** Genres that can be chosen for the current category. */
  availableGenres: readonly string[]
  selectedGenres: readonly string[]
  onCategoryChange: (categorySlug: string | undefined) => void
  onGenreToggle: (genre: string) => void
}

const optionClass =
  'flex min-h-11 cursor-pointer items-center gap-3 rounded-md px-2 text-base hover:bg-sand has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus'

const inputClass = 'size-5 shrink-0 accent-primary focus-visible:outline-none'

/** Category (single choice) and genre (multi choice) filters. Purely presentational. */
export function FilterPanel({
  categories,
  categoryCounts,
  genreCounts,
  selectedCategoryId,
  availableGenres,
  selectedGenres,
  onCategoryChange,
  onGenreToggle,
}: FilterPanelProps) {
  const groupName = useId()
  const totalCount = Object.values(categoryCounts).reduce((sum, count) => sum + count, 0)

  return (
    <div className="space-y-6">
      <fieldset>
        <legend className="mb-1 font-sans text-sm font-semibold tracking-wide text-ink-muted uppercase">Category</legend>
        <label className={optionClass}>
          <input
            type="radio"
            name={groupName}
            className={inputClass}
            checked={selectedCategoryId === undefined}
            onChange={() => onCategoryChange(undefined)}
          />
          <span className="flex-1">All categories</span>
          <span className="text-sm text-ink-muted">{totalCount}</span>
        </label>
        {categories.map((category) => (
          <label key={category.id} className={optionClass}>
            <input
              type="radio"
              name={groupName}
              className={inputClass}
              checked={selectedCategoryId === category.id}
              onChange={() => onCategoryChange(category.slug)}
            />
            <span className="flex-1">{category.name}</span>
            <span className="text-sm text-ink-muted">{categoryCounts[category.id] ?? 0}</span>
          </label>
        ))}
      </fieldset>

      <fieldset>
        <legend className="mb-1 font-sans text-sm font-semibold tracking-wide text-ink-muted uppercase">Genre</legend>
        {availableGenres.map((genre) => (
          <label key={genre} className={optionClass}>
            <input
              type="checkbox"
              className={inputClass}
              checked={selectedGenres.includes(genre)}
              onChange={() => onGenreToggle(genre)}
            />
            <span className="flex-1">{genre}</span>
            <span className="text-sm text-ink-muted">{genreCounts[genre] ?? 0}</span>
          </label>
        ))}
      </fieldset>
    </div>
  )
}
