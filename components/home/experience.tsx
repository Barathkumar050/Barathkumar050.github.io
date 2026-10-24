import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { ExperienceTimeline } from '@/components/experience-timeline'
import { Reveal } from '@/components/reveal'
import { SectionHeading } from '@/components/section-heading'

export function Experience() {
  return (
    <section className="border-y border-border bg-surface py-20 md:py-28" aria-labelledby="exp-title">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 md:px-8 lg:grid-cols-[0.8fr_1.2fr]">
        <Reveal>
          <SectionHeading
            index="04"
            label="Professional background"
            title={<span id="exp-title">Career log</span>}
            description="One studio role and two design internships, spanning escape rooms, historical strategy and educational games."
            action={
              <Link href="/about" className="group inline-flex items-center gap-2 font-display text-sm font-semibold tracking-tight text-primary">
                Full profile
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
              </Link>
            }
          />
        </Reveal>
        <ExperienceTimeline />
      </div>
    </section>
  )
}
