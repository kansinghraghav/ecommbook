import { useMemo } from 'react'
import { useAllBooks } from '@/features/books'
import { useCategories } from '@/features/categories'
import { searchBooks } from '../lib/searchBooks'
import type { BookSearchState } from '../types'

/** Loads the catalog and returns the books matching `query`, recomputed whenever the query changes. */
export function useBookSearch(query: string): BookSearchState {
  const booksState = useAllBooks()
  const categoriesState = useCategories()
  const { data: books } = booksState
  const { data: categories } = categoriesState

  const results = useMemo(
    () => (books && categories ? searchBooks(books, categories, query) : []),
    [books, categories, query],
  )

  const retry = () => {
    if (booksState.status === 'error') booksState.retry()
    if (categoriesState.status === 'error') categoriesState.retry()
  }

  if (booksState.status === 'error' || categoriesState.status === 'error') {
    return { status: 'error', results: [], retry }
  }
  if (!books || !categories) return { status: 'loading', results: [], retry }
  return { status: 'success', results, retry }
}
