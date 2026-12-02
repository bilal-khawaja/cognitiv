// The animated picture behind Our Work: Paper's GrainGradient seen through
// fluted glass, drawn in one pass by flutedGrainShader.
import { useEffect, useState } from 'react'
import {
  getShaderColorFromString as color,
  getShaderNoiseTexture,
  GlassDistortionShapes,
  GlassGridShapes,
  GrainGradientShapes,
  ShaderFitOptions,
} from '@paper-design/shaders'
import { ShaderMount } from '@paper-design/shaders-react'
import { flutedGrainFragmentShader } from '@/components/hero/flutedGrainShader'

// What differs between the themes.
const themes = {
  dark: {
    colors: ['#5a4fcf', '#6f9f9f'],
    colorBack: '#000000',
    noise: 0.15, // grain
    intensity: 0.5,
    grainAmount: 0.55, // the speckle from `intensity`, where 1 is full strength
    size: 0.64, // how wide the flutes are (higher is wider)
    distortion: 0.7, // how much they bend the colors
    shadows: 0.38, // the dark side of each flute
    highlights: 0.22, // the shine on each flute
  },
  light: {
    colors: ['#cdc4ed', '#bad8d3'],
    colorBack: '#f3eddd',
    noise: 0.13,
    grainAmount: 1,
    intensity: 0.51,
    size: 0.5,
    distortion: 0.5,
    shadows: 0.25,
    highlights: 0.1,
  },
}

const gradient = {
  softness: 0.5,
  speed: 1,
}

const glass = {
  edges: 0.25, // extra bending toward the picture's edges
  grain: 0, // noise on the glass itself, apart from the gradient's grain
}

const buildUniforms = (theme) => ({
  // Gradient. u_shape exists in both shaders, so the gradient's is renamed.
  u_colors: theme.colors.map(color),
  u_colorsCount: theme.colors.length,
  u_colorBack: color(theme.colorBack),
  u_softness: gradient.softness,
  u_intensity: theme.intensity,
  u_noise: theme.noise,
  u_grainAmount: theme.grainAmount,
  u_gradientShape: GrainGradientShapes.corners,
  u_noiseTexture: getShaderNoiseTexture(),
  u_scale: 1,
  u_rotation: 0,
  u_offsetX: 0,
  u_offsetY: 0,
  u_originX: 0.5,
  u_originY: 0.5,
  u_worldWidth: 0,
  u_worldHeight: 0,
  u_fit: ShaderFitOptions.cover,
  // Glass.
  u_glassColorBack: color('#00000000'),
  u_colorShadow: color('#000000'),
  u_colorHighlight: color('#ffffff'),
  u_size: theme.size,
  u_shadows: theme.shadows,
  u_highlights: theme.highlights,
  u_shape: GlassGridShapes.lines,
  u_angle: 0,
  u_distortionShape: GlassDistortionShapes.prism,
  u_distortion: theme.distortion,
  u_shift: 0,
  u_stretch: 0,
  u_blur: 0,
  u_edges: glass.edges,
  u_marginLeft: 0,
  u_marginRight: 0,
  u_marginTop: 0,
  u_marginBottom: 0,
  u_grainMixer: 0,
  u_grainOverlay: glass.grain,
})

// Built once, so switching themes is all that ever changes them.
const uniforms = { dark: buildUniforms(themes.dark), light: buildUniforms(themes.light) }

// A soft picture doesn't need full resolution, and the videos and phones need
// the graphics chip too.
const MAX_PIXELS = 1280 * 800

// Where the animation starts, and the still picture with reduced motion.
const START_FRAME = 4500

// Flute width follows the front phone's width, so the glass looks the same at
// any screen size. Mirrors --phone in PhoneShowcase.
function useFluteSize(base) {
  const measure = () => {
    const { innerWidth: w, innerHeight: h } = window
    const phone = Math.min(300, Math.max(96, Math.min(w * 0.3, h * 0.32)))
    const flute = Math.min(24, Math.max(11, phone / 13.5))
    const count = w / flute
    // count = mix(200, 5, u_size)
    return Math.min(1, Math.max(0, (200 - count) / 195)) || base
  }
  const [size, setSize] = useState(measure)
  useEffect(() => {
    const update = () => setSize(measure())
    window.addEventListener('resize', update)
    window.addEventListener('orientationchange', update)
    return () => {
      window.removeEventListener('resize', update)
      window.removeEventListener('orientationchange', update)
    }
  }, [])
  return size
}

function WorkGlassShader({ active, dark }) {
  const fluteSize = useFluteSize(0.64)
  const theme = dark ? uniforms.dark : uniforms.light
  return (
    <ShaderMount
      width="100%"
      height="100%"
      fragmentShader={flutedGrainFragmentShader}
      uniforms={{ ...theme, u_size: fluteSize }}
      speed={active ? gradient.speed : 0}
      frame={START_FRAME}
      minPixelRatio={1}
      maxPixelCount={MAX_PIXELS}
    />
  )
}

export default WorkGlassShader
