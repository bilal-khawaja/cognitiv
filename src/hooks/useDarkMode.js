import { useSyncExternalStore } from 'react'

// The .dark class on <html> is the single source of truth for the theme.
function subscribe(onChange) {
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, { attributeFilter: ['class'] })
  return () => observer.disconnect()
}

export function useDarkMode() {
  return useSyncExternalStore(subscribe, () =>
    document.documentElement.classList.contains('dark'),
  )
}
