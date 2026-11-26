import { useEffect, useEffectEvent, useId, useRef, useState, type FormEvent } from 'react'
import { useLocation } from 'react-router-dom'
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue'
import { cn } from '@/shared/lib/cn'
import { SEARCH_PATH, useSearchQuery } from '../hooks/useSearchQuery'

const DEBOUNCE_MS = 250

interface SearchBarProps {
  className?: string
  focusOnMount?: boolean
  /** Called after the user submits with Enter (e.g. to collapse the mobile search panel). */
  onSubmitted?: () => void
}

/**
 * Search box that updates results as you type. The URL (`/search?q=…`) is the source of truth:
 * typing is debounced into the URL, and URL changes (back button, links) flow back into the input.
 */
export function SearchBar({ className, focusOnMount, onSubmitted }: SearchBarProps) {
  const inputId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const { query: urlQuery, setQuery } = useSearchQuery()
  const onSearchPage = useLocation().pathname === SEARCH_PATH

  const [text, setText] = useState(urlQuery)
  const [seenUrlQuery, setSeenUrlQuery] = useState(urlQuery)
  const [focused, setFocused] = useState(false)

  // URL → input. Skipped while the input has focus so a late navigation never overwrites what the user is typing.
  if (urlQuery !== seenUrlQuery) {
    setSeenUrlQuery(urlQuery)
    if (!focused) setText(urlQuery)
  }

  // Input → URL. The first search from another page adds a history entry; refinements replace it.
  const debouncedText = useDebouncedValue(text, DEBOUNCE_MS)
  const commit = useEffectEvent((value: string) => {
    const trimmed = value.trim()
    if (trimmed === urlQuery || (trimmed === '' && !onSearchPage)) return
    setQuery(trimmed, { replace: onSearchPage })
  })
  useEffect(() => commit(debouncedText), [debouncedText])

  useEffect(() => {
    if (focusOnMount) inputRef.current?.focus()
  }, [focusOnMount])

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const trimmed = text.trim()
    if (!trimmed) return
    setQuery(trimmed, { replace: onSearchPage })
    onSubmitted?.()
  }

  const handleClear = () => {
    setText('')
    if (onSearchPage) setQuery('', { replace: true })
    inputRef.current?.focus()
  }

  return (
    <form role="search" onSubmit={handleSubmit} className={cn('relative w-full', className)}>
      <label htmlFor={inputId} className="sr-only">
        Search books, authors or categories
      </label>
      <svg
        viewBox="0 0 24 24"
        className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-ink-muted"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        aria-hidden="true"
        focusable="false"
      >
        <circle cx="11" cy="11" r="6.5" />
        <path d="m20 20-4.2-4.2" />
      </svg>
      <input
        id={inputId}
        ref={inputRef}
        type="search"
        enterKeyHint="search"
        value={text}
        onChange={(event) => setText(event.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder="Search books, authors, categories…"
        autoComplete="off"
        className="min-h-11 w-full rounded-md border border-line bg-sand py-2 pr-11 pl-10 text-base text-ink placeholder:text-ink-muted focus:border-primary focus:bg-surface [&::-webkit-search-cancel-button]:appearance-none"
      />
      {text !== '' && (
        <button
          type="button"
          onClick={handleClear}
          aria-label="Clear search"
          className="absolute top-0 right-0 flex size-11 items-center justify-center rounded-md text-ink-muted hover:text-ink"
        >
          <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true" focusable="false">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      )}
    </form>
  )
}
