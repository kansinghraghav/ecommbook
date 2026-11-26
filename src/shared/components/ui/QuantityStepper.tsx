import { useId, useState } from 'react'

export interface QuantityStepperProps {
  value: number
  min?: number
  max: number
  onChange: (quantity: number) => void
  /** Used in accessible names, e.g. the book title. */
  label: string
}

const stepButton =
  'flex size-11 items-center justify-center text-ink transition-colors hover:bg-sand disabled:cursor-not-allowed disabled:text-ink-muted/50 disabled:hover:bg-transparent'

/**
 * Quantity control: − / editable number / +. Buttons disable at the limits.
 * Typed values are kept as text while editing and committed on blur or Enter,
 * where anything invalid (empty, NaN, out of range) is clamped to a legal quantity.
 */
export function QuantityStepper({ value, min = 1, max, onChange, label }: QuantityStepperProps) {
  const inputId = useId()
  const [draft, setDraft] = useState<string | null>(null)

  const commit = () => {
    if (draft === null) return
    const parsed = draft.trim() === '' ? Number.NaN : Number(draft)
    onChange(Number.isNaN(parsed) ? min : Math.min(Math.max(Math.trunc(parsed), min), max))
    setDraft(null)
  }

  return (
    <div role="group" aria-label={`Quantity for ${label}`} className="inline-flex items-center rounded-md border border-line bg-surface">
      <button
        type="button"
        className={stepButton}
        aria-label={`Decrease quantity of ${label}`}
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
      >
        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" focusable="false">
          <path d="M5 12h14" />
        </svg>
      </button>

      <label htmlFor={inputId} className="sr-only">
        Quantity of {label}
      </label>
      <input
        id={inputId}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        value={draft ?? String(value)}
        onChange={(event) => setDraft(event.target.value.replace(/[^\d]/g, '').slice(0, 3))}
        onFocus={(event) => event.target.select()}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.preventDefault()
            commit()
          }
        }}
        className="h-11 w-12 border-x border-line bg-transparent text-center text-base font-medium text-ink tabular-nums"
      />

      <button
        type="button"
        className={stepButton}
        aria-label={`Increase quantity of ${label}`}
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
      >
        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" focusable="false">
          <path d="M12 5v14M5 12h14" />
        </svg>
      </button>
    </div>
  )
}
