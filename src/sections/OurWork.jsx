import PhoneShowcase from '@/components/work/PhoneShowcase'
import WorkBackdrop from '@/components/work/WorkBackdrop'
import { useDarkMode } from '@/hooks/useDarkMode'
import Section from '../components/Section'
import { work } from '../data/work'

function OurWork() {
  const dark = useDarkMode()

  return (
    <Section aria-labelledby="work-title" className="work-dots overflow-clip! bg-beige text-slate-950 dark:bg-black dark:text-off-white">
      {dark && <WorkBackdrop />}
      {/* Shadows that blend the section into the hero and footer. The top one is
          flipped. Taller and deeper in dark mode, to fade out the bright backdrop. */}
      <div aria-hidden="true" className="edge-fade edge-fade-deep pointer-events-none absolute inset-x-0 top-0 h-56 rotate-180 dark:h-[30rem]" />
      <div aria-hidden="true" className="edge-fade edge-fade-deep pointer-events-none absolute inset-x-0 bottom-0 h-56 dark:h-[30rem]" />
      {/* Positioned, so the content stays above the shadows. */}
      <div className="relative flex w-full max-w-6xl flex-col items-start">
        <h2 id="work-title" className="self-center text-4xl font-semibold">
          Our Work
        </h2>
        {/* Reaches to the screen edges on mobile, so the next phone can peek in. */}
        <div className="-mx-6 mt-12 flex flex-col gap-24 self-stretch">
          {work.map((category) => (
            <PhoneShowcase key={category.id} title={category.title} projects={category.projects} />
          ))}
        </div>
      </div>
    </Section>
  )
}

export default OurWork
