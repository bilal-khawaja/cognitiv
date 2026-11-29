// Previous backgrounds: ./orbital-sphere/, ./ribbon-field/, ./GrainGlassVisual.jsx
// and the fluted mesh in ./flutedMeshShader.js
import { PredictiveArcCanvas } from '@designcodeio/threeui/components/PredictiveArcCanvas'
import '@designcodeio/threeui/style.css'
import { useDarkMode } from '@/hooks/useDarkMode'
import RibbonFieldLight from './ribbon-field/RibbonFieldLight'

// `active` is false off-screen, in a hidden tab, and for reduced motion.
function HeroVisual({ active }) {
  if (!useDarkMode()) return <RibbonFieldLight active={active} />

  return (
    <PredictiveArcCanvas
      variant="ribbon-field"
      speed={active ? 1 : 0}
      pointerAmount={1}
      smoothing={0.035}
      hue={0}
      saturation={1}
      brightness={1}
      opacity={1}
    />
  )
}

export default HeroVisual
