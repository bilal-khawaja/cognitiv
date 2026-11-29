/*
 * Fluted glass over the animated mesh gradient, in a single pass.
 *
 * Paper's FlutedGlass only reads a still image. Here its image lookup is
 * replaced by a call that computes MeshGradient at the bent position, so
 * nothing is copied between canvases.
 *
 * Built by editing the shader sources of @paper-design/shaders (Apache-2.0,
 * https://github.com/paper-design/shaders). Keep that package pinned: an
 * upgrade can change the text patched below, and patch() then throws.
 *
 * Limits: glass `blur` does nothing.
 */
import {
  flutedGlassFragmentShader,
  meshGradientFragmentShader,
} from '@paper-design/shaders'

function patch(source, search, replacement) {
  const found =
    typeof search === 'string' ? source.includes(search) : search.test(source)
  if (!found) throw new Error(`Shader patch target missing: ${search}`)
  return typeof search === 'string'
    ? source.replaceAll(search, () => replacement)
    : source.replace(search, () => replacement)
}

// MeshGradient: turn main() into a function of position.
let gradient = meshGradientFragmentShader
gradient = patch(gradient, '#version 300 es', '')
gradient = patch(gradient, 'precision mediump float;', '')
gradient = patch(gradient, 'out vec4 fragColor;', '')
// Both shaders have these three.
gradient = patch(gradient, /\bu_distortion\b/g, 'u_meshDistortion')
gradient = patch(gradient, /\bu_grainMixer\b/g, 'u_meshGrainMixer')
gradient = patch(gradient, /\bu_grainOverlay\b/g, 'u_meshGrainOverlay')
gradient = patch(gradient, 'void main() {', 'vec4 meshGradient(vec2 objectUV) {')
gradient = patch(gradient, 'vec2 uv = v_objectUV;', 'vec2 uv = objectUV;')
gradient = patch(gradient, 'fragColor = vec4(color, opacity);', 'return vec4(color, opacity);')

// Converts the glass offset (screen space, y down) into gradient space.
const sampleGradient = `
vec4 sampleGradient(vec2 bentUV, vec2 screenUV) {
  vec2 offset = (bentUV - screenUV) * vec2(1., -1.);
  return meshGradient(v_objectUV + offset * u_resolution / v_objectBoxSize);
}
`

// FlutedGlass: the host shader.
let glass = flutedGlassFragmentShader
// It hides anything bent in from outside the image, which leaves lines along
// the screen edges. The gradient has no edge, so nothing needs hiding.
glass = patch(glass, 'float frame = getUvFrame(uv, edgeDistortion);', 'float frame = 1.;')
// Already defined by the gradient part.
glass = patch(glass, /#define TWO_PI [^\n]*\n\s*#define PI [^\n]*\n/, '')
glass = patch(glass, /vec2 rotate\(vec2 uv, float th\) \{[\s\S]*?\n\s*\}/, '')
glass = patch(glass, /float hash21\(vec2 p\) \{[\s\S]*?\n\s*\}/, '')
glass = patch(glass, /float valueNoise\(vec2 st\) \{[\s\S]*?return mix\(x1, x2, u\.y\);\s*\}/, '')
glass = patch(glass, 'uniform vec2 u_resolution;', '')
glass = patch(glass, 'uniform float u_pixelRatio;', '')
glass = patch(glass, 'uniform sampler2D u_image;', '')
glass = patch(glass, 'uniform float u_imageAspectRatio;', '')
glass = patch(glass, 'in vec2 v_imageUV;', '')
// The "image" is the canvas itself.
glass = patch(glass, 'v_imageUV', 'screenUV')
glass = patch(glass, 'u_imageAspectRatio', 'screenRatio')
glass = patch(
  glass,
  'void main() {',
  `void main() {
  vec2 screenUV = gl_FragCoord.xy / u_resolution;
  screenUV.y = 1. - screenUV.y;
  float screenRatio = u_resolution.x / u_resolution.y;`,
)
glass = patch(glass, /vec4 image = getBlur\([^;]*;/, 'vec4 image = sampleGradient(uv, screenUV);')
glass = patch(glass, 'precision mediump float;', `precision mediump float;
uniform mediump vec2 u_resolution;
uniform mediump float u_pixelRatio;
in vec2 v_objectBoxSize;
${gradient}
${sampleGradient}`)

export const flutedMeshFragmentShader = glass
