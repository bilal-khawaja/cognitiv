/*
 * Fluted glass over the animated gradient, in a single pass.
 *
 * Paper's FlutedGlass only reads a still image. Here its image lookup is
 * replaced by a call that computes GrainGradient at the bent position, so
 * nothing is copied between canvases.
 *
 * Built by editing the shader sources of @paper-design/shaders (Apache-2.0,
 * https://github.com/paper-design/shaders). Keep that package pinned: an
 * upgrade can change the text patched below, and patch() then throws.
 *
 * Limits: glass `blur` does nothing, and only the shapes "corners", "ripple",
 * "blob" and "sphere" are supported. The gradient's grain is placed by the bent
 * position, so it is seen through the glass too.
 */
import {
  flutedGlassFragmentShader,
  grainGradientFragmentShader,
} from '@paper-design/shaders'

function patch(source, search, replacement) {
  const found =
    typeof search === 'string' ? source.includes(search) : search.test(source)
  if (!found) throw new Error(`Shader patch target missing: ${search}`)
  return typeof search === 'string'
    ? source.replaceAll(search, () => replacement)
    : source.replace(search, () => replacement)
}

// GrainGradient: turn main() into a function of position.
let gradient = grainGradientFragmentShader
gradient = patch(gradient, '#version 300 es', '')
gradient = patch(gradient, 'precision lowp float;', '')
gradient = patch(gradient, 'uniform mediump vec2 u_resolution;', '')
gradient = patch(gradient, 'uniform mediump float u_pixelRatio;', '')
gradient = patch(gradient, 'out vec4 fragColor;', '')
// Both shaders have a u_shape.
gradient = patch(gradient, /\bu_shape\b/g, 'u_gradientShape')
gradient = patch(gradient, 'void main() {', 'vec4 grainGradient(vec2 objectUV) {')
gradient = patch(gradient, 'shape_uv = v_objectUV;', 'shape_uv = objectUV;')
gradient = patch(gradient, 'fragColor = vec4(color, opacity);', 'return vec4(color, opacity);')

// u_grainAmount turns the speckle that comes with `intensity` up or down (1 is
// Paper's own). The rest of what `intensity` does, the size of the color areas,
// stays the same.
gradient = patch(gradient, 'uniform float u_noise;', 'uniform float u_noise;\nuniform float u_grainAmount;')
gradient = patch(gradient, '(grainDist + .5)', '(grainDist * u_grainAmount + .5)')

// Converts the glass offset (screen space, y down) into gradient space,
// using the same scale and rotation as Paper's vertex shader.
const sampleGradient = `
vec4 sampleGradient(vec2 bentUV, vec2 screenUV) {
  vec2 offset = (bentUV - screenUV) * vec2(1., -1.);
  float r = u_rotation * PI / 180.;
  mat2 turn = mat2(cos(r), sin(r), -sin(r), cos(r));
  return grainGradient(v_objectUV + turn * (offset * u_resolution / v_objectBoxSize / u_scale));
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
glass = patch(glass, 'uniform vec2 u_resolution;', '')
glass = patch(glass, 'uniform float u_pixelRatio;', '')
glass = patch(glass, 'uniform sampler2D u_image;', '')
glass = patch(glass, 'uniform float u_imageAspectRatio;', '')
glass = patch(glass, 'in vec2 v_imageUV;', '')
// Both shaders have a background colour.
glass = patch(glass, 'u_colorBack', 'u_glassColorBack')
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
${gradient}
${sampleGradient}`)

export const flutedGrainFragmentShader = glass
