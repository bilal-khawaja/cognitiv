import PhoneShowcase from '@/components/work/PhoneShowcase'
import Section from '../components/Section'
import { work } from '../data/work'

function OurWork() {
  return (
    <Section aria-labelledby="work-title" className="pt-24! pb-10! md:pt-48! md:pb-20!">
      {/* Positioned, so the content stays above the shadows behind it. */}
      <div className="relative flex w-full max-w-6xl flex-col items-start">
        {/* Styled like the row titles below, a step smaller. */}
        <h2 id="work-title" className="mask-b-from-45% mask-b-to-120% self-center text-center text-[min(130px,9vw)] leading-tight font-bold tracking-[-0.04em] whitespace-nowrap">
          Our Work
        </h2>
        {/* Reaches to the screen edges on mobile, so the next phone can peek in. */}
        <div className="-mx-6 mt-8 flex flex-col gap-16 md:mt-12 md:gap-24 self-stretch">
          {work.map((category) => (
            <PhoneShowcase key={category.id} title={category.title} bigTitle={category.bigTitle} projects={category.projects} />
          ))}
        </div>
      </div>
    </Section>
  )
}

export default OurWork
