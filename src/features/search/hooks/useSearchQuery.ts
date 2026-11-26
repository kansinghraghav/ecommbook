import { useCallback } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'

export const SEARCH_PATH = '/search'
const QUERY_PARAM = 'q'

interface SetQueryOptions {
  /** Replace the current history entry instead of adding one (used while typing). */
  replace?: boolean
}

/**
 * The search query lives in the URL (`/search?q=…`), so results are shareable,
 * survive a reload, and the back button restores the previous search.
 */
export function useSearchQuery() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const query = searchParams.get(QUERY_PARAM) ?? ''

  /** Navigates to the results page. An empty query goes to `/search` with no `q`. */
  const setQuery = useCallback(
    (next: string, { replace = false }: SetQueryOptions = {}) => {
      const trimmed = next.trim()
      navigate(
        { pathname: SEARCH_PATH, search: trimmed ? `?${new URLSearchParams({ [QUERY_PARAM]: trimmed })}` : '' },
        { replace },
      )
    },
    [navigate],
  )

  return { query, setQuery }
}
