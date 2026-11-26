import { formatCurrency } from '@/shared/lib/formatCurrency'
import { cn } from '@/shared/lib/cn'

export interface PriceProps {
  cents: number
  originalCents?: number
  className?: string
}

export function Price({ cents, originalCents, className }: PriceProps) {
  const onSale = originalCents !== undefined && originalCents > cents

  return (
    <p className={cn('flex flex-wrap items-baseline gap-x-2', className)}>
      <span className={cn('font-semibold', onSale ? 'text-accent' : 'text-ink')}>{formatCurrency(cents)}</span>
      {onSale && (
        <>
          <s className="text-sm text-ink-muted">
            <span className="sr-only">Original price </span>
            {formatCurrency(originalCents)}
          </s>
        </>
      )}
    </p>
  )
}
