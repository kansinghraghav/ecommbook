import type { Category } from '@/features/categories/types'

export const categories: Category[] = [
  {
    id: 'cat-fiction',
    slug: 'fiction',
    name: 'Fiction',
    description: 'Literary and contemporary novels.',
    genres: ['Literary', 'Historical', 'Romance'],
  },
  {
    id: 'cat-mystery',
    slug: 'mystery-thriller',
    name: 'Mystery & Thriller',
    description: 'Whodunits, noir and page-turners.',
    genres: ['Mystery', 'Thriller', 'Crime'],
  },
  {
    id: 'cat-scifi',
    slug: 'sci-fi-fantasy',
    name: 'Sci-Fi & Fantasy',
    description: 'Other worlds, near futures and old magic.',
    genres: ['Science Fiction', 'Fantasy'],
  },
  {
    id: 'cat-nonfiction',
    slug: 'non-fiction',
    name: 'Non-Fiction',
    description: 'History, science, memoir and big ideas.',
    genres: ['History', 'Science', 'Memoir'],
  },
  {
    id: 'cat-business',
    slug: 'business-tech',
    name: 'Business & Tech',
    description: 'Work, craft and the technology around us.',
    genres: ['Business', 'Technology'],
  },
  {
    id: 'cat-kids',
    slug: 'kids',
    name: "Children's",
    description: 'Picture books and stories for young readers.',
    genres: ['Picture Book', 'Middle Grade'],
  },
]
