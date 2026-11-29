import {
  getShaderColorFromString,
  GlassDistortionShapes,
  GlassGridShapes,
  GrainGradientShapes,
  ShaderFitOptions,
} from '@paper-design/shaders'
import { ShaderMount } from '@paper-design/shaders-react'
import { useDarkMode } from '@/hooks/useDarkMode'
import { flutedGrainFragmentShader } from './flutedGrainShader'

const themes = {
  light: { colors: ['#5cd6ff', '#00bfff', '#2b00ff'], colorBack: '#ffffff' },
  dark: { colors: ['#ffd000', '#ff6a00', '#ff1900'], colorBack: '#000000' },
}

const gradient = {
  // Higher than the Paper preset (0.5): wider, smoother colour blends.
  softness: 0.8,
  intensity: 0.51,
  shape: 'corners',
  scale: 0.8,
  rotation: 12,
}

// Set to true to bring the fluted glass back.
const FLUTED_GLASS = false

const glass = {
  colorBack: '#00000000',
  colorShadow: '#000000',
  colorHighlight: '#ffffff',
  size: 0.5,
  shadows: 0.25,
  highlights: 0.1,
  shape: 'lines',
  angle: 0,
  distortionShape: 'prism',
  distortion: 0.5,
  shift: 0,
  stretch: 0,
  // 0 rather than 0.25, which left a jagged border around the screen.
  edges: 0,
  margin: 0,
  grainMixer: 0,
  // Fine noise on top of the glass. Set to 0 to remove it.
  grainOverlay: 0.15,
}

const color = getShaderColorFromString

const glassUniforms = {
  u_glassColorBack: color(glass.colorBack),
  u_colorShadow: color(glass.colorShadow),
  u_colorHighlight: color(glass.colorHighlight),
  u_size: glass.size,
  u_shadows: glass.shadows,
  u_highlights: glass.highlights,
  u_shape: GlassGridShapes[glass.shape],
  u_angle: glass.angle,
  u_distortionShape: GlassDistortionShapes[glass.distortionShape],
  u_distortion: glass.distortion,
  u_shift: glass.shift,
  u_stretch: glass.stretch,
  u_blur: 0,
  u_edges: glass.edges,
  u_marginLeft: glass.margin,
  u_marginRight: glass.margin,
  u_marginTop: glass.margin,
  u_marginBottom: glass.margin,
  u_grainMixer: glass.grainMixer,
  u_grainOverlay: glass.grainOverlay,
}

// With no bending, shadows or highlights, the glass has no visible effect.
// The noise (grainOverlay) stays either way.
const noGlass = { u_distortion: 0, u_shadows: 0, u_highlights: 0 }

// u_shape exists in both shaders, so the gradient's is renamed.
const gradientUniforms = {
  u_softness: gradient.softness,
  u_intensity: gradient.intensity,
  u_gradientShape: GrainGradientShapes[gradient.shape],
  u_scale: gradient.scale,
  u_rotation: gradient.rotation,
  u_offsetX: 0,
  u_offsetY: 0,
  u_originX: 0.5,
  u_originY: 0.5,
  u_worldWidth: 0,
  u_worldHeight: 0,
  u_fit: ShaderFitOptions.contain,
}

// Caps GPU work. The library default renders at 2x resolution or higher.
const MAX_PIXELS = 1920 * 1080

// Starting point in ms. Also the still frame for reduced motion, picked to
// keep the colour away from the heading. Frame 0 puts it behind the tagline.
const START_FRAME = 4500

// `active` is false when the animation should hold still.
function GrainGlassVisual({ active }) {
  const theme = useDarkMode() ? themes.dark : themes.light

  return (
    <ShaderMount
      width="100%"
      height="100%"
      fragmentShader={flutedGrainFragmentShader}
      uniforms={{
        ...glassUniforms,
        ...(FLUTED_GLASS ? {} : noGlass),
        ...gradientUniforms,
        u_colors: theme.colors.map(color),
        u_colorsCount: theme.colors.length,
        u_colorBack: color(theme.colorBack),
      }}
      speed={active ? 1 : 0}
      frame={START_FRAME}
      minPixelRatio={1}
      maxPixelCount={MAX_PIXELS}
    />
  )
}

export default GrainGlassVisual
