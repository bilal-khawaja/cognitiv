import { useDarkMode } from '../hooks/useDarkMode'
import HeroVisualSlot from './hero/HeroVisualSlot'

// Light mode only: animated gradient behind fluted glass. `fadeClassName`
// places the white fade on the edge that meets the neighbouring section.
function LightBackdrop({ fadeClassName }) {
  if (useDarkMode()) return null

  return (
    <>
      <HeroVisualSlot />
      <div aria-hidden="true" className={`light-fade pointer-events-none absolute inset-x-0 h-56 ${fadeClassName}`} />
    </>
  )
}

export default LightBackdrop
