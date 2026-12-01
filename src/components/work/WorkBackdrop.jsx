import { lazy, Suspense, useRef, useState } from 'react'
import { useInView } from '@/hooks/useInView'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { usePageVisible } from '@/hooks/usePageVisible'
import ErrorBoundary from '../ErrorBoundary'

// Loaded separately, and only once it's needed.
const WorkGlassShader = lazy(() => import('./WorkGlassShader'))

// Fills the section with one screen-sized picture that stays in place while the
// content scrolls over it. Stretching one over the whole tall section would be
// several times more to draw.
function WorkBackdrop({ dark }) {
  const ref = useRef(null)
  const inView = useInView(ref)
  const pageVisible = usePageVisible()
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  const [seen, setSeen] = useState(false)
  if (inView && !seen) setSeen(true)

  return (
    <div ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0">
      <div className="sticky top-0 h-svh max-h-full overflow-hidden">
        {seen && (
          <ErrorBoundary fallback={null}>
            <Suspense fallback={null}>
              {/* Holds still when nobody can see it. */}
              <WorkGlassShader dark={dark} active={inView && pageVisible && !reducedMotion} />
            </Suspense>
          </ErrorBoundary>
        )}
      </div>
    </div>
  )
}

export default WorkBackdrop
