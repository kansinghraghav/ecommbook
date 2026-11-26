import { BookCarousel, BookCarouselSkeleton, BookGrid, BookGridSkeleton, useBestsellers, useFeaturedBooks, useNewArrivals } from '@/features/books'
import { ErrorState } from '@/shared/components/ui/ErrorState'
import { Section } from '@/shared/components/ui/Section'
import { BenefitsStrip } from './home/BenefitsStrip'
import { BestsellerList } from './home/BestsellerList'
import { CategoryTiles } from './home/CategoryTiles'
import { Hero } from './home/Hero'

export default function HomePage() {
  const featured = useFeaturedBooks()
  const bestsellers = useBestsellers(10)
  const newArrivals = useNewArrivals(5)

  return (
    <>
      <Hero showcase={featured.data ?? []} />
      <CategoryTiles />

      <Section title="Featured books" subtitle="Staff favourites this season" action={{ to: '/books', label: 'View all' }}>
        {featured.status === 'loading' && <BookCarouselSkeleton />}
        {featured.status === 'error' && <ErrorState onRetry={featured.retry} />}
        {featured.status === 'success' && <BookCarousel books={featured.data} label="Featured books carousel" />}
      </Section>

      <Section title="Best sellers" subtitle="What everyone is reading right now" className="bg-sand">
        {bestsellers.status === 'loading' && <BookGridSkeleton count={4} className="!grid-cols-1 md:!grid-cols-2" />}
        {bestsellers.status === 'error' && <ErrorState onRetry={bestsellers.retry} />}
        {bestsellers.status === 'success' && <BestsellerList books={bestsellers.data} />}
      </Section>

      <Section title="New arrivals" action={{ to: '/books?sort=newest', label: 'View all' }}>
        {newArrivals.status === 'loading' && <BookGridSkeleton />}
        {newArrivals.status === 'error' && <ErrorState onRetry={newArrivals.retry} />}
        {newArrivals.status === 'success' && <BookGrid books={newArrivals.data} />}
      </Section>

      <BenefitsStrip />
    </>
  )
}
