import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, renderHook, waitFor } from '@testing-library/react'
import { useAsync } from './useAsync'
import { useDebouncedValue } from './useDebouncedValue'
import { useDocumentTitle } from './useDocumentTitle'

describe('useAsync', () => {
  it('goes loading → success', async () => {
    const { result } = renderHook(() => useAsync(() => Promise.resolve(42)))
    expect(result.current.status).toBe('loading')
    await waitFor(() => expect(result.current.status).toBe('success'))
    expect(result.current.data).toBe(42)
  })

  it('goes loading → error and wraps non-Error rejections', async () => {
    const { result } = renderHook(() => useAsync(() => Promise.reject('nope')))
    await waitFor(() => expect(result.current.status).toBe('error'))
    expect(result.current.error).toBeInstanceOf(Error)
    expect(result.current.error?.message).toBe('nope')
  })

  it('retry re-runs the loader and recovers', async () => {
    const loader = vi.fn().mockRejectedValueOnce(new Error('fail')).mockResolvedValueOnce('ok')
    const { result } = renderHook(() => useAsync(loader))
    await waitFor(() => expect(result.current.status).toBe('error'))

    act(() => result.current.retry())
    expect(result.current.status).toBe('loading')
    await waitFor(() => expect(result.current.status).toBe('success'))
    expect(result.current.data).toBe('ok')
    expect(loader).toHaveBeenCalledTimes(2)
  })

  it('re-runs when deps change and ignores the stale result', async () => {
    let resolveFirst: (value: string) => void = () => {}
    const loader = vi.fn((key: string) =>
      key === 'a' ? new Promise<string>((resolve) => (resolveFirst = resolve)) : Promise.resolve('b-result'),
    )
    const { result, rerender } = renderHook(({ key }) => useAsync(() => loader(key), [key]), { initialProps: { key: 'a' } })
    rerender({ key: 'b' })
    await waitFor(() => expect(result.current.data).toBe('b-result'))

    await act(async () => resolveFirst('a-result'))
    expect(result.current.data).toBe('b-result')
  })

  it('does not update state after unmount', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    let resolve: (value: number) => void = () => {}
    const { unmount } = renderHook(() => useAsync(() => new Promise<number>((r) => (resolve = r))))
    unmount()
    await act(async () => resolve(1))
    expect(error).not.toHaveBeenCalled()
  })
})

describe('useDebouncedValue', () => {
  afterEach(() => vi.useRealTimers())

  it('only publishes the latest value after the delay', () => {
    vi.useFakeTimers()
    const { result, rerender } = renderHook(({ value }) => useDebouncedValue(value, 250), { initialProps: { value: 'a' } })
    expect(result.current).toBe('a')

    rerender({ value: 'ab' })
    act(() => void vi.advanceTimersByTime(200))
    rerender({ value: 'abc' })
    act(() => void vi.advanceTimersByTime(200))
    expect(result.current).toBe('a')

    act(() => void vi.advanceTimersByTime(60))
    expect(result.current).toBe('abc')
  })
})

describe('useDocumentTitle', () => {
  it('sets "<title> | BookNest" and restores the previous title on unmount', () => {
    document.title = 'Original'
    const { unmount } = renderHook(() => useDocumentTitle('Cart'))
    expect(document.title).toBe('Cart | BookNest')
    unmount()
    expect(document.title).toBe('Original')
  })

  it('leaves the title alone while it is undefined', () => {
    document.title = 'Original'
    renderHook(() => useDocumentTitle(undefined))
    expect(document.title).toBe('Original')
  })
})
