import { useCallback, useState } from 'react'

/** Runs `load` and hands the result to `apply` or `fail`, unless the returned cleanup ran first. */
export function runLoad<T>(load: () => Promise<T>, apply: (value: T) => void, fail: (error: unknown) => void): () => void {
  let active = true
  Promise.resolve()
    .then(load)
    .then(
      (value) => {
        if (active) apply(value)
      },
      (error: unknown) => {
        if (active) fail(error)
      },
    )
  return () => {
    active = false
  }
}

/** Rethrows an async error during render so the nearest error boundary shows it. */
export function useLoadFailure(): (error: unknown) => void {
  const [, setState] = useState()
  return useCallback((error: unknown) => {
    setState(() => {
      throw error
    })
  }, [])
}
