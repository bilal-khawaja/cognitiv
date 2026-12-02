import { useTheme } from '../hooks/useTheme'

// The icon shows the mode a click switches to.
function ThemeToggle({ className = '' }) {
  const { dark, toggle } = useTheme()
  const label = dark ? 'Switch to light mode' : 'Switch to dark mode'

  return (
    <button
      type="button"
      onClick={toggle}
      // A mouse press neither focuses the button nor starts a text selection,
      // so clicking never draws an outline. Keyboard focus still works.
      onMouseDown={(event) => event.preventDefault()}
      aria-label={label}
      title={label}
      className={`flex cursor-pointer items-center justify-center p-0 before:absolute before:-inset-2.5 before:content-[''] outline-none select-none [-webkit-tap-highlight-color:transparent] focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current ${className}`}
    >
      <span aria-hidden="true" className="material-symbols-outlined">
        {dark ? 'light_mode' : 'dark_mode'}
      </span>
    </button>
  )
}

export default ThemeToggle
