import { lazy, Suspense, useRef, useState } from 'react'
import { useIdleReady } from '../../hooks/useIdleReady'
import { useInView } from '../../hooks/useInView'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { usePageVisible } from '../../hooks/usePageVisible'
import ErrorBoundary from '../ErrorBoundary'

// Separate chunk: the visual and its libraries stay out of the initial bundle.
const HeroVisual = lazy(() => import('./HeroVisual'))

function HeroVisualSlot() {
  const ref = useRef(null)
  const inView = useInView(ref)
  const pageVisible = usePageVisible()
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  const idle = useIdleReady()

  // Nothing loads until the slot is first seen, and it stays mounted
  // afterwards.
  const [seen, setSeen] = useState(false)
  if (inView && !seen) setSeen(true)

  return (
    // contain-strict keeps the visual's layout and paint work inside this box.
    <div ref={ref} aria-hidden="true" className="absolute inset-0 contain-strict">
      {idle && seen && (
        <ErrorBoundary fallback={null}>
          <Suspense fallback={null}>
            {/* Reduced motion shows a still frame. */}
            <HeroVisual active={inView && pageVisible && !reducedMotion} />
          </Suspense>
        </ErrorBoundary>
      )}
    </div>
  )
}

export default HeroVisualSlot
