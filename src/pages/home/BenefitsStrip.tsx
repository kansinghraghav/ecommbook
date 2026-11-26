import { Container } from '@/shared/components/ui/Container'

const benefits = [
  { title: 'Free shipping', text: 'On orders over $35' },
  { title: 'Easy returns', text: '30 days, no questions asked' },
  { title: 'Secure checkout', text: 'Your details stay private' },
]

export function BenefitsStrip() {
  return (
    <section aria-label="Our promises" className="border-y border-line bg-surface">
      <Container>
        <ul className="grid divide-y divide-line sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {benefits.map((benefit) => (
            <li key={benefit.title} className="px-4 py-5 text-center">
              <p className="font-semibold text-primary">{benefit.title}</p>
              <p className="text-sm text-ink-muted">{benefit.text}</p>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  )
}
