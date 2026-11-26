import { describe, expect, it, vi } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { makeCategory } from '@/test/factories'
import { renderWithRouter } from '@/test/render'
import { MobileMenu } from './MobileMenu'

describe('MobileMenu', () => {
  const categories = [makeCategory(), makeCategory({ id: 'cat-kids', slug: 'kids', name: "Children's" })]

  it('lists all books and every category as links', () => {
    renderWithRouter(<MobileMenu open onClose={() => {}} categories={categories} />)
    const nav = screen.getByRole('navigation', { name: 'Mobile' })
    expect(nav).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'All books' })).toHaveAttribute('href', '/books')
    expect(screen.getByRole('link', { name: 'Fiction' })).toHaveAttribute('href', '/category/fiction')
    expect(screen.getByRole('link', { name: "Children's" })).toHaveAttribute('href', '/category/kids')
  })

  it('closes when a link or the close button is used', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    renderWithRouter(<MobileMenu open onClose={onClose} categories={categories} />)
    await user.click(screen.getByRole('link', { name: 'Fiction' }))
    expect(onClose).toHaveBeenCalledTimes(1)
    await user.click(screen.getByRole('button', { name: 'Close menu' }))
    expect(onClose).toHaveBeenCalledTimes(2)
  })
})
