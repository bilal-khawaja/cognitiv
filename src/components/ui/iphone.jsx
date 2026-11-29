import { cn } from 'cn'

// Side buttons: which edge they're on, and where, as a share of the height.
const BUTTONS = [
  { side: 'left', top: '17%', height: '4%' }, // action button
  { side: 'left', top: '24%', height: '8%' }, // volume up
  { side: 'left', top: '33.5%', height: '8%' }, // volume down
  { side: 'right', top: '27%', height: '12%' }, // power
]

// An iPhone-style frame. `children` fill the screen, which has the shape of a
// real one (9:19.5). Every inner size is in cqw (percent of the phone's width),
// so changing the width with `className` scales the whole phone.
export function Iphone({ children, className }) {
  return (
    <div className={cn('@container relative w-[300px] shrink-0', className)}>
      <div className="relative">
        {BUTTONS.map((button) => (
          <span
            key={button.top}
            aria-hidden="true"
            style={{ top: button.top, height: button.height }}
            className={cn(
              'absolute w-[1.6cqw] bg-linear-to-b from-[#6b6b70] via-[#3a3a3e] to-[#5a5a5f]',
              button.side === 'left' ? '-left-[0.9cqw] rounded-l-sm' : '-right-[0.9cqw] rounded-r-sm',
            )}
          />
        ))}

        {/* Metal rim. It carries the shadow behind the phone: black on the
            light page, a white glow on the dark one. */}
        <div className="relative rounded-[17cqw] bg-linear-to-br from-[#8a8a90] via-[#2c2c30] to-[#6e6e74] p-[1.1cqw] shadow-[0_6cqw_14cqw_-4cqw_rgb(0_0_0/0.25),0_0_10cqw_rgb(0_0_0/0.08)] dark:shadow-[0_0_10cqw_0_rgb(255_255_255/0.07),0_0_28cqw_1cqw_rgb(255_255_255/0.025)]">
          {/* Black border around the screen. */}
          <div className="rounded-[16cqw] bg-black p-[2.6cqw]">
            <div className="relative aspect-[9/19.5] overflow-hidden rounded-[13.5cqw] bg-[#0d0d0f]">
              {children}
              {/* Dynamic Island */}
              <div
                aria-hidden="true"
                className="absolute top-[2.8cqw] left-1/2 flex h-[8.2cqw] w-[29cqw] -translate-x-1/2 items-center justify-end rounded-full bg-black pr-[2.6cqw]"
              >
                <span className="size-[2.8cqw] rounded-full bg-[#10131c] ring-1 ring-white/10" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
