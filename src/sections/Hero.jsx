import LogoMorph from '../components/hero/LogoMorph'
import HeroVisualSlot from '../components/hero/HeroVisualSlot'
import Section from '../components/Section'
import ThemeToggle from '../components/ThemeToggle'

function Hero() {
  return (
    <Section aria-labelledby="hero-title" className="bg-beige text-slate-900 dark:bg-black dark:text-off-white">
      <HeroVisualSlot />
      <div aria-hidden="true" className="edge-fade edge-fade-soft pointer-events-none absolute inset-x-0 h-56 bottom-0" />
      <ThemeToggle className="absolute top-6 right-6 z-20" />
      <div className="pointer-events-none relative z-10 flex w-full flex-col items-center text-center">
        {/* Screen readers get the name; the morphing images are decorative. */}
        <h1 id="hero-title" className="w-full drop-shadow-[0_6px_8px_rgb(0_0_0/0.3)] dark:drop-shadow-[0_0_14px_rgb(167_139_250/0.6)]">
          <span className="sr-only">cognitiv</span>
          <LogoMorph />
        </h1>
        <p className="-mt-6 text-lg font-semibold text-slate-800 dark:text-slate-200">We build smart. We make you seen.</p>
      </div>
    </Section>
  )
}

export default Hero
