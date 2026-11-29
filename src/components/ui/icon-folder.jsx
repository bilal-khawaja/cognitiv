// Glass folder that fans its tool icons out on hover. The design follows
// "Icon Folder" by Roman Vasnev on 21st.dev; this code is written from scratch.
import { Fragment, useId, useState } from 'react'
import { cn } from 'cn'
import { DEFAULT_ICONS } from '@/data/icons'

// The folder has a fixed size, because clip-path: path() only takes pixels.
// Small screens scale the whole thing down.
const WIDTH = 420
const HEIGHT = 272
// Back panel: tab on the right. Front panel: tab on the left.
const BACK_PATH =
  'M0 52Q0 24 28 24H206C226 24 228 0 252 0H392Q420 0 420 28V244Q420 272 392 272H28Q0 272 0 244Z'
const FRONT_PATH =
  'M0 120Q0 92 28 92H174C198 92 198 116 222 116H392Q420 116 420 144V244Q420 272 392 272H28Q0 272 0 244Z'

// Just the upper edges, where the shine runs.
const BACK_TOP = 'M0 52Q0 24 28 24H206C226 24 228 0 252 0H392Q420 0 420 28'
const FRONT_TOP = 'M0 120Q0 92 28 92H174C198 92 198 116 222 116H392Q420 116 420 144'

const TILE = 100
const CLOSED_STEP = 76 // distance between icons while closed
const LIFT = 48 // how far the icon under the mouse pops up

const GLIDE = 'duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none'

const themes = {
  dark: {
    text: 'text-white',
    backFill: 'rgb(255 255 255 / 0.045)',
    front: 'bg-linear-to-b from-[#1c1c1c]/70 via-[#161616]/95 to-[#141414]/70',
    edge: { color: '#ffffff', back: 0.09, front: 0.2, streak: 0 }, // no hover streak
    edgeShadow: '',
    chip: 'border-white/10 bg-white/5 text-white/60',
    chipActive: 'border-white/40 bg-white/15 text-white',
    pill: 'border-white/10 bg-black/40',
    tooltip: 'border border-white/10 bg-black/90 text-white',
  },
  light: {
    text: 'text-slate-900',
    // Light beige (#f9f5ea), a step paler than the page's beige.
    backFill: 'rgb(249 245 234 / 0.7)',
    front: 'bg-linear-to-b from-[#f9f5ea]/55 via-[#f9f5ea]/92 to-[#f9f5ea]/70',
    edge: { color: '#ffffff', back: 1, front: 1, streak: 1 },
    // A white edge needs a faint shadow to show on a pale background.
    edgeShadow: 'drop-shadow-[0_-1px_1px_rgb(0_0_0/0.2)]',
    chip: 'border-black/10 bg-black/5 text-slate-600',
    chipActive: 'border-black/40 bg-black/10 text-slate-900',
    pill: 'border-black/10 bg-[#fbf8f0]/80',
    tooltip: 'bg-slate-900 text-white',
  },
}

function Layer({ className, children }) {
  return (
    <svg
      aria-hidden="true"
      width={WIDTH}
      height={HEIGHT}
      className={cn('pointer-events-none absolute inset-0 overflow-visible', className)}
    >
      {children}
    </svg>
  )
}

// The lit upper edge. It fades out down the sides. If `streak` is above 0, a
// brighter streak also glides along it on hover.
function Shine({ d, top, color, strength, streak, lit, className }) {
  const id = useId()

  return (
    <>
      <Layer className={className}>
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" y1={top} x2="0" y2={top + 120}>
          <stop offset="0" stopColor={color} stopOpacity={strength} />
          <stop offset="0.3" stopColor={color} stopOpacity={strength * 0.5} />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </linearGradient>
        <path d={d} fill="none" stroke={`url(#${id})`} />
      </Layer>
      {/* Only the part under the mask's narrow band shows. Moving the mask
          moves the streak, from off the left edge to off the right. */}
      {streak > 0 && (
        <div
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute inset-0 [mask-image:linear-gradient(100deg,transparent_36%,#000_50%,transparent_64%)] [mask-size:300%_100%] transition-[mask-position,opacity] duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:hidden',
            lit ? '[mask-position:22%_0] opacity-100' : '[mask-position:100%_0] opacity-0',
          )}
        >
          <Layer className="drop-shadow-[0_0_4px_rgb(255_255_255/0.8)]">
            <path d={d} fill="none" stroke="#ffffff" strokeOpacity={streak} strokeWidth="1.5" />
          </Layer>
        </div>
      )}
    </>
  )
}

export function IconFolder({
  theme = 'dark',
  title,
  icons = DEFAULT_ICONS,
  tags = icons.map((icon) => icon.label),
  spread = 70, // 0 to 100: how far the icons move apart when open
  defaultOpen = false,
  showPill = true,
  className,
}) {
  const colors = themes[theme]
  const titleId = useId()
  const [pinned, setPinned] = useState(defaultOpen) // set by click or keyboard
  const [hovered, setHovered] = useState(false)
  const [active, setActive] = useState(null) // index of the icon under the mouse
  const open = pinned || hovered

  // Never so wide that the outer icons leave the folder.
  const widest = icons.length > 1 ? (WIDTH - TILE) / (icons.length - 1) : 0
  const openStep = Math.min(CLOSED_STEP + spread * 0.15, widest)

  // Touch fires hover events too, which would fight with tap to toggle.
  const mouseOnly = (handler) => (event) => {
    if (event.pointerType === 'mouse') handler()
  }

  return (
    <div
      role="group"
      aria-labelledby={titleId}
      onPointerEnter={mouseOnly(() => setHovered(true))}
      onPointerLeave={mouseOnly(() => {
        setHovered(false)
        setActive(null)
      })}
      style={{ width: WIDTH, height: HEIGHT }}
      className={cn(
        'relative shrink-0 text-left transition-[scale] select-none max-[460px]:[zoom:0.8] max-[374px]:[zoom:0.65]',
        GLIDE,
        open && 'scale-[1.025]',
        colors.text,
        className,
      )}
    >
      <div className={cn('absolute inset-0 transition-transform', GLIDE, open && '-translate-y-1.5')}>
        <Layer>
          <path d={BACK_PATH} fill={colors.backFill} />
        </Layer>
        <Shine
          d={BACK_TOP}
          top={0}
          color={colors.edge.color}
          strength={colors.edge.back}
          streak={colors.edge.streak}
          lit={open}
          className={colors.edgeShadow}
        />
      </div>

      {icons.map((icon, i) => {
        // Position from the middle: negative to the left, positive to the right.
        const k = i - (icons.length - 1) / 2
        const x = WIDTH / 2 + k * (open ? openStep : CLOSED_STEP) - TILE / 2
        const restY = 27 + k * k * 7.5 - (open ? 12 : 0)
        const popped = active === i
        const y = restY - (popped ? LIFT : 0)

        return (
          <Fragment key={icon.label}>
            {/* The mouse target. It only ever grows upward, so a popping icon
                can't slide out from under the pointer and flicker. */}
            <div
              aria-hidden="true"
              onPointerEnter={mouseOnly(() => setActive(i))}
              onPointerLeave={mouseOnly(() => setActive((now) => (now === i ? null : now)))}
              style={{ left: x, top: y, width: TILE, height: TILE + (popped ? LIFT : 0) }}
              className={cn('absolute', popped && 'z-10')}
            />
            <div
              aria-hidden="true"
              style={{ width: TILE, height: TILE, transform: `translate(${x}px, ${y}px)` }}
              // The popped icon comes in front of the glass.
              className={cn('pointer-events-none absolute top-0 left-0 transition-transform', GLIDE, popped && 'z-20')}
            >
              <div
                style={{
                  background: icon.background,
                  color: icon.color,
                  rotate: popped ? '0deg' : `${k * (open ? 10 : 8.5)}deg`,
                  scale: popped ? '1.12' : '1',
                }}
                className={cn(
                  'flex size-full items-center justify-center rounded-3xl text-5xl font-semibold shadow-lg shadow-black/30 transition-[rotate,scale,filter]',
                  GLIDE,
                  active !== null && !popped && 'brightness-65',
                )}
              >
                {icon.src ? <img src={icon.src} alt="" className="size-14" draggable="false" /> : icon.node}
              </div>
              <span
                className={cn(
                  'absolute -top-10 left-1/2 -translate-x-1/2 rounded-full px-3 py-1 text-xs font-medium whitespace-nowrap transition-opacity duration-300',
                  colors.tooltip,
                  popped ? 'opacity-100' : 'opacity-0',
                )}
              >
                {icon.label}
              </span>
            </div>
          </Fragment>
        )
      })}

      {/* Front glass. Clicks pass through to the button below, which is
          clipped to the same shape, so the icons above it stay hoverable. */}
      <div
        aria-hidden="true"
        style={{ clipPath: `path('${FRONT_PATH}')` }}
        className={cn('pointer-events-none absolute inset-0 backdrop-blur-xl', colors.front)}
      />
      <Shine
        d={FRONT_TOP}
        top={92}
        color={colors.edge.color}
        strength={colors.edge.front}
        streak={colors.edge.streak}
        lit={open}
        className={colors.edgeShadow}
      />
      <button
        type="button"
        aria-expanded={open}
        aria-label={`${title} folder`}
        onClick={() => {
          setPinned(!pinned)
          // A click on an open, pinned folder should close it under the mouse.
          if (pinned) setHovered(false)
        }}
        style={{ clipPath: `path('${FRONT_PATH}')` }}
        className="peer absolute inset-0 cursor-pointer outline-none"
      />
      {/* Drawn separately, because the button's clip-path hides an outline. */}
      <svg aria-hidden="true" width={WIDTH} height={HEIGHT} className="pointer-events-none absolute inset-0 opacity-0 peer-focus-visible:opacity-100">
        <path d={FRONT_PATH} fill="none" stroke="currentColor" strokeWidth="2" />
      </svg>

      <div className="pointer-events-none absolute inset-x-0 top-[134px] px-[18px]">
        <h3 id={titleId} className="text-xl font-semibold">
          {title}
        </h3>
        <ul className="mt-3 flex flex-wrap gap-1.5">
          {tags.map((tag, i) => (
            <li
              key={tag}
              className={cn(
                'rounded-full border px-2.5 py-1 text-xs transition-colors',
                active === i ? colors.chipActive : colors.chip,
              )}
            >
              {tag}
            </li>
          ))}
        </ul>
      </div>

      {showPill && (
        <div
          aria-hidden="true"
          className={cn('pointer-events-none absolute right-4 bottom-4 flex gap-1.5 rounded-full border p-1.5', colors.pill)}
        >
          {icons.map((icon) => (
            <span
              key={icon.label}
              style={{ background: icon.background, color: icon.color }}
              className="flex size-[22px] items-center justify-center rounded-md text-[11px] font-semibold"
            >
              {icon.src ? <img src={icon.src} alt="" className="size-3.5" /> : icon.node}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

export { DEFAULT_ICONS }
