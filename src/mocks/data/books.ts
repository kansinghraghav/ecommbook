import type { Book, BookCoverTheme } from '@/features/books/types'

/** Cover palettes. Foreground/background pairs all exceed 4.5:1 contrast. */
const themes = {
  navy: { background: '#1E2A47', foreground: '#FAF8F5', accent: '#E8B07A' },
  terracotta: { background: '#B4532A', foreground: '#FFF7F0', accent: '#F6D9B8' },
  forest: { background: '#2F6B4F', foreground: '#F4FAF6', accent: '#CFE8D8' },
  plum: { background: '#5B2A4E', foreground: '#FBF3F8', accent: '#F0C7E0' },
  sand: { background: '#E9DFC9', foreground: '#2B2118', accent: '#B4532A' },
  slate: { background: '#334155', foreground: '#F1F5F9', accent: '#FBBF24' },
  ocean: { background: '#0F4C5C', foreground: '#EAF6F8', accent: '#9FE0EA' },
  ink: { background: '#1C1917', foreground: '#FAF8F5', accent: '#E8B07A' },
} satisfies Record<string, BookCoverTheme>

type ThemeName = keyof typeof themes

interface Seed {
  title: string
  author: string
  category: string
  genres: string[]
  price: number
  was?: number
  rating: number
  count: number
  year: number
  pages: number
  theme: ThemeName
  description: string
  featured?: boolean
  rank?: number
  isNew?: boolean
  stock?: number
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

const seeds: Seed[] = [
  // Fiction
  {
    title: 'The Salt Orchard',
    author: 'Marguerite Voss',
    category: 'cat-fiction',
    genres: ['Literary'],
    price: 1699,
    rating: 4.6,
    count: 2140,
    year: 2023,
    pages: 368,
    theme: 'forest',
    featured: true,
    rank: 2,
    description:
      'Three generations of a coastal family tend a failing orchard while buried secrets rise with the tide. A tender, unhurried novel about inheritance and the land we choose to stay on.',
  },
  {
    title: 'Letters to a Quiet House',
    author: 'Daniel Okafor',
    category: 'cat-fiction',
    genres: ['Literary', 'Historical'],
    price: 1499,
    rating: 4.3,
    count: 986,
    year: 2022,
    pages: 312,
    theme: 'sand',
    description:
      'A widowed schoolteacher discovers a bundle of wartime letters hidden in the walls of her new home, and sets out to find who they were meant for.',
  },
  {
    title: 'A Summer of Small Fires',
    author: 'Imogen Hartley',
    category: 'cat-fiction',
    genres: ['Romance'],
    price: 1399,
    was: 1799,
    rating: 4.1,
    count: 1560,
    year: 2024,
    pages: 288,
    theme: 'terracotta',
    isNew: true,
    description:
      'Two rival chefs are forced to share a kitchen on a sun-baked island for one season. Sharp, funny and unexpectedly moving.',
  },
  {
    title: 'The Cartographer’s Daughter',
    author: 'Lucien Marchetti',
    category: 'cat-fiction',
    genres: ['Historical'],
    price: 1799,
    rating: 4.5,
    count: 1203,
    year: 2021,
    pages: 452,
    theme: 'plum',
    rank: 6,
    description:
      'Venice, 1571. A mapmaker’s daughter inherits an unfinished chart that could change the course of an empire, and make her many enemies.',
  },
  // Mystery & Thriller
  {
    title: 'No Light at Harrow Lane',
    author: 'Tessa Calloway',
    category: 'cat-mystery',
    genres: ['Mystery'],
    price: 1599,
    rating: 4.4,
    count: 3320,
    year: 2023,
    pages: 340,
    theme: 'ink',
    featured: true,
    rank: 1,
    description:
      'When the streetlights on Harrow Lane go out one by one, a retired detective realises someone is counting the days until the last one fails.',
  },
  {
    title: 'The Ninth Alibi',
    author: 'Rafael Ibarra',
    category: 'cat-mystery',
    genres: ['Crime', 'Mystery'],
    price: 1499,
    rating: 4.2,
    count: 1877,
    year: 2022,
    pages: 326,
    theme: 'slate',
    rank: 8,
    description:
      'Nine suspects, nine airtight stories, one impossible murder. A clever, fair-play puzzle for readers who like to keep score.',
  },
  {
    title: 'Cold Signal',
    author: 'Hanna Lindqvist',
    category: 'cat-mystery',
    genres: ['Thriller'],
    price: 1399,
    was: 1699,
    rating: 4.0,
    count: 742,
    year: 2024,
    pages: 298,
    theme: 'ocean',
    isNew: true,
    description:
      'A radio operator at an Arctic research station intercepts a distress call from a base that was abandoned twenty years ago.',
  },
  {
    title: 'Paper Ghosts',
    author: 'Owen Prescott',
    category: 'cat-mystery',
    genres: ['Crime'],
    price: 1299,
    rating: 3.9,
    count: 512,
    year: 2020,
    pages: 274,
    theme: 'sand',
    description:
      'A disgraced journalist is hired to write the memoir of a retired forger and begins to suspect the man is confessing to more than he admits.',
  },
  // Sci-Fi & Fantasy
  {
    title: 'The Long Tide Home',
    author: 'Amara Nwosu',
    category: 'cat-scifi',
    genres: ['Science Fiction'],
    price: 1799,
    rating: 4.7,
    count: 4105,
    year: 2023,
    pages: 496,
    theme: 'ocean',
    featured: true,
    rank: 3,
    description:
      'A generation ship drifts toward a world no one living will see. When the navigator dies, her apprentice finds the course has been quietly changed.',
  },
  {
    title: 'Ember and Thorn',
    author: 'Callum Reyes',
    category: 'cat-scifi',
    genres: ['Fantasy'],
    price: 1899,
    rating: 4.5,
    count: 2788,
    year: 2022,
    pages: 544,
    theme: 'terracotta',
    rank: 4,
    description:
      'In a kingdom where magic costs memory, a young apothecary trades her past to save her village and learns what the crown has forgotten.',
  },
  {
    title: 'Orbital Hymns',
    author: 'Yuki Takahashi',
    category: 'cat-scifi',
    genres: ['Science Fiction'],
    price: 1599,
    rating: 4.2,
    count: 931,
    year: 2024,
    pages: 320,
    theme: 'navy',
    isNew: true,
    description:
      'A linked set of stories about the people who keep a ring of space stations alive, and the songs they sing to make the silence bearable.',
  },
  {
    title: 'The Glass Wardens',
    author: 'Priya Venkataraman',
    category: 'cat-scifi',
    genres: ['Fantasy'],
    price: 1699,
    was: 1999,
    rating: 4.3,
    count: 1490,
    year: 2021,
    pages: 468,
    theme: 'plum',
    description:
      'The wardens of a mirrored city guard against what lives on the other side of the glass. One of them has started to answer back.',
  },
  // Non-Fiction
  {
    title: 'The Quiet Revolution of Bread',
    author: 'Elias Brandt',
    category: 'cat-nonfiction',
    genres: ['History'],
    price: 1999,
    rating: 4.4,
    count: 865,
    year: 2022,
    pages: 384,
    theme: 'sand',
    description:
      'A history of civilisation told through its most humble food, from sourdough in Sumer to the rise of the industrial loaf.',
  },
  {
    title: 'Deep Time, Shallow Lives',
    author: 'Dr. Naomi Fairweather',
    category: 'cat-nonfiction',
    genres: ['Science'],
    price: 2199,
    rating: 4.6,
    count: 1734,
    year: 2023,
    pages: 420,
    theme: 'forest',
    featured: true,
    rank: 5,
    description:
      'What four and a half billion years of Earth history can teach us about the brief, bright moment we occupy. Rigorous, lyrical and humbling.',
  },
  {
    title: 'What the River Kept',
    author: 'Samuel Adeyemi',
    category: 'cat-nonfiction',
    genres: ['Memoir'],
    price: 1599,
    rating: 4.5,
    count: 1021,
    year: 2024,
    pages: 272,
    theme: 'slate',
    isNew: true,
    description:
      'A memoir of growing up on a working riverboat, and of the family that held together by the water’s edge.',
  },
  {
    title: 'Maps of the Unseen',
    author: 'Clara Whitcombe',
    category: 'cat-nonfiction',
    genres: ['Science', 'History'],
    price: 1899,
    was: 2299,
    rating: 4.1,
    count: 604,
    year: 2020,
    pages: 356,
    theme: 'navy',
    description:
      'How scientists learned to chart the invisible: magnetic fields, ocean currents, and the architecture of the human mind.',
  },
  // Business & Tech
  {
    title: 'Small Teams, Big Leverage',
    author: 'Jordan Ellery',
    category: 'cat-business',
    genres: ['Business'],
    price: 2299,
    rating: 4.3,
    count: 2310,
    year: 2023,
    pages: 288,
    theme: 'ink',
    rank: 7,
    description:
      'A practical field guide to building focused teams that ship meaningful work, with fewer meetings and clearer ownership.',
  },
  {
    title: 'The Humble Algorithm',
    author: 'Mei-Ling Zhao',
    category: 'cat-business',
    genres: ['Technology'],
    price: 2499,
    rating: 4.6,
    count: 1456,
    year: 2024,
    pages: 340,
    theme: 'ocean',
    featured: true,
    isNew: true,
    description:
      'An accessible tour of the ideas behind modern software, and the case for building systems that know the limits of what they know.',
  },
  {
    title: 'Craft Before Scale',
    author: 'Andrés Molina',
    category: 'cat-business',
    genres: ['Business'],
    price: 1999,
    rating: 4.0,
    count: 689,
    year: 2021,
    pages: 264,
    theme: 'terracotta',
    description:
      'Why the best companies earn the right to grow by first becoming exceptional at something small.',
  },
  {
    title: 'Plain Language Programming',
    author: 'Grace Whitfield',
    category: 'cat-business',
    genres: ['Technology'],
    price: 2699,
    was: 3199,
    rating: 4.4,
    count: 977,
    year: 2022,
    pages: 412,
    theme: 'navy',
    description:
      'Write code that other people can read, change and trust. Patterns for clarity in any language, illustrated with real refactors.',
  },
  // Children's
  {
    title: 'Moss the Lantern Fox',
    author: 'Beatrix Alder',
    category: 'cat-kids',
    genres: ['Picture Book'],
    price: 1299,
    rating: 4.8,
    count: 2905,
    year: 2023,
    pages: 40,
    theme: 'forest',
    rank: 9,
    description:
      'A small fox carries a glowing lantern through the winter woods to help lost creatures find their way home.',
  },
  {
    title: 'The Clockwork Library',
    author: 'Theo Marlowe',
    category: 'cat-kids',
    genres: ['Middle Grade'],
    price: 1099,
    rating: 4.6,
    count: 1812,
    year: 2022,
    pages: 232,
    theme: 'plum',
    featured: true,
    rank: 10,
    description:
      'Ten-year-old Wren discovers a library whose books rearrange themselves at midnight, and a mystery waiting on the highest shelf.',
  },
  {
    title: 'Pip and the Paper Boat',
    author: 'Rosalind Finch',
    category: 'cat-kids',
    genres: ['Picture Book'],
    price: 999,
    was: 1299,
    rating: 4.7,
    count: 1340,
    year: 2024,
    pages: 36,
    theme: 'ocean',
    isNew: true,
    description:
      'After a storm, a paper boat carries Pip on a gentle adventure down the garden stream and out into the wide world.',
  },
  {
    title: 'The Star Collectors',
    author: 'Nadia Kowalski',
    category: 'cat-kids',
    genres: ['Middle Grade'],
    price: 1199,
    rating: 4.4,
    count: 702,
    year: 2021,
    pages: 256,
    theme: 'navy',
    description:
      'Two siblings sneak onto the roof every night to catch falling stars, until the sky starts asking for them back.',
  },
]

export const books: Book[] = seeds.map((seed, index) => ({
  id: `book-${String(index + 1).padStart(3, '0')}`,
  slug: slugify(seed.title),
  title: seed.title,
  author: seed.author,
  description: seed.description,
  priceCents: seed.price,
  originalPriceCents: seed.was,
  rating: seed.rating,
  ratingCount: seed.count,
  categoryId: seed.category,
  genres: seed.genres,
  publishedYear: seed.year,
  pageCount: seed.pages,
  isbn: `978-1-${String(5000 + index * 37).padStart(5, '0')}-${String(100 + index).padStart(3, '0')}-${index % 10}`,
  stock: seed.stock ?? 25,
  isFeatured: seed.featured ?? false,
  bestsellerRank: seed.rank,
  isNew: seed.isNew ?? false,
  cover: themes[seed.theme],
}))
