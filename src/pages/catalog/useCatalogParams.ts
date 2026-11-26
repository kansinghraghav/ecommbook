import { useCallback } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { DEFAULT_SORT, parseSortKey, type BookSortKey } from '@/features/books'

const GENRE_PARAM = 'genre'
const SORT_PARAM = 'sort'

/**
 * Catalog state lives in the URL: `/category/:categorySlug?genre=…&genre=…&sort=…`
 * (or `/books?…` for all categories), so listings are shareable and back/forward just work.
 */
export function useCatalogParams() {
  const { categorySlug } = useParams<{ categorySlug: string }>()
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()

  const genres = searchParams.getAll(GENRE_PARAM)
  const sort = parseSortKey(searchParams.get(SORT_PARAM))

  const setSort = useCallback(
    (next: BookSortKey) => {
      setSearchParams(
        (current) => {
          const params = new URLSearchParams(current)
          if (next === DEFAULT_SORT) params.delete(SORT_PARAM)
          else params.set(SORT_PARAM, next)
          return params
        },
        { replace: true },
      )
    },
    [setSearchParams],
  )

  const setGenres = useCallback(
    (next: readonly string[]) => {
      setSearchParams(
        (current) => {
          const params = new URLSearchParams(current)
          params.delete(GENRE_PARAM)
          next.forEach((genre) => params.append(GENRE_PARAM, genre))
          return params
        },
        { replace: true },
      )
    },
    [setSearchParams],
  )

  /** Switching category keeps the sort but drops genres, because genres belong to a category. */
  const setCategory = useCallback(
    (slug: string | undefined) => {
      const params = new URLSearchParams()
      if (sort !== DEFAULT_SORT) params.set(SORT_PARAM, sort)
      navigate({ pathname: slug ? `/category/${slug}` : '/books', search: params.toString() })
    },
    [navigate, sort],
  )

  const clearAll = useCallback(() => navigate('/books', { replace: true }), [navigate])

  return { categorySlug, genres, sort, setSort, setGenres, setCategory, clearAll }
}
