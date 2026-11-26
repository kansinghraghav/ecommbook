import type { Book } from '@/features/books'
import type { Category } from '@/features/categories'
import type { CartItem } from '@/features/cart'

const cover = { background: '#1E2A47', foreground: '#FAF8F5', accent: '#E8B07A' }

/** A valid book with sensible defaults; override only what a test cares about. */
export function makeBook(overrides: Partial<Book> = {}): Book {
  const id = overrides.id ?? 'book-1'
  return {
    id,
    slug: overrides.slug ?? id,
    title: 'Test Title',
    author: 'Test Author',
    description: 'A test description.',
    priceCents: 1500,
    rating: 4.5,
    ratingCount: 100,
    categoryId: 'cat-fiction',
    genres: ['Literary'],
    publishedYear: 2023,
    pageCount: 300,
    isbn: '978-0-00000-000-0',
    stock: 20,
    isFeatured: false,
    isNew: false,
    cover,
    ...overrides,
  }
}

export function makeCategory(overrides: Partial<Category> = {}): Category {
  return {
    id: 'cat-fiction',
    slug: 'fiction',
    name: 'Fiction',
    description: 'Novels and stories.',
    genres: ['Literary', 'Historical'],
    ...overrides,
  }
}

export function makeCartItem(overrides: Partial<CartItem> = {}): CartItem {
  return {
    bookId: 'book-1',
    slug: 'book-1',
    title: 'Test Title',
    author: 'Test Author',
    priceCents: 1500,
    quantity: 1,
    maxQuantity: 10,
    cover,
    ...overrides,
  }
}
