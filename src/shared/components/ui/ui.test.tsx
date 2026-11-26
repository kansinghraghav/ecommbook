import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { formatCurrency } from '@/shared/lib/formatCurrency'
import { cn } from '@/shared/lib/cn'
import { renderWithRouter } from '@/test/render'
import { Breadcrumbs } from './Breadcrumbs'
import { EmptyState } from './EmptyState'
import { ErrorState } from './ErrorState'
import { Price } from './Price'
import { QuantityStepper } from './QuantityStepper'
import { Rating } from './Rating'

describe('formatCurrency', () => {
  it.each([
    [0, '$0.00'],
    [5, '$0.05'],
    [999, '$9.99'],
    [1699, '$16.99'],
    [3500, '$35.00'],
    [123456, '$1,234.56'],
  ])('formats %i cents as %s', (cents, expected) => {
    expect(formatCurrency(cents)).toBe(expected)
  })
})

describe('cn', () => {
  it('joins truthy values and drops falsy ones', () => {
    expect(cn('a', false, null, undefined, 'b', '')).toBe('a b')
  })
})

describe('Price', () => {
  it('shows a single price when not on sale', () => {
    render(<Price cents={1699} />)
    expect(screen.getByText('$16.99')).toBeInTheDocument()
    expect(screen.queryByText(/original price/i)).not.toBeInTheDocument()
  })

  it('shows the original price struck through, with a screen-reader label, when on sale', () => {
    render(<Price cents={1200} originalCents={1500} />)
    expect(screen.getByText('$12.00')).toBeInTheDocument()
    expect(screen.getByText(/original price/i)).toBeInTheDocument()
    expect(screen.getByText('$15.00')).toBeInTheDocument()
  })

  it('ignores an original price that is not higher than the current one', () => {
    render(<Price cents={1500} originalCents={1500} />)
    expect(screen.queryByText(/original price/i)).not.toBeInTheDocument()
  })
})

describe('Rating', () => {
  it('exposes an accessible label with value and review count', () => {
    render(<Rating value={4.6} count={2140} />)
    expect(screen.getByRole('img', { name: 'Rated 4.6 out of 5 from 2,140 reviews' })).toBeInTheDocument()
  })

  it('omits the review count when not given', () => {
    render(<Rating value={3} />)
    expect(screen.getByRole('img', { name: 'Rated 3.0 out of 5' })).toBeInTheDocument()
  })

  it('clamps out-of-range values', () => {
    render(<Rating value={9} />)
    expect(screen.getByRole('img', { name: 'Rated 5.0 out of 5' })).toBeInTheDocument()
  })

  it('clamps negative values to zero', () => {
    render(<Rating value={-2} />)
    expect(screen.getByRole('img', { name: 'Rated 0.0 out of 5' })).toBeInTheDocument()
  })

  it('renders five stars with partial fill on the fractional one', () => {
    const { container } = render(<Rating value={4.6} />)
    const fills = [...container.querySelectorAll<HTMLElement>('span.overflow-hidden')].map((el) => el.style.width)
    expect(fills).toEqual(['100%', '100%', '100%', '100%', '60%'])
  })

  it('creates no duplicate DOM ids across many ratings', () => {
    const { container } = render(
      <>
        <Rating value={4.6} />
        <Rating value={4.6} />
        <Rating value={3.2} />
      </>,
    )
    expect(container.querySelectorAll('[id]')).toHaveLength(0)
  })
})

describe('QuantityStepper', () => {
  const setup = (props: Partial<React.ComponentProps<typeof QuantityStepper>> = {}) => {
    const onChange = vi.fn()
    render(<QuantityStepper value={3} max={10} onChange={onChange} label="Dune" {...props} />)
    return { onChange, user: userEvent.setup() }
  }

  it('increments and decrements', async () => {
    const { onChange, user } = setup()
    await user.click(screen.getByRole('button', { name: 'Increase quantity of Dune' }))
    expect(onChange).toHaveBeenLastCalledWith(4)
    await user.click(screen.getByRole('button', { name: 'Decrease quantity of Dune' }))
    expect(onChange).toHaveBeenLastCalledWith(2)
  })

  it('disables decrease at the minimum and increase at the maximum', () => {
    setup({ value: 1 })
    expect(screen.getByRole('button', { name: /decrease/i })).toBeDisabled()
    expect(screen.getByRole('button', { name: /increase/i })).toBeEnabled()
  })

  it('disables increase at the maximum', () => {
    setup({ value: 10 })
    expect(screen.getByRole('button', { name: /increase/i })).toBeDisabled()
  })

  it('commits a typed value on blur', async () => {
    const { onChange, user } = setup()
    const input = screen.getByRole('textbox', { name: 'Quantity of Dune' })
    await user.clear(input)
    await user.type(input, '7')
    await user.tab()
    expect(onChange).toHaveBeenLastCalledWith(7)
  })

  it('commits a typed value on Enter', async () => {
    const { onChange, user } = setup()
    const input = screen.getByRole('textbox', { name: 'Quantity of Dune' })
    await user.clear(input)
    await user.type(input, '5{Enter}')
    expect(onChange).toHaveBeenLastCalledWith(5)
  })

  it('clamps a typed value above max', async () => {
    const { onChange, user } = setup({ max: 4 })
    const input = screen.getByRole('textbox', { name: 'Quantity of Dune' })
    await user.clear(input)
    await user.type(input, '99')
    await user.tab()
    expect(onChange).toHaveBeenLastCalledWith(4)
  })

  it('resets an empty or zero entry to the minimum', async () => {
    const { onChange, user } = setup()
    const input = screen.getByRole('textbox', { name: 'Quantity of Dune' })
    await user.clear(input)
    await user.tab()
    expect(onChange).toHaveBeenLastCalledWith(1)
    await user.clear(input)
    await user.type(input, '0')
    await user.tab()
    expect(onChange).toHaveBeenLastCalledWith(1)
  })

  it('strips non-digits from typed input', async () => {
    const { user } = setup()
    const input = screen.getByRole('textbox', { name: 'Quantity of Dune' })
    await user.clear(input)
    await user.type(input, 'a-1.5e')
    expect(input).toHaveValue('15')
  })
})

describe('Breadcrumbs', () => {
  it('renders links for ancestors and marks the last item as the current page', () => {
    renderWithRouter(
      <Breadcrumbs
        items={[
          { label: 'Home', to: '/' },
          { label: 'Books', to: '/books' },
          { label: 'Dune' },
        ]}
      />,
    )
    expect(screen.getByRole('navigation', { name: 'Breadcrumb' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/')
    expect(screen.getByRole('link', { name: 'Books' })).toHaveAttribute('href', '/books')
    expect(screen.getByText('Dune')).toHaveAttribute('aria-current', 'page')
    expect(screen.queryByRole('link', { name: 'Dune' })).not.toBeInTheDocument()
  })
})

describe('EmptyState / ErrorState', () => {
  it('EmptyState shows title, description and action', () => {
    render(
      <EmptyState title="Nothing here" description="Try later">
        <button>Go</button>
      </EmptyState>,
    )
    expect(screen.getByRole('heading', { name: 'Nothing here' })).toBeInTheDocument()
    expect(screen.getByText('Try later')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Go' })).toBeInTheDocument()
  })

  it('ErrorState is announced as an alert and offers retry', async () => {
    const onRetry = vi.fn()
    render(<ErrorState message="Boom" onRetry={onRetry} />)
    expect(screen.getByRole('alert')).toHaveTextContent('Boom')
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(onRetry).toHaveBeenCalledOnce()
  })

  it('ErrorState hides the retry button when no handler is provided and has a default message', () => {
    render(<ErrorState />)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent(/could not load/i)
  })
})
