import { cn } from '@/shared/lib/cn'

export interface RatingProps {
  /** Average rating, 0 to 5. */
  value: number
  count?: number
  className?: string
}

const STAR_PATH =
  'M12 2.5l2.94 5.96 6.58.96-4.76 4.64 1.12 6.55L12 17.52l-5.88 3.09 1.12-6.55L2.48 9.42l6.58-.96L12 2.5z'

function Star({ fill }: { fill: number }) {
  const id = `star-${Math.round(fill * 100)}`
  return (
    <svg viewBox="0 0 24 24" className="size-4 shrink-0" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={id}>
          <stop offset={`${fill * 100}%`} stopColor="var(--color-star)" />
          <stop offset={`${fill * 100}%`} stopColor="var(--color-line)" />
        </linearGradient>
      </defs>
      <path d={STAR_PATH} fill={`url(#${id})`} />
    </svg>
  )
}

/**
 * Star rating. Stars are decorative; the numeric value and an accessible
 * label carry the meaning so colour is never the only signal.
 */
export function Rating({ value, count, className }: RatingProps) {
  const clamped = Math.min(Math.max(value, 0), 5)
  const label =
    count === undefined
      ? `Rated ${clamped.toFixed(1)} out of 5`
      : `Rated ${clamped.toFixed(1)} out of 5 from ${count.toLocaleString('en-US')} reviews`

  return (
    <div className={cn('flex flex-wrap items-center gap-x-1.5 text-sm', className)} role="img" aria-label={label}>
      <span className="flex" aria-hidden="true">
        {[0, 1, 2, 3, 4].map((index) => (
          <Star key={index} fill={Math.min(Math.max(clamped - index, 0), 1)} />
        ))}
      </span>
      <span className="font-medium text-ink" aria-hidden="true">
        {clamped.toFixed(1)}
      </span>
      {count !== undefined && (
        <span className="text-ink-muted" aria-hidden="true">
          ({count.toLocaleString('en-US')})
        </span>
      )}
    </div>
  )
}
