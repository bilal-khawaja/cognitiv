import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { cn } from 'cn'
import { Iphone } from '@/components/ui/iphone'
import PlaceholderScreen from './PlaceholderScreen'
import ProjectVideo from './ProjectVideo'

// The ring the phones seem to ride on.
const TURN = 35 // degrees between one phone and the next
const SPREAD = 0.9 // sideways distance to a neighbor, compared with a flat row
// Depth scales with the phone's width, so the ring looks the same at any size.
const PERSPECTIVE = 5.2 // phone widths
const BACK_DEPTH = 2.8 // phone widths away, for the phone at the very back
const MIN_SLOTS = 3 // one in front and one on each side

// How a swipe feels.
const STIFFNESS = 120 // higher glides to the next phone faster
const DAMPING = 2 * Math.sqrt(STIFFNESS) // the least that stops without a bounce
const DRAG_START = 6 // px sideways before a press counts as a swipe
const SWIPE = 40 // px that is always enough to change phones
const THROW = 0.2 // seconds of the release speed carried into the choice of phone
const NEARLY_THERE = 0.08 // phones left to travel when the videos change over
const TOP_SPEED = 12 // phones per second a swipe can hand to the glide
const WHEEL_THROW = 0.12 // like THROW, but a trackpad adds momentum of its own

const modulo = (value, size) => ((value % size) + size) % size

// Where a phone sits on the ring. `d` counts phones from the front: 0 is the
// front, 1 the neighbor on the right. From a neighbor's place onward it swings
// round the back, to the middle at `half` (half the ring), where it crosses to
// the other side unseen.
function place(d, half, distance, phone) {
  const perspective = PERSPECTIVE * phone
  const backDepth = BACK_DEPTH * phone
  const side = Math.sign(d)
  const away = Math.abs(d)
  const near = Math.min(away, 1)
  const back = away <= 1 ? 0 : (away - 1) / (half - 1) // 0 beside, 1 behind

  const turn = (TURN * Math.PI) / 180
  const reach = (distance * SPREAD) / Math.sin(turn)
  const depthBeside = (1 - Math.cos(turn)) * perspective
  const depthHere = (1 - Math.cos(near * turn)) * perspective

  return {
    x: side * reach * Math.sin(near * turn) * Math.cos((back * Math.PI) / 2),
    z: -(depthHere + back * (backDepth - depthBeside)),
    degrees: side * near * TURN * (1 - back),
    // Neighbors fade toward the page color, and the back of the ring more.
    fade: near * 0.4 + back * 0.25,
  }
}

// A ring of phones with one in front and a neighbor on each side, endless in
// both directions. The ring's position is one number, counted in phones, and
// every phone is placed from it in the same frame. We don't use native
// scrolling, because the effect would trail a frame behind it and judder.
function PhoneShowcase({ title, bigTitle, projects }) {
  const stage = useRef(null)
  const position = useRef(0) // where the ring is now
  const target = useRef(0) // the phone it is heading to
  const velocity = useRef(0) // phones per second
  const frame = useRef(null)
  const drag = useRef(null)
  const wheeling = useRef(false) // the ring is following a trackpad
  const [front, setFront] = useState(0) // which slot is in front
  const [onScreen, setOnScreen] = useState(false)
  const [seen, setSeen] = useState(false) // the row has come into view before
  // Which slot's video runs. It trails `front`, because stopping one video and
  // starting another in the middle of a glide makes the glide stutter.
  const [live, setLive] = useState(0)
  // The visitor's choice. It holds from one video to the next until they mute.
  const [soundOn, setSoundOn] = useState(false)
  const [dragging, setDragging] = useState(false)

  // With few projects, they go round the ring more than once.
  const rounds = Math.ceil(MIN_SLOTS / projects.length)
  const slots = Array.from({ length: rounds }, (_, round) => projects.map((project) => ({ ...project, round }))).flat()
  const total = slots.length

  // Distance from one phone to the next, in px: 1.15 phone widths on mobile,
  // rising smoothly to 1.42 from 1024px wide.
  const step = () => {
    const phone = stage.current.firstElementChild.offsetWidth
    const t = Math.min(1, Math.max(0, (window.innerWidth - 390) / (1024 - 390)))
    return phone * (1.15 + 0.27 * t)
  }

  // Moves the phones straight through the DOM, so React doesn't render on
  // every frame.
  const paint = () => {
    const distance = step()
    const phoneWidth = stage.current.firstElementChild.offsetWidth
    const perspective = PERSPECTIVE * phoneWidth
    Array.from(stage.current.children).forEach((phone, i) => {
      // In phones: 0 is the front, 1 is the neighbor on the right.
      const d = modulo(i - position.current + total / 2, total) - total / 2
      const { x, z, degrees, fade } = place(d, total / 2, distance, phoneWidth)
      phone.style.transform = `translate3d(${x}px, 0, 0) perspective(${perspective}px) translateZ(${z}px) rotateY(${degrees}deg)`
      phone.lastElementChild.style.opacity = fade
      // Nearer phones are drawn on top.
      phone.style.zIndex = Math.round(1000 + z)
    })
    setFront(modulo(Math.round(position.current), total))
    if (!drag.current?.active && !wheeling.current && Math.abs(target.current - position.current) < NEARLY_THERE) {
      setLive(modulo(target.current, total))
    }
  }

  const stop = () => {
    cancelAnimationFrame(frame.current)
    frame.current = null
  }

  // Springs the ring to a phone, keeping whatever speed it already has.
  const goTo = (next) => {
    target.current = next
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      stop()
      position.current = next
      velocity.current = 0
      return paint()
    }
    if (frame.current !== null) return // already running, so just aim elsewhere

    let last = null // time of the previous frame
    const tick = (now) => {
      // Small fixed slices keep the spring steady if a frame comes late.
      let time = last === null ? 1 / 60 : Math.min((now - last) / 1000, 0.064)
      last = now
      while (time > 0) {
        const slice = Math.min(time, 0.008)
        const pull = STIFFNESS * (target.current - position.current) - DAMPING * velocity.current
        velocity.current += pull * slice
        position.current += velocity.current * slice
        time -= slice
      }
      const arrived = Math.abs(target.current - position.current) < 0.001 && Math.abs(velocity.current) < 0.01
      if (arrived) {
        position.current = target.current
        velocity.current = 0
      }
      paint()
      frame.current = arrived ? null : requestAnimationFrame(tick)
    }
    frame.current = requestAnimationFrame(tick)
  }

  // The listeners below are set up once, so they reach the latest functions
  // through this.
  const latest = useRef(null)
  useLayoutEffect(() => {
    latest.current = { paint, goTo, stop, step }
  })

  useLayoutEffect(() => {
    latest.current.paint()
    const observer = new ResizeObserver(() => latest.current.paint())
    observer.observe(stage.current)
    return () => {
      observer.disconnect()
      stop()
    }
  }, [])

  // Videos only run while enough of their row is in view.
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setOnScreen(entry.intersectionRatio >= 0.35)
        if (entry.isIntersecting) setSeen(true)
      },
      { threshold: [0, 0.35] },
    )
    observer.observe(stage.current)
    return () => observer.disconnect()
  }, [])

  // Sideways trackpad scrolling. The ring follows the fingers and the momentum
  // after them, so a big swipe spins far and fast in one movement. Once the
  // momentum has nearly died, it glides onto a phone without waiting for the
  // long tail of tiny events. Added by hand because it has to call
  // preventDefault, which stops the browser from going back a page.
  useEffect(() => {
    const element = stage.current
    let from = 0 // the phone we set off from
    let travelled = 0 // px since setting off
    let peak = 0
    let previous = 0
    let growing = 0 // events in a row that were bigger than the one before
    let lastEvent = -Infinity
    let samples = []
    let quiet = null

    const release = () => {
      clearTimeout(quiet)
      if (!wheeling.current) return
      wheeling.current = false

      const first = samples[0]
      const last = samples[samples.length - 1]
      const seconds = (last.time - first.time) / 1000
      const speed = seconds > 0.008 ? (last.at - first.at) / seconds : 0
      velocity.current = Math.max(-TOP_SPEED, Math.min(TOP_SPEED, speed))

      let next = Math.round(position.current + velocity.current * WHEEL_THROW)
      // A short swipe still changes phones.
      if (next === from && Math.abs(travelled) >= SWIPE) next += Math.sign(travelled)
      latest.current.goTo(next)
    }

    const handleWheel = (event) => {
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return // the page scrolls
      event.preventDefault()

      const size = Math.abs(event.deltaX)
      const afterPause = event.timeStamp - lastEvent > 160
      growing = size > previous ? growing + 1 : 0
      const fading = size < previous
      lastEvent = event.timeStamp
      previous = size

      if (!wheeling.current) {
        // What's left of the last swipe's momentum is small and shrinking.
        // Anything else is a new swipe.
        if (!afterPause && size < 10 && growing < 3) return
        latest.current.stop()
        wheeling.current = true
        from = Math.round(target.current)
        travelled = 0
        peak = 0
        velocity.current = 0
        samples = [{ time: event.timeStamp, at: position.current }]
      }

      travelled += event.deltaX
      peak = Math.max(peak, size)
      position.current += event.deltaX / latest.current.step()
      target.current = Math.round(position.current)
      samples = [...samples.filter((sample) => event.timeStamp - sample.time < 100), { time: event.timeStamp, at: position.current }]
      latest.current.paint()

      clearTimeout(quiet)
      if (fading && size < 6 && peak >= 12) release()
      else quiet = setTimeout(release, 90)
    }

    element.addEventListener('wheel', handleWheel, { passive: false })
    return () => {
      element.removeEventListener('wheel', handleWheel)
      clearTimeout(quiet)
    }
  }, [])

  const handlePointerDown = (event) => {
    // Leave presses on the play button alone.
    if (event.button !== 0 || event.target.closest('button')) return
    drag.current = { id: event.pointerId, x: event.clientX, active: false }
  }

  const handlePointerMove = (event) => {
    const now = drag.current
    if (!now || event.pointerId !== now.id) return
    // The mouse button was let go outside the row.
    if (!now.active && event.buttons === 0) return (drag.current = null)

    if (!now.active) {
      if (Math.abs(event.clientX - now.x) < DRAG_START) return
      // From here the ring follows the pointer.
      event.currentTarget.setPointerCapture(event.pointerId)
      stop()
      Object.assign(now, {
        active: true,
        startX: event.clientX,
        start: position.current,
        from: Math.round(target.current),
        samples: [],
      })
      velocity.current = 0
      setDragging(true)
    }

    position.current = now.start - (event.clientX - now.startX) / step()
    const time = event.timeStamp
    now.samples = [...now.samples.filter((sample) => time - sample.time < 100), { time, at: position.current }]
    paint()
  }

  const handlePointerEnd = (event) => {
    const now = drag.current
    if (!now || event.pointerId !== now.id) return
    drag.current = null
    if (!now.active) return
    setDragging(false)

    // Speed over the last tenth of a second, so holding still means no throw.
    const recent = now.samples.filter((sample) => event.timeStamp - sample.time < 100)
    const first = recent[0]
    const seconds = first ? (event.timeStamp - first.time) / 1000 : 0
    velocity.current = seconds > 0.008 ? Math.max(-TOP_SPEED, Math.min(TOP_SPEED, (position.current - first.at) / seconds)) : 0

    // A fast swipe carries on past where it was let go.
    let next = Math.round(position.current + velocity.current * THROW)
    const moved = event.clientX - now.x
    if (next === now.from && Math.abs(moved) >= SWIPE && event.type === 'pointerup') next -= Math.sign(moved)
    goTo(next)
  }

  const toggleSound = () => {
    const next = !soundOn
    // This has to happen during the press itself for Safari, which only lets a
    // video make sound later if it was started during one. So the waiting
    // videos are started and stopped again at once.
    stage.current.querySelectorAll('video').forEach((video) => {
      video.muted = !next
      if (next && video.paused) {
        video.play().catch(() => {})
        video.pause()
      }
    })
    // The one in front may have been among those just paused.
    const current = stage.current.children[live].querySelector('video')
    if (current && next && onScreen) current.play().catch(() => {})
    setSoundOn(next)
  }

  const handleKeyDown = (event) => {
    const direction = { ArrowLeft: -1, ArrowRight: 1 }[event.key]
    if (!direction) return
    event.preventDefault()
    goTo(Math.round(target.current) + direction)
  }

  return (
    // --phone is the width of one phone. It also follows the screen height, so
    // the whole row fits on screen.
    <div className="@container w-full [--phone:clamp(96px,min(30vw,32svh),300px)]">
      <h3
        className={cn(
          'text-center font-bold',
          // Huge, broken only where bigTitle says, and fading toward the bottom.
          bigTitle ? 'mask-b-from-45% mask-b-to-120% text-[min(180px,12.5vw)] leading-tight tracking-[-0.04em] whitespace-nowrap' : 'text-[clamp(22px,5vw,30px)]',
        )}
      >
        {bigTitle ? bigTitle.map((line) => <span key={line} className="block">{line} </span>) : title}
      </h3>

      {/* All the phones share one grid cell, and paint() spreads them out. The
          padding leaves room for their shadows. Up and down swipes are left to
          the page. */}
      <div
        ref={stage}
        role="group"
        aria-roledescription="carousel"
        aria-label={`${title} projects`}
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        className={cn(
          'isolate mx-auto grid w-[min(calc(var(--phone)*4.6),100cqw)] touch-pan-y justify-items-center overflow-clip rounded-3xl py-14 outline-none select-none focus-visible:ring-2 focus-visible:ring-current/40',
          dragging ? 'cursor-grabbing' : 'cursor-grab',
        )}
      >
        {slots.map((project, i) => (
          <div
            key={`${project.round}-${project.id}`}
            role="group"
            aria-roledescription="slide"
            aria-label={project.title}
            aria-hidden={i !== front}
            // Its own layer, so moving it doesn't redraw its shadow each frame.
            className="relative col-start-1 row-start-1 w-(--phone) will-change-transform"
          >
            <Iphone className="w-full">
              {project.video ? (
                <ProjectVideo
                  title={project.title}
                  src={project.video}
                  poster={project.poster}
                  playing={onScreen && i === live}
                  // All of a row's videos load once it's first seen, so none
                  // is still loading when swiped to.
                  load={seen}
                  vertical={project.vertical}
                  sound={project.sound}
                  soundOn={soundOn}
                  onSoundChange={setSoundOn}
                  onToggleSound={toggleSound}
                />
              ) : (
                <PlaceholderScreen title={project.title} colors={project.colors} />
              )}
            </Iphone>
            {/* Dims the phone. Making the phone itself see-through would show
                the one passing behind it. paint() sets the strength. */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-[calc(var(--phone)*0.17)] bg-beige opacity-0 will-change-[opacity] dark:bg-black"
            />
          </div>
        ))}
      </div>

      <p aria-live="polite" className="text-center text-[clamp(16px,4.2vw,20px)] font-bold break-words px-6">
        {slots[front].title}
      </p>
    </div>
  )
}

export default PhoneShowcase
