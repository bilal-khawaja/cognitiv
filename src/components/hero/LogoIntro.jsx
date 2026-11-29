// Page-load intro: from a black screen, a large "C" appears and zooms out until
// it lands on the logo underneath.
import { useEffect, useLayoutEffect, useRef } from 'react'
import { createPortal } from 'react-dom'

// The "C" traced from logo-black.png (456x435). A vector stays sharp when zoomed;
// the PNG would blur.
const C_PATH = [
  // Top bar
  'M230 3H440Q452.5 3 452.5 16V105Q452.5 117.5 440 117.5H270Q258 117.5 250 108L226 78Q216.5 66 216.5 52V16Q216.5 3 230 3Z',
  // Upper square
  'M134 64H205Q215.5 64 215.5 75V147Q215.5 157 205 157H124V75Q124 64 134 64Z',
  // Left square
  'M13 157H124V283H13Q3 283 3 272V168Q3 157 13 157Z',
  // Lower square
  'M124 277H205Q215.5 277 215.5 288V369Q215.5 380 205 380H134Q124 380 124 369Z',
  // Bottom bar
  'M270 316H440Q452.5 316 452.5 328V419Q452.5 432 440 432H230Q216.5 432 216.5 419V382Q216.5 368 226 356L250 325Q258 316 270 316Z',
].join('')

const VIEW_WIDTH = 456
const VIEW_HEIGHT = 435
const BLACK = 300 // ms the screen holds black
const ZOOM = 1800 // ms to zoom out
const FADE = 500 // ms to reveal the page
// The "C" starts this many times larger than needed to fill the screen.
const OVERSIZE = 2.5
// Share of the zoom over which the black clears to show the "C".
const REVEAL = 0.6

const clamp = (value) => Math.min(Math.max(value, 0), 1)
const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2)

function LogoIntro({ targetRef, onDone }) {
  const overlayRef = useRef(null)
  const pathRef = useRef(null)
  const blackRef = useRef(null)
  const onDoneRef = useRef(onDone)

  useEffect(() => {
    onDoneRef.current = onDone
  }, [onDone])

  useLayoutEffect(() => {
    let frame
    let start

    const draw = (elapsed) => {
      // Measured every frame so a resize or late layout shift stays aligned.
      const target = targetRef.current.getBoundingClientRect()
      const width = window.innerWidth
      const height = window.innerHeight
      const endScale = target.width / VIEW_WIDTH
      const startScale = OVERSIZE * Math.max(width / VIEW_WIDTH, height / VIEW_HEIGHT)

      const progress = ease(clamp((elapsed - BLACK) / ZOOM))
      // Interpolated by ratio, so the zoom looks equally fast all the way.
      const scale = startScale * (endScale / startScale) ** progress
      // The middle of the "C" stays on the middle of the logo for the whole zoom,
      // so it only changes size and never moves.
      const x = target.left + target.width / 2 - (VIEW_WIDTH / 2) * scale
      const y = target.top + target.height / 2 - (VIEW_HEIGHT / 2) * scale

      pathRef.current.setAttribute('transform', `translate(${x} ${y}) scale(${scale})`)
      // The middle of the "C" is empty, so zoom alone cannot fill the screen.
      blackRef.current.style.opacity = 1 - clamp(progress / REVEAL)
      overlayRef.current.style.opacity = 1 - clamp((elapsed - BLACK - ZOOM) / FADE)
    }

    const tick = (now) => {
      start ??= now
      const elapsed = now - start
      draw(elapsed)
      if (elapsed < BLACK + ZOOM + FADE) frame = requestAnimationFrame(tick)
      else onDoneRef.current()
    }

    draw(0)
    // The overlay now covers the screen, so the pre-load black can go.
    document.documentElement.classList.remove('intro')
    frame = requestAnimationFrame(tick)

    return () => cancelAnimationFrame(frame)
  }, [targetRef])

  // In a portal because the heading's drop-shadow filter would trap `fixed`.
  return createPortal(
    <div ref={overlayRef} aria-hidden="true" className="fixed inset-0 z-50 bg-beige dark:bg-black">
      <svg className="size-full">
        <path ref={pathRef} d={C_PATH} className="fill-black dark:fill-off-white" />
        {/* Above the "C". In light mode both are black, so only the background
            seems to change. In dark mode the white "C" fades in. */}
        <rect ref={blackRef} width="100%" height="100%" fill="#000" />
      </svg>
    </div>,
    document.body,
  )
}

export default LogoIntro
