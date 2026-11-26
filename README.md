# BookNest: eCommerce bookstore

BookNest is a responsive online bookstore frontend built with **React 19 and TypeScript**. Browse and search books, view details, and manage a shopping cart. There is no backend: data comes from an in-memory mock service layer, so the app runs with no setup beyond `npm install`.

## Features

- **Home**: hero, browse-by-category tiles, featured carousel, ranked best sellers, new arrivals.
- **Catalog** (`/books`, `/category/:slug`): filter by category and genre, sort, removable filter chips, and a bottom-sheet filter panel on mobile.
- **Search** (`/search?q=`): matches title, author, category and genre. It is case- and accent-insensitive, ranked by relevance, and updates as you type.
- **Book details** (`/books/:slug`): description, author, price (with discounts), ratings, stock status, quantity picker, related books, and a sticky add-to-cart bar on mobile.
- **Cart** (`/cart`): add, remove, change quantity, clear, line totals, subtotal, shipping and total. Persisted in `localStorage`.
- **Empty, loading and error states** everywhere, each with a way forward (retry, browse, clear).
- **Accessibility**: semantic landmarks, visible focus, `aria-live` updates, native `<dialog>` for menus and sheets, 44px touch targets.

### Business rules

| Rule | Value |
| --- | --- |
| Max quantity per book per order | 10 (and never more than stock) |
| Shipping | flat $4.99, **free from $35.00** |
| Currency | USD, stored as **integer cents** |
| Checkout | out of scope; the button is intentionally disabled |

## Tech stack

| Concern | Choice |
| --- | --- |
| UI | React 19, TypeScript (strict) |
| Build | Vite 8 |
| Routing | React Router 7 (lazy-loaded routes) |
| Cart state | Zustand with `persist` middleware |
| Styling | Tailwind CSS 4, fonts: Fraunces (headings) and Inter (body) |
| Tests | Vitest, jsdom, React Testing Library, user-event |
| Quality | ESLint (including `jsx-a11y` and `react-hooks`), `tsc` |

## Getting started

**Requirements:** Node.js 22.12 or newer (Vitest and jsdom need it; 24 or 26+ recommended) and npm. Check with `node -v`.

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually http://localhost:5173).

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server with hot reload |
| `npm run build` | Type-check, then create a production build in `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run the TypeScript compiler without emitting files |
| `npm test` | Run the whole test suite once |
| `npm run test:watch` | Re-run tests on file changes |

## Testing

```bash
npm test                      # all tests (211)
npm run test:watch            # watch mode
npx vitest run cartRules      # only files matching a name
npx vitest run -t "free shipping"   # only tests matching a title
```

Before opening a PR, make sure all four of these pass:

```bash
npm run typecheck && npm run lint && npm test && npm run build
```

The suite has four layers: unit tests for pure logic, the cart store and hooks; component tests; and integration tests that mount the real routes and mock services (`src/app/app.integration.test.tsx`). See [`docs/TESTING.md`](docs/TESTING.md) for the strategy, coverage map and known gaps. Responsive layout is not testable in jsdom and was verified manually in a real browser.

## Project structure

```text
src/
  app/            App shell: routes, router, root layout, header, footer, mobile menu
  pages/          One component per route; pages compose features
    home/ catalog/  Page-specific sections and helpers
  features/       Self-contained domains, each exposing a public index.ts
    books/          Types, service, hooks, BookCard / BookGrid / BookDetails, sorting + filtering
    categories/     Category service and hook
    cart/           Zustand store, pricing rules, cart components
    search/         Search bar, query hook, ranking logic
  shared/         Reusable, feature-agnostic code
    components/ui/  Button, Rating, Price, QuantityStepper, BottomSheet, ...
    hooks/          useAsync, useDebouncedValue, useDocumentTitle, useModalDialog
    lib/            cn(), formatCurrency()
  mocks/data/     Seed data: 24 books, 6 categories
  test/           Test setup, factories and render helpers
docs/             Testing strategy
```

### Architecture rules

- Pages compose features; features never import from another feature's internals. Cross-feature imports go through that feature's `index.ts`.
- `shared` never imports from `features`.
- Components never fetch data directly. They call hooks, which call the service layer.
- The **URL is the source of truth** for filters, sort and search, so pages are shareable and back/forward work.
- Path alias: `@/` maps to `src/`.

### Replacing the mock backend

Data access is behind small service interfaces (for example `BookService` in `src/features/books/api/bookService.ts`). To use a real API, implement the same interface with `fetch` calls. Components and hooks don't change. The mock services add about 150 ms of latency so loading states are visible.

## Troubleshooting

- **Port 5173 is busy**: Vite picks the next free port, or stop the other process.
- **Cart looks stale**: the cart is stored under the `booknest-cart` key in `localStorage`. Clear it in your browser's dev tools to reset.
- **Tests time out on a slow machine**: integration tests mount the whole app with mock latency. The timeout is set in `vite.config.ts` (`test.testTimeout`).
