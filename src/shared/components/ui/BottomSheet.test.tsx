import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { BottomSheet } from './BottomSheet'

describe('BottomSheet', () => {
  it('opens and closes the native dialog with the `open` prop', () => {
    const { rerender } = render(
      <BottomSheet open={false} onClose={() => {}} title="Filters">
        <p>content</p>
      </BottomSheet>,
    )
    const dialog = document.querySelector('dialog')!
    expect(dialog).not.toHaveAttribute('open')

    rerender(
      <BottomSheet open onClose={() => {}} title="Filters">
        <p>content</p>
      </BottomSheet>,
    )
    expect(dialog).toHaveAttribute('open')
    expect(screen.getByRole('dialog', { name: 'Filters' })).toBeInTheDocument()
  })

  it('calls onClose from the close button and renders the footer', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    render(
      <BottomSheet open onClose={onClose} title="Filters" footer={<button>Show 5 books</button>}>
        <p>content</p>
      </BottomSheet>,
    )
    expect(screen.getByRole('button', { name: 'Show 5 books' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Close filters' }))
    expect(onClose).toHaveBeenCalled()
  })
})
