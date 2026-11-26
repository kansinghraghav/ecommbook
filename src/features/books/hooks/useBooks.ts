import { bookService } from '../api/bookService'
import { useAsync } from '@/shared/hooks/useAsync'
import type { Book } from '../types'

export const useFeaturedBooks = () => useAsync(() => bookService.getFeatured())
export const useBestsellers = (limit?: number) => useAsync(() => bookService.getBestsellers(limit), [limit])
export const useNewArrivals = (limit?: number) => useAsync(() => bookService.getNewArrivals(limit), [limit])
export const useAllBooks = () => useAsync(() => bookService.getAll())
export const useBook = (slug: string) => useAsync(() => bookService.getBySlug(slug), [slug])
export const useRelatedBooks = (book: Book, limit?: number) =>
  useAsync(() => bookService.getRelated(book, limit), [book.id, limit])
