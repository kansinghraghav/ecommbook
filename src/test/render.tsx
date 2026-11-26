import type { ReactElement } from 'react'
import { render } from '@testing-library/react'
import { createMemoryRouter, RouterProvider, type RouteObject } from 'react-router-dom'

/** Renders UI inside a router so links, params and search params work. */
export function renderWithRouter(ui: ReactElement, { route = '/', path = '*' }: { route?: string; path?: string } = {}) {
  const routes: RouteObject[] = [{ path, element: ui }]
  const router = createMemoryRouter(routes, { initialEntries: [route] })
  return { router, ...render(<RouterProvider router={router} />) }
}

/** Renders a full route table (for navigation tests that move between pages). */
export function renderRoutes(routes: RouteObject[], route: string) {
  const router = createMemoryRouter(routes, { initialEntries: [route] })
  return { router, ...render(<RouterProvider router={router} />) }
}
