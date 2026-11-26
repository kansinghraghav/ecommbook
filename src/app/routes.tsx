import type { RouteObject } from 'react-router-dom'
import { RootLayout } from './layouts/RootLayout'
import RouteErrorPage from '@/pages/RouteErrorPage'

/**
 * Pages are lazy-loaded so each route ships its own chunk.
 * Kept separate from `router.tsx` so tests can mount the real route table in a memory router.
 */
export const routes: RouteObject[] = [
  {
    path: '/',
    element: <RootLayout />,
    errorElement: <RouteErrorPage />,
    children: [
      { index: true, lazy: async () => ({ Component: (await import('@/pages/HomePage')).default }) },
      { path: 'books', lazy: async () => ({ Component: (await import('@/pages/CatalogPage')).default }) },
      { path: 'category/:categorySlug', lazy: async () => ({ Component: (await import('@/pages/CatalogPage')).default }) },
      { path: 'books/:slug', lazy: async () => ({ Component: (await import('@/pages/BookDetailsPage')).default }) },
      { path: 'search', lazy: async () => ({ Component: (await import('@/pages/SearchPage')).default }) },
      { path: 'cart', lazy: async () => ({ Component: (await import('@/pages/CartPage')).default }) },
      { path: '*', lazy: async () => ({ Component: (await import('@/pages/NotFoundPage')).default }) },
    ],
  },
]
