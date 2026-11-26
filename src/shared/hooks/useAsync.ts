import { useEffect, useState } from 'react'

export type AsyncState<T> =
  | { status: 'loading'; data: undefined; error: undefined }
  | { status: 'success'; data: T; error: undefined }
  | { status: 'error'; data: undefined; error: Error }

/**
 * Runs an async loader on mount (and whenever `deps` change), ignoring
 * results from stale calls so unmounted components never set state.
 * When `deps` change, the previous data stays visible until the new result arrives.
 */
export function useAsync<T>(loader: () => Promise<T>, deps: readonly unknown[] = []): AsyncState<T> & {
  retry: () => void
} {
  const [state, setState] = useState<AsyncState<T>>({
    status: 'loading',
    data: undefined,
    error: undefined,
  })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false

    loader().then(
      (data) => {
        if (!cancelled) setState({ status: 'success', data, error: undefined })
      },
      (error: unknown) => {
        if (!cancelled) {
          setState({
            status: 'error',
            data: undefined,
            error: error instanceof Error ? error : new Error(String(error)),
          })
        }
      },
    )

    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, attempt])

  const retry = () => {
    setState({ status: 'loading', data: undefined, error: undefined })
    setAttempt((n) => n + 1)
  }

  return { ...state, retry }
}
