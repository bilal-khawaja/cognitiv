// Renderer adapted from "ribbon field" in @designcodeio/threeui 1.2.0,
// Copyright (c) 2026 Meng To. MIT licence: see ./LICENSE.
// Changed: resolution cap, real pause, and theme colours.
import { fragmentShader, vertexShader } from './shaders'

const MAX_PIXELS = 1920 * 1080
const MAX_PIXEL_RATIO = 2
const DOT_CELL = 7
const SMOOTHING = 0.035
const START_POINTER = [0.72, 0.42]

const rgb = (hex) =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)

const themes = {
  dark: { lightMode: false, background: [0.005, 0.005, 0.005] },
  light: {
    lightMode: true,
    background: rgb('#f3ecdc'), // Beige. Same as --color-beige in index.css.
    lightMain: rgb('#0284c7'), // Ocean. Takes the place of cyan in dark mode.
    lightLower: rgb('#4338ca'), // Royal indigo.
    lightUpper: rgb('#6d28d9'), // Deep violet.
    lightStrength: 1.5, // Overall dot opacity.
    lightDotRadius: 0.31, // Dot thickness. Dark mode uses 0.20.
  },
}

function compile(gl, type, source) {
  const shader = gl.createShader(type)
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(shader) ?? 'Shader compilation failed')
  }
  return shader
}

// Returns null when WebGL is unavailable.
export function createRibbonField(container, canvas) {
  const gl = canvas.getContext('webgl', { antialias: false })
  if (!gl) return null

  const shaders = [
    compile(gl, gl.VERTEX_SHADER, vertexShader),
    compile(gl, gl.FRAGMENT_SHADER, fragmentShader),
  ]
  const program = gl.createProgram()
  shaders.forEach((shader) => gl.attachShader(program, shader))
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program) ?? 'Shader link failed')
  }
  gl.useProgram(program)

  const buffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
    gl.STATIC_DRAW,
  )
  const position = gl.getAttribLocation(program, 'position')
  gl.enableVertexAttribArray(position)
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)

  const uniform = (name) => gl.getUniformLocation(program, name)
  const timeLocation = uniform('time')
  const pointerLocation = uniform('pointer')

  const pointer = [...START_POINTER]
  const target = [...START_POINTER]
  let elapsed = 0 // Counts only while animating, so resuming does not jump.
  let lastTime = 0
  let frame = 0
  let active = false

  const draw = () => {
    gl.uniform1f(timeLocation, elapsed)
    gl.uniform2f(pointerLocation, pointer[0], pointer[1])
    gl.drawArrays(gl.TRIANGLES, 0, 6)
  }

  const tick = (now) => {
    elapsed += lastTime ? (now - lastTime) / 1000 : 0
    lastTime = now
    pointer[0] += (target[0] - pointer[0]) * SMOOTHING
    pointer[1] += (target[1] - pointer[1]) * SMOOTHING
    draw()
    frame = requestAnimationFrame(tick)
  }

  const resize = () => {
    const { width, height } = container.getBoundingClientRect()
    if (!width || !height) return
    const fullScale = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO)
    const scale = Math.min(fullScale, Math.sqrt(MAX_PIXELS / (width * height)))
    canvas.width = Math.max(1, Math.floor(width * scale))
    canvas.height = Math.max(1, Math.floor(height * scale))
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.uniform2f(uniform('resolution'), canvas.width, canvas.height)
    // Keeps dots the same size on screen when the cap lowers the resolution.
    gl.uniform1f(uniform('dotCell'), (DOT_CELL * scale) / fullScale)
    draw()
  }

  const handlePointer = (event) => {
    const box = container.getBoundingClientRect()
    target[0] = (event.clientX - box.left) / Math.max(box.width, 1)
    target[1] = 1 - (event.clientY - box.top) / Math.max(box.height, 1)
  }

  const observer = new ResizeObserver(resize)
  observer.observe(container)
  container.addEventListener('pointermove', handlePointer, { passive: true })

  return {
    setTheme(name) {
      for (const [key, value] of Object.entries(themes[name])) {
        if (typeof value === 'boolean') gl.uniform1i(uniform(key), value)
        else if (typeof value === 'number') gl.uniform1f(uniform(key), value)
        else gl.uniform3fv(uniform(key), value)
      }
      draw()
    },
    // While inactive nothing is redrawn and the last frame stays on screen.
    setActive(next) {
      if (next === active) return
      active = next
      cancelAnimationFrame(frame)
      lastTime = 0
      if (active) frame = requestAnimationFrame(tick)
    },
    destroy() {
      cancelAnimationFrame(frame)
      observer.disconnect()
      container.removeEventListener('pointermove', handlePointer)
      gl.deleteBuffer(buffer)
      shaders.forEach((shader) => gl.deleteShader(shader))
      gl.deleteProgram(program)
    },
  }
}
