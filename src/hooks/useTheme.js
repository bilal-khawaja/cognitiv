import { useDarkMode } from './useDarkMode'

export function useTheme() {
  // index.html sets the initial class before React loads.
  const dark = useDarkMode()

  // Save only on click, so visitors who never choose keep their OS setting.
  const toggle = () => {
    const next = !dark
    document.documentElement.classList.toggle('dark', next)
    try {
      localStorage.setItem('theme', next ? 'dark' : 'light')
    } catch {
      // Storage can be blocked. The theme still applies for this visit.
    }
  }

  return { dark, toggle }
}
