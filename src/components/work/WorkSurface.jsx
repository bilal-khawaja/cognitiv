import { useDarkMode } from '@/hooks/useDarkMode'
import WorkBackdrop from './WorkBackdrop'

// One continuous page behind the sections inside it: the dot grid, the animated
// backdrop, and shadows only at the very top and bottom, so nothing marks where
// one section ends and the next begins.
function WorkSurface({ children }) {
  const dark = useDarkMode()

  return (
    <div className="work-dots relative overflow-clip bg-beige text-slate-950 dark:bg-black dark:text-off-white">
      <WorkBackdrop dark={dark} />
      {/* Shadows that blend into the hero and footer. The top one is flipped.
          Taller and deeper in dark mode, to fade out the bright backdrop. */}
      <div aria-hidden="true" className="edge-fade edge-fade-deep pointer-events-none absolute inset-x-0 top-0 h-[min(14rem,31svh)] rotate-180 dark:h-[min(30rem,42svh)] dark:landscape:h-[min(30rem,67svh)] dark:md:h-[min(30rem,67svh)]" />
      <div aria-hidden="true" className="edge-fade edge-fade-deep pointer-events-none absolute inset-x-0 bottom-0 h-[min(14rem,31svh)] dark:h-[min(30rem,42svh)] dark:landscape:h-[min(30rem,67svh)] dark:md:h-[min(30rem,67svh)]" />
      {children}
    </div>
  )
}

export default WorkSurface
