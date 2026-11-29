import { useEffect, useState } from 'react'

// True once the browser is idle after first render.
export function useIdleReady(timeout = 1500) {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    // Safari lacks requestIdleCallback.
    if (!window.requestIdleCallback) {
      const id = window.setTimeout(() => setReady(true), 200)
      return () => window.clearTimeout(id)
    }
    const id = window.requestIdleCallback(() => setReady(true), { timeout })
    return () => window.cancelIdleCallback(id)
  }, [timeout])

  return ready
}
