# Testing strategy

Run: `npm test` (once) · `npm run test:watch` · type-check `npx tsc -b` · lint `npx eslint .` · `npm run build`.

Stack: Vitest + jsdom, React Testing Library, user-event, jest-dom. Config lives in `vite.config.ts`; shared helpers in `src/test/`.

## Pyramid

| Layer | Files | What it proves |
| --- | --- | --- |
| Unit (pure logic) | `cartRules.test.ts`, `catalog.test.ts`, `searchBooks.test.ts` | Price/quantity maths, sorting, filtering, search ranking |
| Unit (state) | `cartStore.test.ts` | Add / update / remove / clear, clamping, persistence, corrupt or tampered storage, storage failures |
| Unit (hooks) | `hooks.test.tsx` | `useAsync` (retry, stale results, unmount), `useDebouncedValue`, `useDocumentTitle` |
| Component | `ui.test.tsx`, `cart.test.tsx`, `catalog.test.tsx`, `BottomSheet.test.tsx`, `MobileMenu.test.tsx` | Rendering, accessible names, interaction, disabled/limit states |
| Integration | `src/app/app.integration.test.tsx` | Real route table, layout, pages, hooks, store and mock services together |

Integration tests fake nothing except injected failures (`vi.spyOn(bookService, …)`), so they exercise the same code path as the browser.

## Requirement coverage

| Area | Covered by |
| --- | --- |
| Homepage rendering | Integration: hero, 6 category tiles, featured / best sellers / new arrivals, section error + retry |
| Listing and filtering | Integration: `/books`, `/category/:slug`, genre checkboxes, removable chips, category switch, sort, URL ↔ state sync. Unit: `buildCatalogView`, `filterBooks`, `sortBooks` |
| Search | Integration: title / author / category / genre, case and accent insensitivity, debounce, Enter, blank input, URL → input sync, no-results, error + retry. Unit: `searchBooks` |
| Details navigation | Integration: card → details, breadcrumbs, category and genre chips, related books, unknown slug, error + retry |
| Cart operations | Integration + unit: add (card and details), stepper, remove, clear, persistence, header badge |
| Quantity and price maths | Unit `cartRules` (free-shipping boundaries at $35, $4.99 flat rate, per-order limit 10, stock cap); integration on `/cart` (line total, subtotal, shipping, total, progress message) |
| Error and empty states | Empty cart, empty search, no results, empty catalog, category not found, book not found, 404, failing services with retry |
| Accessibility | Queries use roles and accessible names throughout; live regions (`role="status"`) are asserted |

## Known gaps and limitations

- **Responsive layout is not tested here.** jsdom has no layout engine or CSS (`css: false`), so breakpoints, grid columns, the sticky mobile bar, scroll-snap and 44px touch targets can't be asserted. These were verified by a manual headless-Chrome audit (6 widths, 11 routes, 0 issues). A Playwright suite would automate that, and none is installed.
- **No real-browser E2E or visual regression.** `<dialog>` modal behaviour (focus trap, Esc) and `IntersectionObserver` are stubbed in `src/test/setup.ts`, so only the open/close wiring is tested.
- **Mock backend only.** Service tests don't exist because services are in-memory; add contract tests when an HTTP implementation replaces them.
- **No coverage tool installed.** Add `@vitest/coverage-v8` if a threshold is wanted.
- **Cross-tab sync** (`storage` event rehydration) is not tested.
- **Checkout** is out of scope and the button is intentionally disabled.
- Not tested: `Footer`, `BenefitsStrip`, `Hero` in isolation (covered only indirectly by the homepage test); `BookCover` text fitting (visual).
