// Renderer adapted from "orbital sphere" in @designcodeio/threeui 1.2.0,
// Copyright (c) 2026 Meng To. MIT licence: see ./LICENSE.
// Changed: centred, transparent, real pause, and normal blending in light mode.
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  Group,
  Line,
  LineBasicMaterial,
  Mesh,
  MeshBasicMaterial,
  NormalBlending,
  PerspectiveCamera,
  Points,
  PointsMaterial,
  Scene,
  SphereGeometry,
  WebGLRenderer,
} from 'three'

const SETTINGS = {
  speed: 1,
  particleSize: 0.015,
  particleOpacity: 0.8,
  orbitOpacity: 0.25,
  haloOpacity: 0.2,
  scale: 1,
}
const LIGHT_SETTINGS = {
  particleSize: 0.028,
  particleOpacity: 1,
  orbitOpacity: 0.45,
  particleTint: '#b4b4b4',
}
const RADIUS = 2.2
const PARTICLES = 15000
const ORBITS = 6
const ORBIT_SEGMENTS = 90
// Far enough for the widest orbit to stay inside a square canvas.
const CAMERA_DISTANCE = 7.5

function createParticles() {
  const positions = []
  const colors = []
  const bright = new Color('#a78bfa')
  const deep = new Color('#701a75')

  for (let i = 0; i < PARTICLES; i += 1) {
    const phi = Math.acos(-1 + (2 * i) / PARTICLES)
    const angle = Math.sqrt(PARTICLES * Math.PI) * phi
    const x = RADIUS * Math.cos(angle) * Math.sin(phi)
    const y = RADIUS * Math.sin(angle) * Math.sin(phi)
    const z = RADIUS * Math.cos(phi)
    const noise = Math.sin(x * 3.5) * Math.cos(y * 3.5) * Math.sin(z * 3.5) + Math.cos(x * 6) * 0.4
    // The gaps give the surface its structure.
    if (noise <= -0.1) continue

    const lift = 1 + noise * 0.1
    positions.push(x * lift, y * lift, z * lift)
    const color = deep.clone().lerp(bright, noise > 0.5 ? 1 : 0.3)
    colors.push(color.r, color.g, color.b)
  }

  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3))
  geometry.setAttribute('color', new BufferAttribute(new Float32Array(colors), 3))
  return geometry
}

export function createOrbitalSphere(container, canvas) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

  const scene = new Scene()
  const camera = new PerspectiveCamera(45, 1, 0.1, 100)
  camera.position.z = CAMERA_DISTANCE

  const sphere = new Group()
  sphere.scale.setScalar(SETTINGS.scale)
  scene.add(sphere)

  const disposables = []
  const materials = []
  const track = (item) => {
    disposables.push(item)
    return item
  }
  const material = (Type, options) => {
    const item = track(new Type({ transparent: true, depthWrite: false, ...options }))
    materials.push(item)
    return item
  }

  const particleMaterial = material(PointsMaterial, {
    size: SETTINGS.particleSize,
    opacity: SETTINGS.particleOpacity,
    vertexColors: true,
  })
  sphere.add(new Points(track(createParticles()), particleMaterial))

  const orbitMaterial = material(LineBasicMaterial, { color: '#8b5cf6', opacity: SETTINGS.orbitOpacity })
  const dotMaterial = material(MeshBasicMaterial, { color: '#d946ef' })
  const haloMaterial = material(MeshBasicMaterial, { color: '#c084fc', opacity: SETTINGS.haloOpacity })
  const dotGeometry = track(new SphereGeometry(0.025, 16, 16))
  const haloGeometry = track(new SphereGeometry(0.08, 16, 16))
  const orbits = []

  for (let i = 0; i < ORBITS; i += 1) {
    const radius = RADIUS * (1.08 + Math.random() * 0.2)
    const points = []
    for (let step = 0; step <= ORBIT_SEGMENTS; step += 1) {
      const a = (step / ORBIT_SEGMENTS) * Math.PI * 2
      points.push(Math.cos(a) * radius, Math.sin(a) * radius, Math.sin(a * 4) * 0.1)
    }
    const geometry = track(new BufferGeometry())
    geometry.setAttribute('position', new Float32BufferAttribute(points, 3))

    const orbit = new Line(geometry, orbitMaterial)
    orbit.rotation.set(Math.random() * Math.PI * 2, Math.random() * Math.PI * 2, 0)
    sphere.add(orbit)
    orbits.push(orbit)

    // Every other orbit carries a glowing dot.
    if (i % 2 !== 0) {
      const dot = new Mesh(dotGeometry, dotMaterial)
      const a = Math.random() * Math.PI * 2
      dot.position.set(Math.cos(a) * radius, Math.sin(a) * radius, 0)
      dot.add(new Mesh(haloGeometry, haloMaterial))
      orbit.add(dot)
    }
  }

  let frame = 0

  const render = () => renderer.render(scene, camera)

  const tick = () => {
    sphere.rotation.y += 0.0008 * SETTINGS.speed
    sphere.rotation.x += 0.0003 * SETTINGS.speed
    orbits.forEach((orbit, i) => {
      orbit.rotation.z += 0.0004 * SETTINGS.speed * (i % 2 === 0 ? 1 : -1)
    })
    render()
    frame = requestAnimationFrame(tick)
  }

  const resize = () => {
    const { width, height } = container.getBoundingClientRect()
    camera.aspect = width / Math.max(1, height)
    camera.updateProjectionMatrix()
    renderer.setSize(width, height, false)
    render()
  }

  const observer = new ResizeObserver(resize)
  observer.observe(container)
  resize()

  return {
    setActive(active) {
      cancelAnimationFrame(frame)
      frame = active ? requestAnimationFrame(tick) : 0
    },
    setTheme(theme) {
      // Additive light disappears against a pale background.
      const dark = theme === 'dark'
      const blending = dark ? AdditiveBlending : NormalBlending
      materials.forEach((item) => {
        item.blending = blending
        item.needsUpdate = true
      })
      // Pale backgrounds need bigger, darker, more solid marks.
      const look = dark ? SETTINGS : { ...SETTINGS, ...LIGHT_SETTINGS }
      particleMaterial.size = look.particleSize
      particleMaterial.opacity = look.particleOpacity
      orbitMaterial.opacity = look.orbitOpacity
      // Multiplies the vertex colours: white leaves them as they are.
      particleMaterial.color.set(dark ? '#ffffff' : LIGHT_SETTINGS.particleTint)
      render()
    },
    destroy() {
      cancelAnimationFrame(frame)
      observer.disconnect()
      disposables.forEach((item) => item.dispose())
      renderer.dispose()
    },
  }
}
